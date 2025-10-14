// server/tools/budgetOptimization.js
export function optimize_for_budget(gearList, budget) {
  console.log(`💰 Optimizing gear for budget: $${budget}`);
  
  // Sample gear costs (in USD) - you can expand this
  const gearCosts = {
    "tent": 200,
    "sleeping bag": 150,
    "backpack": 180,
    "hiking boots": 120,
    "water bottle": 15,
    "headlamp": 25,
    "first aid kit": 30,
    "map": 10,
    "compass": 20,
    "trekking poles": 80,
    "cooking stove": 60,
    "water filter": 40,
    "emergency shelter": 50,
    "gps": 300,
    "camera": 400,
    "portable speaker": 80,
    "camp chair": 40,
    "solar charger": 100
  };
  
  let totalCost = 0;
  let optimizedGear = [];
  let budgetRemaining = budget;
  let recommendations = [];
  
  // Calculate costs for each gear item
  for (const category in gearList) {
    if (Array.isArray(gearList[category])) {
      const categoryItems = gearList[category].map(item => {
        const itemName = item.item.toLowerCase();
        let cost = gearCosts[itemName] || 25; // Default cost for unknown items
        
        // Check for partial matches
        if (cost === 25) {
          const partialMatch = Object.keys(gearCosts).find(key => 
            itemName.includes(key) || key.includes(itemName)
          );
          if (partialMatch) {
            cost = gearCosts[partialMatch];
          }
        }
        
        return {
          ...item,
          cost: cost,
          affordable: cost <= budgetRemaining
        };
      });
      
      // Sort by priority (essential first) and cost
      const sortedItems = categoryItems.sort((a, b) => {
        if (category === 'essential') return a.cost - b.cost;
        if (category === 'optional') return a.cost - b.cost;
        return a.cost - b.cost;
      });
      
      // Add affordable items
      for (const item of sortedItems) {
        if (item.affordable) {
          optimizedGear.push(item);
          totalCost += item.cost;
          budgetRemaining -= item.cost;
        } else {
          recommendations.push(`Consider ${item.item} ($${item.cost}) - over budget`);
        }
      }
    }
  }
  
  // Generate budget-specific recommendations
  if (budgetRemaining < 50) {
    recommendations.push("Consider renting expensive items like tent or backpack");
  }
  if (totalCost > budget * 0.8) {
    recommendations.push("Budget is tight - prioritize essential items only");
  }
  if (budgetRemaining > 200) {
    recommendations.push("Budget allows for luxury items - consider upgrading gear quality");
  }
  
  return {
    optimized_gear: optimizedGear,
    total_cost: totalCost,
    budget_remaining: budgetRemaining,
    budget_utilization: (totalCost / budget * 100).toFixed(1),
    recommendations: recommendations,
    cost_breakdown: {
      essential: optimizedGear.filter(item => gearList.essential?.some(orig => orig.item === item.item)).reduce((sum, item) => sum + item.cost, 0),
      optional: optimizedGear.filter(item => gearList.optional?.some(orig => orig.item === item.item)).reduce((sum, item) => sum + item.cost, 0),
      luxury: optimizedGear.filter(item => gearList.luxury?.some(orig => orig.item === item.item)).reduce((sum, item) => sum + item.cost, 0)
    }
  };
}

