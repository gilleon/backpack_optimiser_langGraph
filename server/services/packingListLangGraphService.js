import { StateGraph, START, END } from "@langchain/langgraph";
import { StructuredTool } from "@langchain/core/tools";
import { z } from "zod";
import { ChatOllama } from "@langchain/ollama";
import { lookup_gear_weight } from "../tools/gearLookup.js";
import { calculate_hiking_difficulty } from "../tools/hikingDifficulty.js";
import { SYSTEM_MESSAGE } from "../config/constants.js";
import { tr } from "zod/v4/locales";

// Initialize Ollama
const ollama = new ChatOllama({
  baseUrl: "http://golem:11434",
  model: "gpt-oss:120b",
});

// Robust JSON extraction function
function extractJSON(content) {

  // Remove markdown code blocks
  let cleanContent = content.replace(/```json\s*/g, "").replace(/```\s*/g, "");

  // Find the first { and last } to extract JSON
  const firstBrace = cleanContent.indexOf("{");
  const lastBrace = cleanContent.lastIndexOf("}");

  if (firstBrace === -1 || lastBrace === -1 || firstBrace >= lastBrace) {
    throw new Error("No valid JSON structure found in response");
  }

  cleanContent = cleanContent.substring(firstBrace, lastBrace + 1);

  try {
    return JSON.parse(cleanContent);
  } catch (parseError) {
    throw new Error(`JSON parsing failed: ${parseError.message}`);
  }
}

// Define StructuredTool instances
class GearWeightLookupTool extends StructuredTool {
  name = "lookup_gear_weight";
  description =
    "Look up the actual weight of ONE specific outdoor gear item from a database. Call this tool multiple times for multiple items, do not batch them together.";

  schema = z.object({
    gear_item: z
      .string()
      .describe(
        "The name of ONE gear item to look up (e.g., 'sleeping bag', 'tent', 'hiking boots'). Do not provide multiple items."
      ),
  });

  async _call({ gear_item }) {
    console.log(`🛠️ Looking up gear weight for: ${gear_item}`);

    // Validate that it's a single item (basic check)
    if (gear_item.includes("}{") || gear_item.startsWith("{")) {
      // console.log(`⚠️ Invalid gear_item format detected: ${gear_item}`);
      return JSON.stringify({
        error: "Invalid format - please lookup one item at a time",
        item: gear_item,
      });
    }

    const result = lookup_gear_weight(gear_item);
    console.log(`✅ Gear lookup result:`, result);
    return JSON.stringify(result);
  }
}
class HikingDifficultyTool extends StructuredTool {
  name = "calculate_hiking_difficulty";
  description =
    "Calculate hiking difficulty score based on distance, elevation gain, and terrain type to recommend appropriate gear";

  schema = z.object({
    distance_km: z.number().describe("Total hiking distance in kilometers"),
    elevation_gain_m: z.number().describe("Total elevation gain in meters"),
    terrain_type: z
      .string()
      .describe(
        "Type of terrain (trail, off-trail, technical, scrambling, mountaineering)"
      ),
  });

  async _call({ distance_km, elevation_gain_m, terrain_type }) {
    console.log(
      `🛠️ Calculating hiking difficulty for: ${distance_km}km, ${elevation_gain_m}m elevation, ${terrain_type} terrain`
    );
    const result = calculate_hiking_difficulty(
      distance_km,
      elevation_gain_m,
      terrain_type
    );
    console.log(`✅ Difficulty calculation result:`, result);
    return JSON.stringify(result);
  }
}

// Create tool instances
const gearWeightLookupTool = new GearWeightLookupTool();
const hikingDifficultyTool = new HikingDifficultyTool();
const tools = [gearWeightLookupTool, hikingDifficultyTool];

// Bind tools to the model
const modelWithTools = ollama.bindTools(tools);

// Define state schema
const graphStateData = {
  tripType: z.string().default(""),
  climate: z.string().default(""),
  weightLimit: z.number().default(0),
  destination: z.string().default(""),
  messages: z.array(z.any()).default([]),
  packingList: z.any().optional(),
  error: z.string().optional(),
};

// Node 1: Initialize and assess trip requirements
async function assessTripNode(state) {
  console.log("📋 Assessing trip requirements...");

  const { tripType, climate, weightLimit, destination } = state;

  // Create initial messages with more specific instructions
  const messages = [
    {
      role: "system",
      content: `${SYSTEM_MESSAGE}

IMPORTANT TOOL USAGE RULES:
- Use lookup_gear_weight tool for ONE item at a time only
- Do not batch multiple items in a single tool call
- Call the tool multiple times if you need weights for multiple items
- After getting all necessary weights, provide the final JSON packing list`,
    },
    {
      role: "user",
      content: `Trip type: ${tripType}, Climate: ${climate}, Weight limit: ${weightLimit}kg, Destination: ${destination}. 

      For this trip, assume typical hiking parameters:
      - Distance: 15km for day hikes, 25km for multi-day trips  
      - Elevation gain: 800m for moderate terrain
      - Terrain type: trail for most destinations, technical for mountainous areas

      First, calculate the hiking difficulty to understand gear requirements, then use gear weight lookups for accurate weights (one item at a time). Provide a JSON packing list optimized for this specific destination and climate conditions.`,
    },
  ];

  try {
    // Invoke the model with tools
    const response = await modelWithTools.invoke(messages);
    console.log("🤖 LLM response received");

    return {
      messages: [...messages, response],
    };
  } catch (error) {
    console.error("❌ Error in assess trip node:", error);
    return {
      error: `Assessment failed: ${error.message}`,
    };
  }
}

// Node 2: Generate packing list
async function generatePackingListNode(state) {
  console.log("📦 Generating packing list...");

  const { messages } = state;
}


// Create the stateGraph
const workflow = new StateGraph({channels: graphStateData});

workflow.addNode("assess_trip", assessTripNode);
workflow.addNode("generate_list", generatePackingListNode);

workflow.addEdge(START, "assess_trip");
workflow.addEdge("assess_trip", "generate_list");
workflow.addEdge("generate_list", END);

const workflows = workflow.compile();

export async function generatePackingListWithLangGraph(tripType, climate, weightLimit, destination) {
  const state = {
    tripType,
    climate,
    weightLimit,
    destination,
  };
  const result = await workflows.invoke(state);
  return result.packingList;
}