import { hash } from '../core/math.ts';

export const POI_CHUNK = 160;
export const CREST_STATION_M = 6000;
export const FIRST_GAS_STATION_CHUNK = 15; // ~2.48 km from spawn on the inland opening
export const GAS_STATION_STRIDE_MIN = 26; // ~4.16 km
export const GAS_STATION_STRIDE_MAX = 34; // ~5.44 km

export type PoiKind = 'gas_station' | 'crest_overlook' | 'barn_landmark';

export interface PoiRoadQuery {
  seed: number;
  grade(s: number): number;
  heading(s: number): number;
  isBridge(s: number): boolean;
  isTunnel(s: number): boolean;
}

export interface PoiPlacement {
  kind: PoiKind;
  chunkIndex: number;
  /** Route station s (meters) at the center of the POI. */
  s: number;
  /** -1 = left (west/vista side), +1 = right (east side). */
  side: -1 | 1;
  /** Lateral offset from road center (meters, unsigned). */
  offset: number;
  /** Variant index for subtle non-repetitive styling. */
  variant: number;
}

/** Deterministic list of gas-station chunk indices up to `maxChunk`. */
export function isGasStationChunk(chunkIndex: number, road: PoiRoadQuery): { side: -1 | 1; variant: number } | null {
  if (chunkIndex < FIRST_GAS_STATION_CHUNK) return null;

  // Walk deterministic candidate slots from chunk 15 with alternating sides.
  let slot = FIRST_GAS_STATION_CHUNK;
  let count = 0;
  while (slot <= chunkIndex) {
    if (slot === chunkIndex) {
      const s = slot * POI_CHUNK + POI_CHUNK * 0.5;
      if (isValidStationLocation(s, road)) {
        return {
          side: (count % 2 === 0 ? 1 : -1) as -1 | 1,
          variant: Math.floor(hash(slot, road.seed + 71) * 3),
        };
      }
      // If candidate lands on crest/bend, slide one chunk forward next check.
      if (isValidStationLocation((slot + 1) * POI_CHUNK + POI_CHUNK * 0.5, road)) return null;
      return null;
    }
    const stride = GAS_STATION_STRIDE_MIN + Math.floor(hash(slot, road.seed + 37) * (GAS_STATION_STRIDE_MAX - GAS_STATION_STRIDE_MIN + 1));
    slot += stride;
    count++;
  }
  return null;
}

function isValidStationLocation(s: number, road: PoiRoadQuery): boolean {
  if (s < 1600) return false;
  if (road.isBridge(s) || road.isTunnel(s)) return false;
  // Keep clear of the 6 km hero crest panorama
  if (Math.abs(s - CREST_STATION_M) < 600) return false;
  // Gentle grade & near-straight road so pull-off apron aligns cleanly
  if (Math.abs(road.grade(s)) > 0.048) return false;
  const bend = Math.abs(road.heading(s + 35) - road.heading(s - 35));
  if (bend > 0.09) return false;
  return true;
}

/** Deterministic POI placement for a single 160 m road chunk. */
export function getPoiForChunk(chunkIndex: number, road: PoiRoadQuery): PoiPlacement | null {
  if (chunkIndex < 8) return null;
  const s = chunkIndex * POI_CHUNK + POI_CHUNK * 0.5;

  // Hero crest overlook at ~6 km (chunk 37 -> s = 6000m)
  if (chunkIndex === Math.floor(CREST_STATION_M / POI_CHUNK)) {
    return {
      kind: 'crest_overlook',
      chunkIndex,
      s,
      side: -1,
      offset: 13.5,
      variant: 0,
    };
  }

  const gas = isGasStationChunk(chunkIndex, road);
  if (gas) {
    return {
      kind: 'gas_station',
      chunkIndex,
      s,
      side: gas.side,
      offset: 17.5,
      variant: gas.variant,
    };
  }

  // Occasional distant barn/silo landmark so countryside stretches feel distinct
  if (Math.abs(s - CREST_STATION_M) > 500 && !road.isBridge(s) && !road.isTunnel(s)) {
    const roll = hash(chunkIndex, road.seed + 193);
    if (roll > 0.90) {
      const side: -1 | 1 = hash(chunkIndex, road.seed + 211) > 0.5 ? 1 : -1;
      return {
        kind: 'barn_landmark',
        chunkIndex,
        s,
        side,
        offset: 56 + hash(chunkIndex, road.seed + 229) * 34,
        variant: Math.floor(hash(chunkIndex, road.seed + 251) * 3),
      };
    }
  }

  return null;
}

/** Returns true when vehicle `(s, offset)` is parked/rolling inside a gas station pump lane. */
export function isInsideGasStationRefuelZone(s: number, offset: number, road: PoiRoadQuery): PoiPlacement | null {
  const chunkIndex = Math.floor(Math.max(0, s) / POI_CHUNK);
  for (let i = Math.max(0, chunkIndex - 1); i <= chunkIndex + 1; i++) {
    const poi = getPoiForChunk(i, road);
    if (!poi || poi.kind !== 'gas_station') continue;
    const ds = Math.abs(s - poi.s);
    const lat = offset * poi.side;
    // Apron & pump lane spans roughly +9.5m to +23.5m on the station side, +/-28m along road.
    if (ds <= 28 && lat >= 9.5 && lat <= 23.5) {
      return poi;
    }
  }
  return null;
}

/** Returns the nearest upcoming (or current) gas station station coordinate `s`. */
export function nextGasStationS(currentS: number, road: PoiRoadQuery, lookaheadChunks = 60): number {
  const start = Math.max(FIRST_GAS_STATION_CHUNK, Math.floor(Math.max(0, currentS) / POI_CHUNK));
  for (let i = start; i <= start + lookaheadChunks; i++) {
    const gas = isGasStationChunk(i, road);
    if (gas) {
      const s = i * POI_CHUNK + POI_CHUNK * 0.5;
      if (s >= currentS - 30) return s;
    }
  }
  return Number.POSITIVE_INFINITY;
}
