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
    console.log("🤖 LLM response received",);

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
  let currentMessages = [...messages];
  let iterationCount = 0;
  const maxIterations = 15;

  try {
    let lastMessage = currentMessages[currentMessages.length - 1];

    // Process tool calls if they exist
    while (
      lastMessage.tool_calls &&
      lastMessage.tool_calls.length > 0 &&
      iterationCount < maxIterations
    ) {
      iterationCount++;
      console.log(
        `🔧 Processing ${lastMessage.tool_calls.length} tool call(s) (iteration ${iterationCount})`
      );

      let hasValidToolCalls = false;

      // Execute each tool call
      for (const toolCall of lastMessage.tool_calls) {
        console.log(`🛠️ Executing tool: ${toolCall.name}`);

        try {
          // Find the appropriate tool
          const tool = tools.find((t) => t.name === toolCall.name);
          if (!tool) {
            console.log(`⚠️ Skipping unknown tool: ${toolCall.name}`);
            continue;
          }

          hasValidToolCalls = true;

          // Execute the tool with error handling for malformed arguments
          let result;
          try {
            result = await tool._call(toolCall.args);
          } catch (toolCallError) {
            console.log(
              `⚠️ Tool call failed, providing error response: ${toolCallError.message}`
            );
            result = JSON.stringify({
              error: `Tool call failed: ${toolCallError.message}`,
              suggestion: "Please try calling the tool with a single item only",
            });
          }

          // Add tool result to messages
          currentMessages.push({
            role: "tool",
            content: result,
            tool_call_id: toolCall.id,
          });

          console.log(`✅ Tool ${toolCall.name} executed successfully`);
        } catch (toolError) {
          console.error(`❌ Error executing tool ${toolCall.name}:`, toolError);
          currentMessages.push({
            role: "tool",
            content: JSON.stringify({
              error: `Tool execution failed: ${toolError.message}`,
            }),
            tool_call_id: toolCall.id,
          });
        }
      }

      // If no valid tools were called, break to prevent infinite loop
      if (!hasValidToolCalls) {
        console.log("⚠️ No valid tools were called, ending tool call loop");
        break;
      }

      // Get next response from model with better error handling
      console.log("🔄 Getting follow-up response from LLM...");
      try {
        const followUpResponse = await modelWithTools.invoke(currentMessages);
        currentMessages.push(followUpResponse);
        lastMessage = followUpResponse;
      } catch (invokeError) {
        console.error("❌ Error invoking model:", invokeError.message);
        // If there's an error with tool calls, try without tools
        console.log("🔄 Trying without tools...");
        const fallbackResponse = await ollama.invoke(currentMessages);
        currentMessages.push(fallbackResponse);
        lastMessage = fallbackResponse;
        break; // Exit tool call loop
      }
    }

    if (iterationCount >= maxIterations) {
      console.log(
        "⚠️ Maximum iterations reached, requesting final JSON output"
      );
    }

    // Check if we have JSON in the last message, if not, request it explicitly
    const finalContent = lastMessage.content;
    let packingList;

    try {
      // Try to extract JSON from current content
      packingList = extractJSON(finalContent);
      console.log("✅ Packing list found in current response");
    } catch (jsonError) {
      console.log(
        "📝 No JSON found, requesting final packing list explicitly..."
      );

      // Add explicit request for JSON output
      currentMessages.push({
        role: "user",
        content:
          "Based on all the tool results above, please provide the final packing list in the exact JSON format requested. Include essential, optional, and luxury items with weights and categories. Do not use any tools, just provide the JSON.",
      });

      // Get final JSON response without tools
      const finalResponse = await ollama.invoke(currentMessages);
      console.log("🤖 Final JSON response received");

      packingList = extractJSON(finalResponse.content);
      console.log("✅ Final packing list generated successfully");
    }

    return {
      messages: currentMessages,
      packingList: packingList,
    };
  } catch (error) {
    console.error("❌ Error generating packing list:", error);
    return {
      error: `Packing list generation failed: ${error.message}`,
    };
  }
}

// Create the stateGraph workflow
const workflow = new StateGraph({channels: graphStateData});

// Add nodes to the workflow
workflow.addNode("assess_trip", assessTripNode);
workflow.addNode("generate_list", generatePackingListNode);

// Define the edges between the nodes
workflow.addEdge(START, "assess_trip");
workflow.addEdge("assess_trip", "generate_list");
workflow.addEdge("generate_list", END);

// Compile the workflow
const workflows = workflow.compile();

// Export the workflow
export async function generatePackingListWithLangGraph(tripType, climate, weightLimit, destination) {
  console.log("🚀 Starting LangGraph packing list generation...");

  try {
    const result = await workflows.invoke({
      tripType,
      climate,
      weightLimit,
      destination,
    });

    if (result.error) {
      throw new Error(result.error);
    }

    if (!result.packingList) {
      throw new Error("No packing list generated");
    }

    return result.packingList;
  } catch (error) {
    console.error("❌ LangGraph workflow failed:", error);
    throw error;
  }
}