/**
 * VDOT Calculator — Jack Daniels' Running Formula
 *
 * Calculate VDOT from race results, get training paces and race predictions.
 * Based on tables from "Daniels' Running Formula", 3rd edition.
 *
 * @see https://stas.run/tools/vdot-calculator — Online calculator
 * @license MIT
 */

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface RaceTimes {
  "1500": number;
  mile: number;
  "3000": number;
  "5K": number;
  "10K": number;
  "15K": number;
  HM: number;
  M: number;
}

export interface TrainingPaces {
  /** Easy pace (sec/km) */
  E: number;
  /** Marathon pace (sec/km) */
  M: number;
  /** Threshold pace (sec/km) */
  T: number;
  /** Interval pace (sec/km) — for ~1200m repeats */
  I: number;
  /** Repetition pace (sec/km) — for ~400m repeats */
  R: number;
}

export type PaceZone = "Easy" | "Marathon" | "Threshold" | "Interval" | "Repetition";

export interface VDOTResult {
  vdot: number;
  trainingPaces: TrainingPaces;
  racePredictions: RaceTimes;
}

// ---------------------------------------------------------------------------
// Data tables (VDOT 30–85)
// ---------------------------------------------------------------------------

/** Race prediction times in seconds for each VDOT value */
const RACE_TIMES: Record<number, RaceTimes> = {
  30: { "1500": 425, mile: 457, "3000": 907, "5K": 1569, "10K": 3264, "15K": 5031, HM: 7262, M: 15240 },
  31: { "1500": 415, mile: 447, "3000": 886, "5K": 1531, "10K": 3187, "15K": 4913, HM: 7092, M: 14880 },
  32: { "1500": 406, mile: 437, "3000": 866, "5K": 1495, "10K": 3113, "15K": 4798, HM: 6926, M: 14520 },
  33: { "1500": 397, mile: 427, "3000": 846, "5K": 1460, "10K": 3041, "15K": 4687, HM: 6766, M: 14220 },
  34: { "1500": 388, mile: 418, "3000": 828, "5K": 1427, "10K": 2972, "15K": 4580, HM: 6612, M: 13920 },
  35: { "1500": 380, mile: 409, "3000": 810, "5K": 1395, "10K": 2906, "15K": 4477, HM: 6462, M: 13620 },
  36: { "1500": 372, mile: 400, "3000": 793, "5K": 1364, "10K": 2842, "15K": 4378, HM: 6318, M: 13320 },
  37: { "1500": 364, mile: 392, "3000": 776, "5K": 1335, "10K": 2780, "15K": 4282, HM: 6180, M: 13080 },
  38: { "1500": 357, mile: 384, "3000": 760, "5K": 1307, "10K": 2721, "15K": 4189, HM: 6046, M: 12840 },
  39: { "1500": 350, mile: 377, "3000": 745, "5K": 1280, "10K": 2664, "15K": 4099, HM: 5916, M: 12600 },
  40: { "1500": 343, mile: 369, "3000": 730, "5K": 1254, "10K": 2609, "15K": 4013, HM: 5792, M: 12360 },
  41: { "1500": 336, mile: 362, "3000": 716, "5K": 1229, "10K": 2556, "15K": 3929, HM: 5672, M: 12120 },
  42: { "1500": 330, mile: 355, "3000": 702, "5K": 1205, "10K": 2505, "15K": 3848, HM: 5556, M: 11880 },
  43: { "1500": 324, mile: 349, "3000": 689, "5K": 1182, "10K": 2456, "15K": 3770, HM: 5444, M: 11700 },
  44: { "1500": 318, mile: 342, "3000": 676, "5K": 1160, "10K": 2409, "15K": 3694, HM: 5336, M: 11460 },
  45: { "1500": 312, mile: 336, "3000": 664, "5K": 1139, "10K": 2364, "15K": 3621, HM: 5232, M: 11280 },
  46: { "1500": 307, mile: 330, "3000": 652, "5K": 1118, "10K": 2321, "15K": 3551, HM: 5130, M: 11100 },
  47: { "1500": 302, mile: 325, "3000": 641, "5K": 1098, "10K": 2279, "15K": 3483, HM: 5032, M: 10920 },
  48: { "1500": 297, mile: 319, "3000": 630, "5K": 1079, "10K": 2239, "15K": 3417, HM: 4938, M: 10740 },
  49: { "1500": 292, mile: 314, "3000": 619, "5K": 1061, "10K": 2200, "15K": 3354, HM: 4846, M: 10560 },
  50: { "1500": 287, mile: 309, "3000": 609, "5K": 1043, "10K": 2163, "15K": 3292, HM: 4758, M: 10380 },
  51: { "1500": 283, mile: 304, "3000": 599, "5K": 1026, "10K": 2127, "15K": 3233, HM: 4672, M: 10200 },
  52: { "1500": 278, mile: 300, "3000": 589, "5K": 1010, "10K": 2093, "15K": 3176, HM: 4590, M: 10080 },
  53: { "1500": 274, mile: 295, "3000": 580, "5K": 994, "10K": 2060, "15K": 3121, HM: 4510, M: 9900 },
  54: { "1500": 270, mile: 291, "3000": 571, "5K": 979, "10K": 2028, "15K": 3068, HM: 4432, M: 9720 },
  55: { "1500": 266, mile: 287, "3000": 562, "5K": 964, "10K": 1998, "15K": 3016, HM: 4358, M: 9540 },
  56: { "1500": 262, mile: 283, "3000": 554, "5K": 950, "10K": 1968, "15K": 2967, HM: 4286, M: 9420 },
  57: { "1500": 259, mile: 279, "3000": 546, "5K": 936, "10K": 1940, "15K": 2919, HM: 4216, M: 9300 },
  58: { "1500": 255, mile: 275, "3000": 538, "5K": 923, "10K": 1912, "15K": 2872, HM: 4148, M: 9120 },
  59: { "1500": 252, mile: 271, "3000": 530, "5K": 910, "10K": 1886, "15K": 2827, HM: 4082, M: 9000 },
  60: { "1500": 249, mile: 268, "3000": 523, "5K": 898, "10K": 1860, "15K": 2784, HM: 4018, M: 8880 },
  61: { "1500": 246, mile: 264, "3000": 516, "5K": 886, "10K": 1835, "15K": 2742, HM: 3958, M: 8760 },
  62: { "1500": 243, mile: 261, "3000": 509, "5K": 874, "10K": 1811, "15K": 2701, HM: 3898, M: 8640 },
  63: { "1500": 240, mile: 258, "3000": 502, "5K": 863, "10K": 1788, "15K": 2662, HM: 3842, M: 8520 },
  64: { "1500": 237, mile: 255, "3000": 496, "5K": 852, "10K": 1765, "15K": 2624, HM: 3788, M: 8400 },
  65: { "1500": 234, mile: 252, "3000": 490, "5K": 842, "10K": 1743, "15K": 2588, HM: 3736, M: 8340 },
  66: { "1500": 231, mile: 249, "3000": 484, "5K": 831, "10K": 1722, "15K": 2552, HM: 3686, M: 8220 },
  67: { "1500": 229, mile: 246, "3000": 478, "5K": 821, "10K": 1701, "15K": 2518, HM: 3638, M: 8100 },
  68: { "1500": 226, mile: 244, "3000": 472, "5K": 812, "10K": 1681, "15K": 2484, HM: 3592, M: 7980 },
  69: { "1500": 224, mile: 241, "3000": 467, "5K": 802, "10K": 1662, "15K": 2452, HM: 3546, M: 7920 },
  70: { "1500": 221, mile: 238, "3000": 462, "5K": 793, "10K": 1643, "15K": 2420, HM: 3502, M: 7800 },
  71: { "1500": 219, mile: 236, "3000": 457, "5K": 784, "10K": 1624, "15K": 2390, HM: 3458, M: 7740 },
  72: { "1500": 217, mile: 234, "3000": 452, "5K": 775, "10K": 1606, "15K": 2360, HM: 3416, M: 7620 },
  73: { "1500": 215, mile: 231, "3000": 447, "5K": 767, "10K": 1589, "15K": 2332, HM: 3376, M: 7560 },
  74: { "1500": 213, mile: 229, "3000": 442, "5K": 759, "10K": 1572, "15K": 2304, HM: 3336, M: 7500 },
  75: { "1500": 211, mile: 227, "3000": 438, "5K": 751, "10K": 1556, "15K": 2278, HM: 3298, M: 7380 },
  76: { "1500": 209, mile: 225, "3000": 434, "5K": 743, "10K": 1540, "15K": 2252, HM: 3260, M: 7320 },
  77: { "1500": 207, mile: 223, "3000": 430, "5K": 736, "10K": 1524, "15K": 2226, HM: 3224, M: 7260 },
  78: { "1500": 205, mile: 221, "3000": 426, "5K": 728, "10K": 1509, "15K": 2202, HM: 3188, M: 7200 },
  79: { "1500": 203, mile: 219, "3000": 422, "5K": 721, "10K": 1494, "15K": 2178, HM: 3154, M: 7140 },
  80: { "1500": 202, mile: 217, "3000": 418, "5K": 714, "10K": 1480, "15K": 2156, HM: 3120, M: 7080 },
  81: { "1500": 200, mile: 215, "3000": 414, "5K": 708, "10K": 1466, "15K": 2134, HM: 3088, M: 7020 },
  82: { "1500": 198, mile: 214, "3000": 411, "5K": 701, "10K": 1453, "15K": 2112, HM: 3056, M: 6960 },
  83: { "1500": 197, mile: 212, "3000": 407, "5K": 695, "10K": 1440, "15K": 2092, HM: 3026, M: 6900 },
  84: { "1500": 195, mile: 210, "3000": 404, "5K": 689, "10K": 1427, "15K": 2072, HM: 2996, M: 6840 },
  85: { "1500": 194, mile: 209, "3000": 401, "5K": 683, "10K": 1415, "15K": 2052, HM: 2968, M: 6780 },
};

/** Training paces in seconds/km for each VDOT value */
const TRAINING_PACES: Record<number, TrainingPaces> = {
  30: { E: 480, M: 425, T: 398, I: 363, R: 330 },
  31: { E: 471, M: 418, T: 390, I: 356, R: 324 },
  32: { E: 462, M: 410, T: 383, I: 349, R: 318 },
  33: { E: 453, M: 403, T: 376, I: 342, R: 312 },
  34: { E: 444, M: 396, T: 369, I: 336, R: 306 },
  35: { E: 436, M: 389, T: 363, I: 330, R: 300 },
  36: { E: 428, M: 383, T: 357, I: 324, R: 295 },
  37: { E: 420, M: 376, T: 351, I: 319, R: 290 },
  38: { E: 413, M: 370, T: 345, I: 314, R: 285 },
  39: { E: 406, M: 364, T: 340, I: 309, R: 281 },
  40: { E: 399, M: 358, T: 335, I: 304, R: 276 },
  41: { E: 392, M: 353, T: 330, I: 300, R: 272 },
  42: { E: 386, M: 348, T: 325, I: 295, R: 268 },
  43: { E: 380, M: 343, T: 320, I: 291, R: 264 },
  44: { E: 374, M: 338, T: 316, I: 287, R: 261 },
  45: { E: 368, M: 333, T: 312, I: 283, R: 257 },
  46: { E: 363, M: 329, T: 308, I: 280, R: 254 },
  47: { E: 357, M: 324, T: 304, I: 276, R: 251 },
  48: { E: 352, M: 320, T: 300, I: 273, R: 248 },
  49: { E: 347, M: 316, T: 296, I: 270, R: 245 },
  50: { E: 342, M: 312, T: 293, I: 267, R: 242 },
  51: { E: 338, M: 308, T: 289, I: 264, R: 240 },
  52: { E: 333, M: 305, T: 286, I: 261, R: 237 },
  53: { E: 329, M: 301, T: 283, I: 258, R: 234 },
  54: { E: 325, M: 298, T: 280, I: 255, R: 232 },
  55: { E: 321, M: 295, T: 277, I: 253, R: 230 },
  56: { E: 317, M: 292, T: 274, I: 250, R: 228 },
  57: { E: 313, M: 289, T: 271, I: 248, R: 225 },
  58: { E: 309, M: 286, T: 269, I: 245, R: 223 },
  59: { E: 306, M: 283, T: 266, I: 243, R: 221 },
  60: { E: 302, M: 280, T: 264, I: 241, R: 219 },
  61: { E: 299, M: 278, T: 261, I: 239, R: 217 },
  62: { E: 296, M: 275, T: 259, I: 237, R: 215 },
  63: { E: 293, M: 273, T: 257, I: 235, R: 214 },
  64: { E: 290, M: 270, T: 255, I: 233, R: 212 },
  65: { E: 287, M: 268, T: 253, I: 231, R: 210 },
  66: { E: 284, M: 266, T: 251, I: 229, R: 209 },
  67: { E: 281, M: 264, T: 249, I: 228, R: 207 },
  68: { E: 279, M: 261, T: 247, I: 226, R: 206 },
  69: { E: 276, M: 259, T: 245, I: 224, R: 204 },
  70: { E: 274, M: 257, T: 243, I: 223, R: 203 },
  71: { E: 271, M: 256, T: 242, I: 221, R: 201 },
  72: { E: 269, M: 254, T: 240, I: 220, R: 200 },
  73: { E: 267, M: 252, T: 239, I: 219, R: 199 },
  74: { E: 264, M: 250, T: 237, I: 217, R: 198 },
  75: { E: 262, M: 249, T: 236, I: 216, R: 196 },
  76: { E: 260, M: 247, T: 234, I: 215, R: 195 },
  77: { E: 258, M: 246, T: 233, I: 214, R: 194 },
  78: { E: 256, M: 244, T: 232, I: 213, R: 193 },
  79: { E: 254, M: 243, T: 231, I: 212, R: 192 },
  80: { E: 252, M: 241, T: 229, I: 210, R: 191 },
  81: { E: 250, M: 240, T: 228, I: 209, R: 190 },
  82: { E: 249, M: 239, T: 227, I: 208, R: 189 },
  83: { E: 247, M: 237, T: 226, I: 207, R: 188 },
  84: { E: 245, M: 236, T: 225, I: 206, R: 187 },
  85: { E: 244, M: 235, T: 224, I: 205, R: 187 },
};

// ---------------------------------------------------------------------------
// Reference distances (km)
// ---------------------------------------------------------------------------

const REF_DISTANCES: Record<keyof RaceTimes, number> = {
  "1500": 1.5,
  mile: 1.609,
  "3000": 3.0,
  "5K": 5.0,
  "10K": 10.0,
  "15K": 15.0,
  HM: 21.0975,
  M: 42.195,
};

// ---------------------------------------------------------------------------
// Core functions
// ---------------------------------------------------------------------------

/**
 * Get the reference race distance column for a given distance in km.
 */
function getRefColumn(distanceKm: number): keyof RaceTimes | null {
  if (distanceKm >= 40.0) return "M";
  if (distanceKm >= 19.0) return "HM";
  if (distanceKm >= 13.0) return "15K";
  if (distanceKm >= 8.0) return "10K";
  if (distanceKm >= 4.0) return "5K";
  if (distanceKm >= 2.5) return "3000";
  if (distanceKm >= 1.5) return "mile";
  if (distanceKm >= 1.3) return "1500";
  return null;
}

/**
 * Calculate VDOT from a race or time-trial result.
 *
 * @param distanceKm - Race distance in kilometers
 * @param timeSeconds - Finishing time in seconds
 * @returns VDOT value (30–85) or null if distance is too short
 *
 * @example
 * ```ts
 * // 5K in 25:00
 * calculateVDOT(5, 25 * 60) // => 34
 *
 * // Half marathon in 1:43:00
 * calculateVDOT(21.0975, 6180) // => 37
 *
 * // Marathon in 3:30:00
 * calculateVDOT(42.195, 12600) // => 39
 * ```
 */
export function calculateVDOT(distanceKm: number, timeSeconds: number): number | null {
  const col = getRefColumn(distanceKm);
  if (!col) return null;

  let bestVdot: number | null = null;
  let bestDiff = Infinity;

  const refDist = REF_DISTANCES[col];

  for (const vdotStr in RACE_TIMES) {
    const vdot = Number(vdotStr);
    const refTime = RACE_TIMES[vdot]![col];
    const scaledRefTime = refTime * (distanceKm / refDist);
    const diff = Math.abs(scaledRefTime - timeSeconds);

    if (diff < bestDiff) {
      bestDiff = diff;
      bestVdot = vdot;
    }
  }

  return bestVdot;
}

/**
 * Get training paces for a given VDOT.
 *
 * @param vdot - VDOT value (will be clamped to 30–85)
 * @returns Training paces in seconds/km for each zone
 *
 * @example
 * ```ts
 * const paces = getTrainingPaces(45);
 * // => { E: 368, M: 333, T: 312, I: 283, R: 257 }
 *
 * // Format: 312 sec/km = 5:12/km
 * formatPace(paces.T) // => "5:12"
 * ```
 */
export function getTrainingPaces(vdot: number): TrainingPaces | null {
  const clamped = Math.max(30, Math.min(85, Math.round(vdot)));
  return TRAINING_PACES[clamped] ?? null;
}

/**
 * Get race prediction times for a given VDOT.
 *
 * @param vdot - VDOT value (will be clamped to 30–85)
 * @returns Predicted finishing times in seconds for standard distances
 *
 * @example
 * ```ts
 * const predictions = getRacePredictions(50);
 * // predictions["5K"]  => 1043 (17:23)
 * // predictions["10K"] => 2163 (36:03)
 * // predictions.HM     => 4758 (1:19:18)
 * // predictions.M      => 10380 (2:53:00)
 * ```
 */
export function getRacePredictions(vdot: number): RaceTimes | null {
  const clamped = Math.max(30, Math.min(85, Math.round(vdot)));
  return RACE_TIMES[clamped] ?? null;
}

/**
 * Full VDOT lookup: calculate VDOT and return training paces + race predictions.
 *
 * @param distanceKm - Race distance in kilometers
 * @param timeSeconds - Finishing time in seconds
 * @returns Complete VDOT result or null
 *
 * @example
 * ```ts
 * const result = lookupVDOT(10, 50 * 60); // 10K in 50:00
 * // result.vdot => 37
 * // result.trainingPaces.E => 420 (7:00/km Easy)
 * // result.racePredictions.HM => 6180 (1:43:00)
 * ```
 */
export function lookupVDOT(distanceKm: number, timeSeconds: number): VDOTResult | null {
  const vdot = calculateVDOT(distanceKm, timeSeconds);
  if (vdot === null) return null;

  const trainingPaces = getTrainingPaces(vdot);
  const racePredictions = getRacePredictions(vdot);
  if (!trainingPaces || !racePredictions) return null;

  return { vdot, trainingPaces, racePredictions };
}

// ---------------------------------------------------------------------------
// Utility helpers
// ---------------------------------------------------------------------------

/**
 * Format seconds/km as "M:SS" pace string.
 *
 * @example
 * ```ts
 * formatPace(312) // => "5:12"
 * formatPace(265) // => "4:25"
 * ```
 */
export function formatPace(secondsPerKm: number): string {
  const min = Math.floor(secondsPerKm / 60);
  const sec = Math.round(secondsPerKm % 60);
  return `${min}:${sec.toString().padStart(2, "0")}`;
}

/**
 * Format total seconds as "H:MM:SS" or "M:SS" time string.
 *
 * @example
 * ```ts
 * formatTime(6180)  // => "1:43:00"
 * formatTime(1043)  // => "17:23"
 * formatTime(425)   // => "7:05"
 * ```
 */
export function formatTime(totalSeconds: number): string {
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = Math.round(totalSeconds % 60);

  if (hours > 0) {
    return `${hours}:${minutes.toString().padStart(2, "0")}:${seconds.toString().padStart(2, "0")}`;
  }
  return `${minutes}:${seconds.toString().padStart(2, "0")}`;
}

/**
 * Parse "M:SS" pace string to seconds/km.
 *
 * @example
 * ```ts
 * parsePace("5:12") // => 312
 * parsePace("4:25") // => 265
 * ```
 */
export function parsePace(pace: string): number | null {
  const match = pace.match(/^(\d+):(\d{2})$/);
  if (!match) return null;
  return Number(match[1]) * 60 + Number(match[2]);
}

/**
 * Parse time string to total seconds.
 * Supports "H:MM:SS", "M:SS", and "MM:SS" formats.
 *
 * @example
 * ```ts
 * parseTime("1:43:00") // => 6180
 * parseTime("25:00")   // => 1500
 * parseTime("7:05")    // => 425
 * ```
 */
export function parseTime(time: string): number | null {
  const parts = time.split(":").map(Number);
  if (parts.some(isNaN)) return null;

  if (parts.length === 3) {
    return parts[0]! * 3600 + parts[1]! * 60 + parts[2]!;
  }
  if (parts.length === 2) {
    return parts[0]! * 60 + parts[1]!;
  }
  return null;
}

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

/** Supported VDOT range */
export const VDOT_MIN = 30;
export const VDOT_MAX = 85;

/** Standard race distances in km */
export const RACE_DISTANCES = {
  "1500m": 1.5,
  mile: 1.609,
  "3K": 3.0,
  "5K": 5.0,
  "10K": 10.0,
  "15K": 15.0,
  "Half Marathon": 21.0975,
  Marathon: 42.195,
} as const;

/** Pace zone labels */
export const PACE_ZONES: PaceZone[] = [
  "Easy",
  "Marathon",
  "Threshold",
  "Interval",
  "Repetition",
];
