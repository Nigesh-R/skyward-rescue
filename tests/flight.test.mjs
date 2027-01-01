import { test } from 'node:test';
import assert from 'node:assert/strict';
import { advance, dispatch, legs } from '../game/src/flight.js';
import { ground, strip } from '../game/src/terrain.js';
import { valleyWind } from '../game/src/weather.js';

const idle = { power: 0, roll: 0, pitch: 0, yaw: 0, release: false };
const atLeg = (s, index) => {
  const { x, y, z } = legs[index];
  Object.assign(s, { x, y, z, leg: index });
};

test('all three dispatch points are usable and initialize a mission state', () => {
  for (let start = 0; start < 3; start++) {
    const s = dispatch(start);
    assert.equal(s.leg, start);
    assert.equal(s.fuel, 100);
    assert.equal(s.result, '');
    for (const k of ['x', 'y', 'z', 'heading', 'speed', 'vertical']) assert(Number.isFinite(s[k]));
    assert(s.y > ground(s.x, s.z));
  }
});

test('wind is a deterministic function of position and simulation time', () => {
  const sample = valleyWind(225, 1700, 100, 7);
  assert.deepEqual(sample, valleyWind(225, 1700, 100, 7));
  assert.notDeepEqual(sample, valleyWind(225, 1700, 100, 45));
  for (const n of Object.values(sample)) assert(Number.isFinite(n));
});

test('neutral controls produce repeatable state and consume fuel with time', () => {
  const a = dispatch(), b = dispatch();
  for (let frame = 0; frame < 180; frame++) {
    advance(a, idle, 1/60);
    advance(b, idle, 1/60);
  }
  assert.deepEqual(a, b);
  assert(a.z > 0);
  assert(a.fuel < 100);
});

test('locator acquisition advances the mission and increases score', () => {
  const s = dispatch();
  atLeg(s, 0);
  advance(s, idle, 0);
  assert.equal(s.leg, 1);
  assert(s.score > 0);
  assert.equal(s.notice, 'Signal acquired');
});

test('a supply drop requires release within the drop zone', () => {
  const s = dispatch(1);
  atLeg(s, 1);
  advance(s, idle, 0);
  assert.equal(s.leg, 1);
  assert.equal(s.parcels.length, 0);
  s.y += 500;
  advance(s, { ...idle, release: true }, 0);
  assert.equal(s.leg, 1);
  assert.match(s.notice, /inside the drop zone/);
  atLeg(s, 1);
  advance(s, { ...idle, release: true }, 0);
  assert.equal(s.leg, 2);
  assert.equal(s.parcels.length, 1);
  assert.equal(s.notice, 'Medical kit delivered');
});

test('a stable aligned touchdown on the runway completes the mission', () => {
  const s = dispatch(2);
  Object.assign(s, { leg: 3, x: 0, z: (strip.start + strip.end) / 2, heading: 0, speed: 39, vertical: -0.5, bank: 0 });
  s.y = ground(s.x, s.z) + 1;
  advance(s, idle, 0);
  assert.equal(s.result, 'Crew recovered');
  assert.match(s.landingGrade, /^[A-D]$/);
  assert(s.score >= 1000);
});

test('a fast runway impact is not counted as a safe landing', () => {
  const s = dispatch(2);
  Object.assign(s, { leg: 3, x: 0, z: (strip.start + strip.end)/2, heading: 0, speed: 70, vertical: -9, bank: 0 });
  s.y = ground(s.x, s.z) + 1;
  advance(s, idle, 0);
  assert.equal(s.result, 'Hard landing');
  assert.equal(s.damage, 100);
});

test('completed missions do not continue mutating simulation state', () => {
  const s = dispatch();
  s.result = 'Outside search sector';
  const before = structuredClone(s);
  advance(s, { ...idle, roll: 1, release: true }, 1);
  assert.deepEqual(s, before);
});
