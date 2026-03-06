/**
 * Branded type helper to create nominal types from structural types.
 * Prevents accidental mixing of compatible primitive types (e.g., string IDs).
 */
declare const __brand: unique symbol;
type Brand<B> = { readonly [__brand]: B };

/**
 * Unique identifier for a tap spout installed on a tree.
 */
export type TapId = string & Brand<'TapId'>;

/**
 * Unique identifier for a maple tree in the sugarbush.
 */
export type TreeId = string & Brand<'TreeId'>;

/**
 * Unique identifier for a single boiling session.
 */
export type SessionId = string & Brand<'SessionId'>;

/**
 * Unique identifier for a syrup production season (typically a calendar year).
 */
export type SeasonId = string & Brand<'SeasonId'>;

/**
 * Sugar content measurement in degrees Brix (°Bx).
 * Represents the percentage of sucrose by weight in the liquid.
 * Pure water is 0°Bx, finished maple syrup is typically 66-67°Bx.
 * @example 2.0 represents 2% sugar content typical for raw maple sap.
 */
export type BrixReading = number & Brand<'BrixReading'>;

/**
 * Volume of liquid (sap or syrup) measured in liters or gallons.
 * The specific unit is determined by the active UnitPreferences configuration.
 */
export type Volume = number & Brand<'Volume'>;

/**
 * Time duration measured in minutes.
 */
export type DurationMinutes = number & Brand<'DurationMinutes'>;

/**
 * Supported units for volume measurements.
 */
export type VolumeUnit = 'liters' | 'gallons';

/**
 * Supported units for temperature measurements.
 */
export type TemperatureUnit = 'celsius' | 'fahrenheit';

/**
 * Types of fuel used for evaporating sap into syrup.
 */
export type FuelType = 'wood' | 'propane' | 'oil' | 'electric' | 'other';

/**
 * User preferences for measurement units and display formats.
 */
export interface UnitPreferences {
  readonly volume: VolumeUnit;
  readonly temperature: TemperatureUnit;
}

/**
 * Record of a single sap collection from a specific tap.
 */
export interface SapCollection {
  readonly id: string;
  readonly tapId: TapId;
  readonly treeId: TreeId;
  readonly volume: Volume;
  readonly brix: BrixReading;
  readonly collectedAt: Date;
  readonly notes?: string;
}

/**
 * Record of a single boiling session converting sap to syrup.
 */
export interface BoilSession {
  readonly id: SessionId;
  readonly date: Date;
  readonly sapInputVolume: Volume;
  readonly syrupOutputVolume: Volume;
  readonly fuelType: FuelType;
  readonly fuelUsed: number;
  readonly durationMinutes: DurationMinutes;
  readonly notes?: string;
}

/**
 * Calculated efficiency metrics for production analysis.
 */
export interface EfficiencyMetrics {
  /** Ratio of sap volume to syrup volume (e.g., 40:1 is represented as 40). */
  readonly boilRatio: number;
  /** Percentage of theoretical maximum sugar yield actually recovered. */
  readonly yieldPercentage: number;
  /** Fuel consumed per liter of finished syrup produced. */
  readonly fuelPerLiterSyrup: number;
}

/**
 * Aggregated statistics for a complete maple syrup season.
 */
export interface SeasonSummary {
  readonly seasonId: SeasonId;
  readonly totalSap: Volume;
  readonly totalSyrup: Volume;
  readonly averageBrix: BrixReading;
  readonly overallEfficiency: EfficiencyMetrics;
  readonly fuelTotals: Record<FuelType, number>;
  readonly startDate: Date;
  readonly endDate: Date;
}

/**
 * Configuration options for the maple-tap application.
 */
export interface MapleTapConfig {
  readonly dataDir: string;
  readonly units: UnitPreferences;
  readonly defaultFuelType: FuelType;
  readonly targetBrix: BrixReading;
}