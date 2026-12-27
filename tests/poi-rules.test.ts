import test from 'node:test';
import assert from 'node:assert/strict';
import { getPoiForChunk, isInsideGasStationRefuelZone, nextGasStationS, CREST_STATION_M, POI_CHUNK } from '../src/world/PoiRules.ts';

const flatRoad = {
  seed: 1616,
  grade: (_s: number) => 0.01,
  heading: (_s: number) => 0,
  isBridge: (_s: number) => false,
  isTunnel: (_s: number) => false,
};

test('first gas station spawns near 2.48 km on flat straight road', () => {
  const poi = getPoiForChunk(15, flatRoad);
  assert.ok(poi, 'expected a POI in chunk 15');
  assert.equal(poi.kind, 'gas_station');
  assert.equal(poi.side, 1);
  assert.equal(poi.s, 15 * POI_CHUNK + POI_CHUNK * 0.5);
});

test('crest overlook spawns at 6 km hero crest', () => {
  const crestChunk = Math.floor(CREST_STATION_M / POI_CHUNK);
  const poi = getPoiForChunk(crestChunk, flatRoad);
  assert.ok(poi);
  assert.equal(poi.kind, 'crest_overlook');
  assert.equal(poi.side, -1);
});

test('gas stations alternate sides and stay spaced >= 4 km apart', () => {
  const found: Array<{ s: number; side: number }> = [];
  for (let c = 0; c < 180; c++) {
    const poi = getPoiForChunk(c, flatRoad);
    if (poi?.kind === 'gas_station') found.push({ s: poi.s, side: poi.side });
  }
  assert.ok(found.length >= 4, `expected >= 4 gas stations in 28.8 km, got ${found.length}`);
  for (let i = 1; i < found.length; i++) {
    assert.ok(found[i].s - found[i - 1].s >= 4000, 'stations must be spaced at least 4 km apart');
    assert.notEqual(found[i].side, found[i - 1].side, 'stations should alternate sides');
  }
});

test('isInsideGasStationRefuelZone matches pump lane only on station side', () => {
  const stationS = 15 * POI_CHUNK + POI_CHUNK * 0.5;
  assert.ok(isInsideGasStationRefuelZone(stationS, 14, flatRoad));
  assert.equal(isInsideGasStationRefuelZone(stationS, -14, flatRoad), null);
  assert.equal(isInsideGasStationRefuelZone(stationS, 2, flatRoad), null);
  assert.equal(isInsideGasStationRefuelZone(stationS + 80, 14, flatRoad), null);
});

test('nextGasStationS finds upcoming station', () => {
  const next = nextGasStationS(0, flatRoad);
  assert.equal(next, 15 * POI_CHUNK + POI_CHUNK * 0.5);
});
