import * as crypto from "crypto";
import type {
  SapCollection,
  BoilSession,
  TapId,
  TreeId,
  SessionId,
  Volume,
  BrixReading,
  DurationMinutes,
} from "./types.js";

/** Immutable in-memory store for maple syrup production data. */
export interface MapleTapStore {
  readonly collections: readonly SapCollection[];
  readonly boilSessions: readonly BoilSession[];
}

function generateUuid(): string {
  return crypto.randomUUID();
}

function assertValidVolume(volume: Volume, context: string): void {
  if (volume <= 0) {
    throw new RangeError(`${context} volume must be greater than 0`);
  }
}

function assertValidBrix(brix: BrixReading): void {
  if (brix < 0 || brix > 100) {
    throw new RangeError("Brix reading must be between 0 and 100");
  }
}

function assertValidDate(date: Date, context: string): void {
  if (!(date instanceof Date) || isNaN(date.getTime())) {
    throw new Error(`${context} must be a valid Date`);
  }
}

function assertValidBoilSession(session: Omit<BoilSession, "id">): void {
  assertValidVolume(session.sapInputVolume, "Sap input");
  assertValidVolume(session.syrupOutputVolume, "Syrup output");
  if (session.sapInputVolume <= session.syrupOutputVolume) {
    throw new RangeError("Sap input volume must exceed syrup output volume");
  }
  if (session.fuelUsed < 0) {
    throw new RangeError("Fuel used cannot be negative");
  }
  if (session.durationMinutes <= 0) {
    throw new RangeError("Duration must be greater than 0 minutes");
  }
  assertValidDate(session.date, "Session date");
}

/**
 * Create an empty MapleTapStore.
 * @returns Empty store with no collections or boil sessions
 * @example
 * const store = createStore();
 */
export function createStore(): MapleTapStore {
  return {
    collections: [],
    boilSessions: [],
  } satisfies MapleTapStore;
}

/**
 * Add a sap collection to the store with an auto-generated ID.
 * @param store - Current store state
 * @param collection - Collection data (id will be auto-generated)
 * @returns New store with collection appended
 * @throws {RangeError} If volume is not positive or Brix is outside 0-100
 * @throws {Error} If collectedAt is invalid
 * @example
 * const newStore = addSapCollection(store, {
 *   tapId: "tap-1" as TapId,
 *   treeId: "tree-1" as TreeId,
 *   volume: 10 as Volume,
 *   brix: 2.5 as BrixReading,
 *   collectedAt: new Date()
 * });
 */
export function addSapCollection(
  store: MapleTapStore,
  collection: Omit<SapCollection, "id">
): MapleTapStore {
  assertValidVolume(collection.volume, "Collection");
  assertValidBrix(collection.brix);
  assertValidDate(collection.collectedAt, "Collection date");

  const newCollection: SapCollection = {
    ...collection,
    id: generateUuid(),
  };

  return {
    collections: [...store.collections, newCollection],
    boilSessions: store.boilSessions,
  } satisfies MapleTapStore;
}

/**
 * Add a boil session to the store with an auto-generated ID.
 * @param store - Current store state
 * @param session - Session data (id will be auto-generated)
 * @returns New store with session appended
 * @throws {RangeError} If volumes are invalid, fuel is negative, or duration is not positive
 * @throws {Error} If date is invalid
 * @example
 * const newStore = addBoilSession(store, {
 *   date: new Date(),
 *   sapInputVolume: 40 as Volume,
 *   syrupOutputVolume: 1 as Volume,
 *   fuelType: "wood",
 *   fuelUsed: 5,
 *   durationMinutes: 180 as DurationMinutes
 * });
 */
export function addBoilSession(
  store: MapleTapStore,
  session: Omit<BoilSession, "id">
): MapleTapStore {
  assertValidBoilSession(session);

  const newSession: BoilSession = {
    ...session,
    id: generateUuid() as SessionId,
  };

  return {
    collections: store.collections,
    boilSessions: [...store.boilSessions, newSession],
  } satisfies MapleTapStore;
}

/**
 * Retrieve sap collections filtered by tap ID.
 * @param store - Store to query
 * @param tapId - Tap identifier to filter by
 * @returns Readonly array of collections from the specified tap
 * @example
 * const collections = getCollectionsByTap(store, "tap-1" as TapId);
 */
export function getCollectionsByTap(
  store: MapleTapStore,
  tapId: TapId
): readonly SapCollection[] {
  return store.collections.filter((c) => c.tapId === tapId);
}

/**
 * Retrieve sap collections filtered by tree ID.
 * @param store - Store to query
 * @param treeId - Tree identifier to filter by
 * @returns Readonly array of collections from the specified tree
 * @example
 * const collections = getCollectionsByTree(store, "tree-1" as TreeId);
 */
export function getCollectionsByTree(
  store: MapleTapStore,
  treeId: TreeId
): readonly SapCollection[] {
  return store.collections.filter((c) => c.treeId === treeId);
}

/**
 * Retrieve all boil sessions.
 * @param store - Store to query
 * @returns Readonly array of all boil sessions
 * @example
 * const sessions = getBoilSessions(store);
 */
export function getBoilSessions(store: MapleTapStore): readonly BoilSession[] {
  return store.boilSessions;
}

/**
 * Remove a sap collection by its ID.
 * @param store - Current store state
 * @param collectionId - ID of collection to remove
 * @returns New store with collection removed (or unchanged if not found)
 * @example
 * const newStore = removeCollection(store, "550e8400-e29b-41d4-a716-446655440000");
 */
export function removeCollection(
  store: MapleTapStore,
  collectionId: string
): MapleTapStore {
  return {
    collections: store.collections.filter((c) => c.id !== collectionId),
    boilSessions: store.boilSessions,
  } satisfies MapleTapStore;
}

/**
 * Remove a boil session by its ID.
 * @param store - Current store state
 * @param sessionId - ID of session to remove
 * @returns New store with session removed (or unchanged if not found)
 * @example
 * const newStore = removeBoilSession(store, "550e8400-e29b-41d4-a716-446655440000" as SessionId);
 */
export function removeBoilSession(
  store: MapleTapStore,
  sessionId: SessionId
): MapleTapStore {
  return {
    collections: store.collections,
    boilSessions: store.boilSessions.filter((s) => s.id !== sessionId),
  } satisfies MapleTapStore;
}