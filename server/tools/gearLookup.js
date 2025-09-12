import { GEAR_WEIGHTS } from '../data/gearWeights.js';

export function lookup_gear_weight(gearItem) {
  const normalizedItem = gearItem.toLowerCase().trim();
  const weight = GEAR_WEIGHTS[normalizedItem];
  
  if (weight !== undefined) {
    return {
      item: gearItem,
      weight: weight,
      found: true
    };
  } else {
    return {
      item: gearItem,
      weight: 0.5,
      found: false,
      note: "Weight estimated - item not in database"
    };
  }
}

export const TOOL_DEFINITION = {
  type: "function",
  function: {
    name: "lookup_gear_weight",
    description: "Look up the accurate weight of a specific piece of backpacking gear",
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