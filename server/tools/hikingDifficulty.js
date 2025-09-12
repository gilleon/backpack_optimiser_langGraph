export function calculate_hiking_difficulty(distance_km, elevation_gain_m, terrain_type) {
  let difficulty = 0;
  let factors = [];
  
  // Distance scoring (km)
  if (distance_km <= 5) {
    difficulty += 1;
    factors.push("Short distance");
  } else if (distance_km <= 15) {
    difficulty += 2;
    factors.push("Moderate distance");
  } else if (distance_km <= 25) {
    difficulty += 3;
    factors.push("Long distance");
  } else {
    difficulty += 4;
    factors.push("Very long distance");
  }
  
  // Elevation gain scoring (meters)
  if (elevation_gain_m <= 200) {
    difficulty += 1;
    factors.push("Minimal elevation");
  } else if (elevation_gain_m <= 600) {
    difficulty += 2;
    factors.push("Moderate elevation");
  } else if (elevation_gain_m <= 1200) {
    difficulty += 3;
    factors.push("Steep elevation");
  } else {
    difficulty += 4;
    factors.push("Very steep elevation");
  }
  
  // Terrain scoring
  const terrainLower = terrain_type.toLowerCase();
  if (terrainLower.includes("trail")) {
    difficulty += 1;
    factors.push("Trail terrain");
  } else if (terrainLower.includes("off-trail")) {
    difficulty += 2;
    factors.push("Off-trail terrain");
  } else if (terrainLower.includes("technical")) {
    difficulty += 3;
    factors.push("Technical terrain");
  } else if (terrainLower.includes("scrambling")) {
    difficulty += 4;
    factors.push("Scrambling terrain");
  } else if (terrainLower.includes("mountaineering")) {
    difficulty += 5;
    factors.push("Mountaineering terrain");
  } else {
    difficulty += 2;
    factors.push("Standard terrain");
  }
  
  // Calculate final difficulty level and recommendation
  const getDifficultyLevel = (score) => {
    if (score <= 5) return { level: "Easy", recommendation: "Suitable for beginners. Light gear recommended." };
    if (score <= 8) return { level: "Moderate", recommendation: "Some hiking experience needed. Standard gear recommended." };
    if (score <= 11) return { level: "Difficult", recommendation: "Experienced hikers only. Full gear and safety equipment essential." };
    return { level: "Expert", recommendation: "Expert level only. Specialized gear and emergency equipment required." };
  };

  const { level, recommendation } = getDifficultyLevel(difficulty);
  
  const getGearSuggestions = (score) => ({
    essential_additions: score > 8 ? ["gps", "emergency shelter", "first aid kit", "headlamp"] : ["map", "first aid kit"],
    recommended: score > 6 ? ["trekking poles", "extra water", "emergency whistle"] : ["water bottle", "snacks"]
  });

  return {
    difficulty_score: difficulty,
    difficulty_level: level,
    factors: factors,
    recommendation: recommendation,
    gear_suggestions: getGearSuggestions(difficulty)
  };
}