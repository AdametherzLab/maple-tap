import type {
  BrixReading,
  Volume,
  BoilSession,
  SapCollection,
  SeasonId,
  SeasonSummary,
  EfficiencyMetrics,
  FuelType,
  VolumeUnit,
} from "./types.js";

const LITERS_PER_GALLON = 3.78541;
const GALLONS_PER_LITER = 0.264172;
const SYRUP_BRIX_STANDARD = 66;

/**
 * Calculate theoretical syrup yield using the Rule of 86 approximation.
 * Formula: (sapVolume * sapBrix) / 66
 * @param sapVolume - Volume of raw sap in liters
 * @param sapBrix - Sugar content reading from refractometer (0-100)
 * @returns Theoretical syrup yield in liters
 * @throws {RangeError} If sapVolume is negative or sapBrix is outside 0-100 range
 * @example
 * const theoreticalYield = ruleOf86YieldLiters(100 as Volume, 2.0 as BrixReading);
 * // Returns approximately 3.03 liters
 */
export function ruleOf86YieldLiters(
  sapVolume: Volume,
  sapBrix: BrixReading
): number {
  if (sapVolume < 0) {
    throw new RangeError("sapVolume must be non-negative");
  }
  if (sapBrix < 0 || sapBrix > 100) {
    throw new RangeError("sapBrix must be between 0 and 100");
  }
  return (sapVolume * sapBrix) / SYRUP_BRIX_STANDARD;
}

/**
 * Convert Brix reading to approximate sugar percentage by weight.
 * In maple syrup production, Brix directly represents percent sugar content.
 * @param brix - Brix reading from refractometer
 * @returns Sugar percentage (0-100)
 * @throws {RangeError} If brix is outside valid range 0-100
 * @example
 * const sugarPercent = brixToSugarPercent(2.5 as BrixReading); // 2.5
 */
export function brixToSugarPercent(brix: BrixReading): number {
  if (brix < 0 || brix > 100) {
    throw new RangeError("brix must be between 0 and 100");
  }
  return brix;
}

/**
 * Convert volume between liters and US gallons.
 * @param volume - Volume quantity to convert
 * @param fromUnit - Unit of the input volume
 * @param toUnit - Desired output unit
 * @returns Converted volume as a plain number
 * @throws {RangeError} If volume is negative
 * @throws {Error} If invalid unit combination provided
 * @example
 * const gallons = convertVolume(10 as Volume, "liters", "gallons");
 * // Returns approximately 2.64
 */
export function convertVolume(
  volume: Volume,
  fromUnit: VolumeUnit,
  toUnit: VolumeUnit
): number {
  if (volume < 0) {
    throw new RangeError("volume must be non-negative");
  }
  if (fromUnit === toUnit) {
    return volume;
  }
  if (fromUnit === "liters" && toUnit === "gallons") {
    return volume * GALLONS_PER_LITER;
  }
  if (fromUnit === "gallons" && toUnit === "liters") {
    return volume * LITERS_PER_GALLON;
  }
  throw new Error(`Unsupported volume conversion: ${fromUnit} to ${toUnit}`);
}

/**
 * Calculate efficiency metrics for a single boil session.
 * @param session - The boil session data including input/output volumes and fuel
 * @param averageBrix - Average sugar content of the sap being processed
 * @returns Efficiency metrics including boil ratio, yield percentage, and fuel consumption
 * @throws {RangeError} If session volumes are invalid, fuel is negative, or brix is out of range
 * @example
 * const metrics = calculateEfficiencyMetrics(session, 2.2 as BrixReading);
 */
export function calculateEfficiencyMetrics(
  session: BoilSession,
  averageBrix: BrixReading
): EfficiencyMetrics {
  if (session.sapInputVolume <= 0) {
    throw new RangeError("sapInputVolume must be greater than 0");
  }
  if (session.syrupOutputVolume < 0) {
    throw new RangeError("syrupOutputVolume must be non-negative");
  }
  if (session.fuelUsed < 0) {
    throw new RangeError("fuelUsed must be non-negative");
  }
  if (averageBrix < 0 || averageBrix > 100) {
    throw new RangeError("averageBrix must be between 0 and 100");
  }

  const boilRatio =
    session.syrupOutputVolume > 0
      ? session.sapInputVolume / session.syrupOutputVolume
      : 0;

  const theoreticalYield = ruleOf86YieldLiters(
    session.sapInputVolume,
    averageBrix
  );
  const yieldPercentage =
    theoreticalYield > 0
      ? (session.syrupOutputVolume / theoreticalYield) * 100
      : 0;

  const fuelPerLiterSyrup =
    session.syrupOutputVolume > 0
      ? session.fuelUsed / session.syrupOutputVolume
      : 0;

  return {
    boilRatio,
    yieldPercentage,
    fuelPerLiterSyrup,
  } satisfies EfficiencyMetrics;
}

/**
 * Aggregate sap collections and boil sessions into a comprehensive season summary.
 * Calculates totals, averages, and overall efficiency metrics for the season.
 * @param seasonId - Unique identifier for the maple season (e.g., "2024")
 * @param collections - Array of sap collections recorded during the season
 * @param sessions - Array of boil sessions conducted during the season
 * @returns Season summary with aggregated statistics and efficiency metrics
 * @throws {Error} If both collections and sessions arrays are empty
 * @example
 * const summary = calculateSeasonSummary(
 *   "2024" as SeasonId,
 *   collections,
 *   sessions
 * );
 */
export function calculateSeasonSummary(
  seasonId: SeasonId,
  collections: readonly SapCollection[],
  sessions: readonly BoilSession[]
): SeasonSummary {
  if (collections.length === 0 && sessions.length === 0) {
    throw new Error(
      "Cannot generate season summary: no collections or sessions provided"
    );
  }

  const totalSap = collections.reduce(
    (sum, col) => sum + col.volume,
    0
  ) as Volume;
  const totalSyrup = sessions.reduce(
    (sum, s) => sum + s.syrupOutputVolume,
    0
  ) as Volume;

  const averageBrix =
    collections.length > 0
      ? (collections.reduce((sum, col) => sum + col.brix, 0) /
          collections.length) as BrixReading
      : (0 as BrixReading);

  const totalFuelUsed = sessions.reduce((sum, s) => sum + s.fuelUsed, 0);
  const overallBoilRatio =
    totalSyrup > 0 ? totalSap / totalSyrup : 0;

  const totalTheoreticalYield = sessions.reduce(
    (sum, s) => sum + ruleOf86YieldLiters(s.sapInputVolume, averageBrix),
    0
  );
  const overallYieldPercentage =
    totalTheoreticalYield > 0
      ? (totalSyrup / totalTheoreticalYield) * 100
      : 0;

  const overallFuelPerLiter =
    totalSyrup > 0 ? totalFuelUsed / totalSyrup : 0;

  const fuelTotals: Record<FuelType, number> = {
    wood: 0,
    propane: 0,
    oil: 0,
    electric: 0,
    other: 0,
  };
  for (const session of sessions) {
    fuelTotals[session.fuelType] += session.fuelUsed;
  }

  const allDates = [
    ...collections.map((c) => c.collectedAt),
    ...sessions.map((s) => s.date),
  ].sort((a, b) => a.getTime() - b.getTime());

  return {
    seasonId,
    totalSap,
    totalSyrup,
    averageBrix,
    overallEfficiency: {
      boilRatio: overallBoilRatio,
      yieldPercentage: overallYieldPercentage,
      fuelPerLiterSyrup: overallFuelPerLiter,
    } satisfies EfficiencyMetrics,
    fuelTotals,
    startDate: allDates[0] ?? new Date(),
    endDate: allDates[allDates.length - 1] ?? new Date(),
  } satisfies SeasonSummary;
}