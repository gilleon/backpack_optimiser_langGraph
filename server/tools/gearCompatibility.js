export function check_gear_compatibility(gearList, tripType, climate) {
  console.log(`🔍 Checking gear compatibility for ${tripType} in ${climate}`);
  
  const compatibilityRules = {
    // Essential gear that must be present
    required: {
      "hiking": ["backpack", "water bottle", "hiking boots", "first aid kit"],
      "camping": ["tent", "sleeping bag", "backpack", "cooking stove"],
      "mountaineering": ["helmet", "ice axe", "crampons", "rope", "harness"],
      "backpacking": ["backpack", "tent", "sleeping bag", "water filter", "cooking stove"]
    },
    
    // Incompatible combinations
    conflicts: [
      {
        items: ["heavy tent", "lightweight backpack"],
        issue: "Heavy tent may exceed backpack capacity"
      },
      {
        items: ["winter sleeping bag", "summer clothing"],
        issue: "Temperature mismatch between sleeping bag and clothing"
      },
      {
        items: ["no water filter", "remote destination"],
        issue: "Water treatment essential for remote areas"
      }
    ],
    
    // Climate-specific requirements
    climate_requirements: {
      "cold": ["warm layers", "insulated jacket", "winter sleeping bag"],
      "hot": ["sun protection", "lightweight clothing", "extra water"],
      "wet": ["rain gear", "waterproof bags", "quick-dry clothing"],
      "dry": ["extra water storage", "sunscreen", "lip balm"]
    }
  };
  
  let compatibilityScore = 100;
  let issues = [];
  let missingEssentials = [];
  let recommendations = [];
  
  // Check for required gear based on trip type
  const requiredGear = compatibilityRules.required[tripType.toLowerCase()] || [];
  const allGear = [
    ...(gearList.essential || []),
    ...(gearList.optional || []),
    ...(gearList.luxury || [])
  ].map(item => item.item.toLowerCase());
  
  // Check missing essentials
  for (const required of requiredGear) {
    const found = allGear.some(gear => 
      gear.includes(required) || required.includes(gear)
    );
    if (!found) {
      missingEssentials.push(required);
      compatibilityScore -= 15;
    }
  }
  
  // Check climate requirements
  const climateReqs = compatibilityRules.climate_requirements[climate.toLowerCase()] || [];
  for (const req of climateReqs) {
    const found = allGear.some(gear => 
      gear.includes(req) || req.includes(gear)
    );
    if (!found) {
      issues.push(`Missing ${req} for ${climate} climate`);
      compatibilityScore -= 10;
    }
  }
  
  // Check for conflicts
  for (const conflict of compatibilityRules.conflicts) {
    const hasConflict = conflict.items.every(conflictItem =>
      allGear.some(gear => gear.includes(conflictItem))
    );
    if (hasConflict) {
      issues.push(conflict.issue);
      compatibilityScore -= 20;
    }
  }
  
  // Weight compatibility check
  const totalWeight = allGear.reduce((sum, item) => {
    const gearItem = gearList.essential?.find(g => g.item.toLowerCase() === item) ||
                    gearList.optional?.find(g => g.item.toLowerCase() === item) ||
                    gearList.luxury?.find(g => g.item.toLowerCase() === item);
    return sum + (gearItem?.weight || 0);
  }, 0);
  
  if (totalWeight > 25) {
    issues.push("Total weight may be too heavy for comfortable hiking");
    compatibilityScore -= 15;
  }
  
  // Generate recommendations
  if (missingEssentials.length > 0) {
    recommendations.push(`Add essential items: ${missingEssentials.join(", ")}`);
  }
  
  if (tripType.toLowerCase().includes("mountain") && !allGear.some(gear => gear.includes("helmet"))) {
    recommendations.push("Consider safety gear for mountain trips");
  }
  
  if (climate.toLowerCase().includes("cold") && !allGear.some(gear => gear.includes("insulated"))) {
    recommendations.push("Add insulation for cold weather");
  }
  
  if (totalWeight > 20) {
    recommendations.push("Consider lighter alternatives to reduce pack weight");
  }
  
  // Determine compatibility level
  let compatibilityLevel = "excellent";
  if (compatibilityScore < 70) compatibilityLevel = "poor";
  else if (compatibilityScore < 85) compatibilityLevel = "fair";
  else if (compatibilityScore < 95) compatibilityLevel = "good";
  
  return {
    compatibility_score: Math.max(0, compatibilityScore),
    compatibility_level: compatibilityLevel,
    total_weight: totalWeight,
    issues: issues,
    missing_essentials: missingEssentials,
    recommendations: recommendations,
    gear_count: {
      essential: gearList.essential?.length || 0,
      optional: gearList.optional?.length || 0,
      luxury: gearList.luxury?.length || 0,
      total: allGear.length
    }
  };
}

