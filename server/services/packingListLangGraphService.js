import { StateGraph, START, END } from "@langchain/langgraph";
import { StructuredTool } from "@langchain/core/tools";
import { z } from "zod";
import { ChatOllama } from "@langchain/ollama";
import { lookup_gear_weight } from "../tools/gearLookup.js";
import { calculate_hiking_difficulty } from "../tools/hikingDifficulty.js";
import { SYSTEM_MESSAGE } from "../config/constants.js";

// Initialize Ollama
const ollama = new ChatOllama({
  baseUrl: "http://golem:11434",
  model: "gpt-oss:120b",
});

// Enhanced JSON extraction with better error handling
function extractJSON(content) {
  console.log("🔍 Extracting JSON from content length:", content.length);

  const cleanContent = content
    .replace(/```json\s*/g, "")
    .replace(/```\s*/g, "");

  const firstBrace = cleanContent.indexOf("{");
  const lastBrace = cleanContent.lastIndexOf("}");

  if (firstBrace === -1 || lastBrace === -1 || firstBrace >= lastBrace) {
    console.log(
      "❌ No valid JSON braces found in:",
      cleanContent.substring(0, 200)
    );
    throw new Error("No valid JSON structure found in response");
  }

  const jsonStr = cleanContent.substring(firstBrace, lastBrace + 1);
  console.log("🧹 Extracted JSON preview:", jsonStr.substring(0, 100) + "...");

  try {
    return JSON.parse(jsonStr);
  } catch (error) {
    console.log("❌ JSON parse error:", error.message);
    console.log("Content:", jsonStr.substring(0, 200));
    throw new Error(`JSON parsing failed: ${error.message}`);
  }
}

// Tool definitions
class GearWeightLookupTool extends StructuredTool {
  name = "lookup_gear_weight";
  description =
    "Look up the weight of ONE specific gear item. Call multiple times for multiple items.";
  schema = z.object({
    gear_item: z
      .string()
      .describe("Single gear item name (e.g., 'sleeping bag', 'tent')"),
  });

  async _call({ gear_item }) {
    console.log(`🛠️ Looking up: ${gear_item}`);

    // Prevent malformed input
    if (gear_item.includes("}{") || gear_item.startsWith("{")) {
      return JSON.stringify({
        error: "Invalid format - single item only",
        item: gear_item,
      });
    }

    const result = lookup_gear_weight(gear_item);
    console.log(`✅ Result: ${result.weight}kg`);
    return JSON.stringify(result);
  }
}

class HikingDifficultyTool extends StructuredTool {
  name = "calculate_hiking_difficulty";
  description = "Calculate hiking difficulty to recommend appropriate gear";
  schema = z.object({
    distance_km: z.number(),
    elevation_gain_m: z.number(),
    terrain_type: z.string(),
  });

  async _call({ distance_km, elevation_gain_m, terrain_type }) {
    console.log(
      `🛠️ Calculating difficulty: ${distance_km}km, ${elevation_gain_m}m, ${terrain_type}`
    );
    const result = calculate_hiking_difficulty(
      distance_km,
      elevation_gain_m,
      terrain_type
    );
    console.log(`✅ Difficulty: ${result.difficulty_level}`);
    return JSON.stringify(result);
  }
}

// Create tools and bind to model
const tools = [new GearWeightLookupTool(), new HikingDifficultyTool()];
const modelWithTools = ollama.bindTools(tools);

// State schema
const stateSchema = {
  tripType: z.string().default(""),
  climate: z.string().default(""),
  weightLimit: z.number().default(0),
  destination: z.string().default(""),
  messages: z.array(z.any()).default([]),
  packingList: z.any().optional(),
  error: z.string().optional(),
};

// Enhanced tool call processing with duplicate detection
async function processToolCalls(messages) {
  let currentMessages = [...messages];
  let iterations = 0;
  const maxIterations = 6;
  const calledTools = new Set();

  while (iterations < maxIterations) {
    const lastMessage = currentMessages[currentMessages.length - 1];

    if (!lastMessage.tool_calls?.length) break;

    iterations++;
    console.log(
      `🔧 Processing ${lastMessage.tool_calls.length} tool call(s) (iteration ${iterations})`
    );

    let hasValidCalls = false;

    for (const toolCall of lastMessage.tool_calls) {
      const tool = tools.find((t) => t.name === toolCall.name);

      if (!tool) {
        console.log(`⚠️ Skipping: ${toolCall.name}`);
        continue;
      }

      // Check for duplicate tool calls
      const toolKey = `${toolCall.name}:${JSON.stringify(toolCall.args)}`;
      if (calledTools.has(toolKey)) {
        console.log(`⚠️ Skipping duplicate: ${toolCall.name} with same args`);
        continue;
      }

      calledTools.add(toolKey);
      hasValidCalls = true;

      try {
        const result = await tool._call(toolCall.args);
        currentMessages.push({
          role: "tool",
          content: result,
          tool_call_id: toolCall.id,
        });
      } catch (error) {
        console.error(`❌ Tool error: ${error.message}`);
        currentMessages.push({
          role: "tool",
          content: JSON.stringify({ error: error.message }),
          tool_call_id: toolCall.id,
        });
      }
    }

    if (!hasValidCalls) {
      console.log("⚠️ No valid tools called, ending loop");
      break;
    }

    // Limit tool calls - if we have 3+ successful calls, force completion
    if (calledTools.size >= 3) {
      console.log("🎯 Sufficient tool calls made, requesting completion");
      break;
    }

    try {
      const response = await modelWithTools.invoke(currentMessages);
      console.log("🤖 LLM response received", response);
      currentMessages.push(response);
    } catch (error) {
      console.log("🔄 Falling back to non-tool model");
      const response = await ollama.invoke(currentMessages);
      currentMessages.push(response);
      break;
    }
  }

  return currentMessages;
}

// Node 1: Assess trip and start tool calls
async function assessTripNode(state) {
  console.log("📋 Assessing trip requirements...");

  const { tripType, climate, weightLimit, destination } = state;

  const messages = [
    {
      role: "system",
      content: `${SYSTEM_MESSAGE}

CRITICAL RULES:
- Use lookup_gear_weight for ONE item at a time only
- Do NOT call the same tool with same arguments twice
- After 2-3 tool calls, provide final JSON packing list
- Do NOT batch multiple items in one call`,
    },
    {
      role: "user",
      content: `Trip: ${tripType}, Climate: ${climate}, Weight limit: ${weightLimit}kg, Destination: ${destination}.
      
Assume: 15km distance for day hikes (25km multi-day), 800m elevation, technical terrain for mountains.

First calculate hiking difficulty, then lookup 1-2 key gear weights, then provide optimized JSON packing list.`,
    },
  ];

  try {
    const response = await modelWithTools.invoke(messages);
    console.log("🤖 LLM response received", response);
    return { messages: [...messages, response] };
  } catch (error) {
    return { error: `Assessment failed: ${error.message}` };
  }
}

// Node 2: Process tools and generate final list
async function generateListNode(state) {
  console.log("📦 Generating packing list...");

  try {
    const processedMessages = await processToolCalls(state.messages);
    const lastMessage = processedMessages[processedMessages.length - 1];

    let packingList;

    try {
      packingList = extractJSON(lastMessage.content);
      console.log("✅ JSON found in response");
    } catch {
      console.log("📝 Requesting explicit JSON...");

      processedMessages.push({
        role: "user",
        content:
          "Based on the tool results above, provide the final packing list in JSON format with essential, optional, and luxury items. Include weights and categories. Do not use any more tools.",
      });

      const finalResponse = await ollama.invoke(processedMessages);
      console.log("🤖 Final response received");
      packingList = extractJSON(finalResponse.content);
      console.log("✅ Final JSON generated");
    }

    return { messages: processedMessages, packingList };
  } catch (error) {
    console.error("❌ Generation error:", error);
    return { error: `Generation failed: ${error.message}` };
  }
}

// Create and compile workflow
const workflow = new StateGraph({ channels: stateSchema })
  .addNode("assess", assessTripNode)
  .addNode("generate", generateListNode)
  .addEdge(START, "assess")
  .addEdge("assess", "generate")
  .addEdge("generate", END)
  .compile();

// Main export function
export async function generatePackingListWithLangGraph(
  tripType,
  climate,
  weightLimit,
  destination
) {
  console.log("🚀 Starting LangGraph workflow...");

  try {
    const result = await workflow.invoke({
      tripType,
      climate,
      weightLimit,
      destination,
    });

    if (result.error) throw new Error(result.error);
    if (!result.packingList) throw new Error("No packing list generated");

    return result.packingList;
  } catch (error) {
    console.error("❌ Workflow failed:", error);
    throw error;
  }
}
