import { GEAR_WEIGHTS } from '../data/gearWeights.js';

export function lookup_gear_weight(gearItem) {  
  const normalizedItem = gearItem.toLowerCase().trim();
  let weight = GEAR_WEIGHTS[normalizedItem];
  let exactMatch = weight !== undefined;
  
  // If exact match not found, try partial matching
  if (weight === undefined) {
    const partialMatches = Object.keys(GEAR_WEIGHTS).filter(item => {
      return item.includes(normalizedItem) || normalizedItem.includes(item);
    });
    
    if (partialMatches.length > 0) {
      weight = GEAR_WEIGHTS[partialMatches[0]];
      // console.log(`Found partial match: ${partialMatches[0]} for ${gearItem}`);
    }
  }
  
  if (weight !== undefined) {
    return {
      item: gearItem,
      weight: weight,
      found: true,
      exact_match: exactMatch
    };
  } else {
    // Generate suggestions based on word matching
    const suggestions = Object.keys(GEAR_WEIGHTS).filter(item => {
      const words = normalizedItem.split(' ');
      return words.some(word => item.includes(word) || word.includes(item));
    }).slice(0, 5);
    
    return {
      item: gearItem,
      weight: null,
      found: false,
      message: "Item not found in database",
      suggestions: suggestions.length > 0 ? suggestions : ["water bottle", "hiking boots", "backpack", "sleeping bag", "tent"]
    };
  }
}

export const TOOL_DEFINITION = {
  type: "function",
  function: {
    name: "lookup_gear_weight",
    description: "Look up the accurate weight of a specific piece of backpacking gear. Supports exact and partial matching with suggestions for items not found.",
    parameters: {
      type: "object",
      properties: {
        gearItem: {
          type: "string",
          description: "The name of the gear item to look up (e.g., 'water bottle', 'sleeping bag')"
        }
      },
      required: ["gearItem"]
    }
  }
};