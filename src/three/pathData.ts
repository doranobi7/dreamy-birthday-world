import * as THREE from 'three';

/**
 * Shared decoded 3D adventure path winding across the entire island.
 * Both the visual stepping stones and character movement follow this exact curve.
 */
export const WORLD_PATH_WAYPOINTS: Array<[number, number, number]> = [
  [0, 0.14, 14.5],     // 0.00 - Before Welcome Gate
  [0, 0.14, 10.0],     // 0.12 - Through Gate into Flower Garden
  [0.2, 0.14, 4.0],    // 0.24 - Central Meadow
  [0.2, 0.14, -4.2],   // 0.36 - Pastel Castle Courtyard
  [-4.6, 0.14, -6.2],  // 0.48 - Wooden Bridge & Wishing Well
  [-6.8, 0.14, 2.5],   // 0.60 - Cozy Picnic & Matching Hoodies
  [0.2, 0.14, 4.6],    // 0.70 - Crossing Back
  [5.4, 0.14, 4.6],    // 0.78 - Teddy Bear Surprise Spot
  [6.4, 0.14, -1.8],   // 0.88 - Crescent-Moon Swing & Dragon
  [0, 0.14, 2.4],      // 1.00 - Starlit Heart Finale Overlook
];

export const DECODED_WORLD_CURVE = new THREE.CatmullRomCurve3(
  WORLD_PATH_WAYPOINTS.map((p) => new THREE.Vector3(p[0], p[1], p[2])),
  false,
  'catmullrom',
  0.45
);

export const MILESTONE_T: number[] = [
  0.02, // 1: The Beginning (Gate & Garden)
  0.34, // 2: The Castle
  0.58, // 3: The Picnic
  0.76, // 4: The Teddy Surprise
  0.82, // 5: Floating Islands & Dragon
  0.87, // 6: The Magical Swing
  0.91, // 7: The Starry Night
  0.95, // 8: The Birthday Cake
  1.0,  // 9: Final Celebration (Lightning + Heart + Banner)
];
