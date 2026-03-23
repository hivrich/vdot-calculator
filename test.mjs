/**
 * Quick sanity tests — run with: node test.mjs
 * (after build: npm run build)
 */

import {
  calculateVDOT,
  getTrainingPaces,
  getRacePredictions,
  lookupVDOT,
  formatPace,
  formatTime,
  parseTime,
} from "./dist/index.mjs";

let passed = 0;
let failed = 0;

function assert(name, actual, expected) {
  if (JSON.stringify(actual) === JSON.stringify(expected)) {
    passed++;
  } else {
    failed++;
    console.error(`FAIL: ${name}`);
    console.error(`  expected: ${JSON.stringify(expected)}`);
    console.error(`  actual:   ${JSON.stringify(actual)}`);
  }
}

// VDOT calculation — verified against Daniels tables
assert("5K in 24:55 => VDOT 32", calculateVDOT(5, 1495), 32);
assert("5K in 20:54 => VDOT 40", calculateVDOT(5, 1254), 40);
assert("10K in 54:24 => VDOT 32", calculateVDOT(10, 3113), 32);
assert("HM in 1:43:00 => VDOT 37", calculateVDOT(21.0975, 6180), 37);
assert("Marathon in 3:30:00 => VDOT 39", calculateVDOT(42.195, 12600), 39);
assert("Too short distance => null", calculateVDOT(0.5, 120), null);

// Training paces
const paces45 = getTrainingPaces(45);
assert("VDOT 45 Easy pace", paces45?.E, 368);
assert("VDOT 45 Threshold pace", paces45?.T, 312);

// Race predictions
const pred50 = getRacePredictions(50);
assert("VDOT 50 5K prediction", pred50?.["5K"], 1043);
assert("VDOT 50 Marathon prediction", pred50?.M, 10380);

// Full lookup
const result = lookupVDOT(5, 1254); // 5K in 20:54 => VDOT 40
assert("lookupVDOT returns vdot", result?.vdot, 40);
assert("lookupVDOT returns paces", result?.trainingPaces?.E, 399);

// Formatting
assert("formatPace 312 => 5:12", formatPace(312), "5:12");
assert("formatPace 265 => 4:25", formatPace(265), "4:25");
assert("formatTime 6180 => 1:43:00", formatTime(6180), "1:43:00");
assert("formatTime 1043 => 17:23", formatTime(1043), "17:23");
assert("parseTime 1:43:00 => 6180", parseTime("1:43:00"), 6180);
assert("parseTime 25:00 => 1500", parseTime("25:00"), 1500);

console.log(`\n${passed} passed, ${failed} failed`);
if (failed > 0) process.exit(1);
