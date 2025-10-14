export const TOOL_DEFINITIONS = [
  {
    type: "function",
    function: {
      name: "lookup_gear_weight",
      description: "Look up the actual weight of specific outdoor gear items from a database for accurate weight planning. Use sparingly for key items only.",
      parameters: {
        type: "object",
        properties: {
          gear_item: {
            type: "string",
            description: "The name of the gear item to look up (e.g., 'sleeping bag', 'tent', 'hiking boots')"
          }
        },
        required: ["gear_item"]
      }
    }
  },
  {
    type: "function",
    function: {
      name: "calculate_hiking_difficulty",
      description: "Calculate hiking difficulty score based on distance, elevation gain, and terrain type to recommend appropriate gear",
      parameters: {
        type: "object",
        properties: {
          distance_km: {
            type: "number",
            description: "Total hiking distance in kilometers"
          },
          elevation_gain_m: {
            type: "number",
            description: "Total elevation gain in meters"
          },
          terrain_type: {
            type: "string",
            description: "Type of terrain (trail, off-trail, technical, scrambling, mountaineering)"
          }
        },
        required: ["distance_km", "elevation_gain_m", "terrain_type"]
      }
    }
  },
  {
    type: "function",
    function: {
      name: "optimize_for_budget",
      description: "Optimize gear selection based on budget constraints and provide cost analysis",
      parameters: {
        type: "object",
        properties: {
          gear_list: {
            type: "object",
            description: "The complete gear list with essential, optional, and luxury items"
          },
          budget: {
            type: "number",
            description: "Maximum budget in USD for gear purchases"
          }
        },
        required: ["gear_list", "budget"]
      }
    }
  },
  {
    type: "function",
    function: {
      name: "check_gear_compatibility",
      description: "Check gear compatibility, identify missing essentials, and detect potential conflicts",
      parameters: {
        type: "object",
        properties: {
          gear_list: {
            type: "object",
            description: "The complete gear list to check for compatibility"
          },
          trip_type: {
            type: "string",
            description: "Type of trip (hiking, camping, mountaineering, backpacking)"
          },
          climate: {
            type: "string",
            description: "Climate conditions (cold, hot, wet, dry)"
          }
        },
        required: ["gear_list", "trip_type", "climate"]
      }
    }
  }
];