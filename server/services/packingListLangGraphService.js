import { StateGraph, START, END } from "@langchain/langgraph";
import { StructuredTool } from "@langchain/core/tools";
import { z } from "zod";
import { ChatOllama } from "@langchain/ollama";
import { lookup_gear_weight } from "../tools/gearLookup.js";
import { calculate_hiking_difficulty } from "../tools/hikingDifficulty.js";
import { check_gear_compatibility } from "../tools/gearCompatibility.js";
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


class GearCompatibilityTool extends StructuredTool {
  name = "check_gear_compatibility";
  description = "Check gear compatibility, identify missing essentials, and detect potential conflicts";
  schema = z.object({
    gear_list: z.object({
      essential: z.array(z.any()).optional(),
      optional: z.array(z.any()).optional(),
      luxury: z.array(z.any()).optional()
    }),
    trip_type: z.string(),
    climate: z.string()
  });

  async _call({ gear_list, trip_type, climate }) {
    console.log(`🔍 Checking compatibility for ${trip_type} in ${climate}`);
    const result = check_gear_compatibility(gear_list, trip_type, climate);
    console.log(`✅ Compatibility check: ${result.compatibility_level} (${result.compatibility_score}%)`);
    return JSON.stringify(result);
  }
}

// Create tools and bind to model
const tools = [
  new GearWeightLookupTool(), 
  new HikingDifficultyTool(),
  new GearCompatibilityTool()
];
const modelWithTools = ollama.bindTools(tools);

// Enhanced state schema with decision-making fields
const stateSchema = {
  tripType: z.string().default(""),
  climate: z.string().default(""),
  weightLimit: z.number().default(0),
  destination: z.string().default(""),
  messages: z.array(z.any()).default([]),
  packingList: z.any().optional(),
  error: z.string().optional(),
  
  // New decision-making fields
  difficultyAssessment: z.any().optional(),
  compatibilityCheck: z.any().optional(),
  decisionPath: z.string().default("initial"),
  needsCompatibilityCheck: z.boolean().default(false),
  researchComplete: z.boolean().default(false),
  finalRecommendations: z.any().optional()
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
    
    // Process tool calls to extract difficulty assessment
    const processedMessages = await processToolCalls([...messages, response]);
    
    // Extract difficulty assessment from tool results
    const difficultyAssessment = processedMessages
      .filter(msg => msg.role === "tool" && msg.content)
      .map(msg => {
        try {
          const result = JSON.parse(msg.content);
          if (result.difficulty_level) {
            return result;
          }
          return null;
        } catch {
          return null;
        }
      })
      .find(result => result !== null);

    return { 
      messages: processedMessages,
      difficultyAssessment: difficultyAssessment || { difficulty_level: "Moderate", difficulty_score: 5 },
      decisionPath: "difficulty_assessed"
    };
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

    return { 
      messages: processedMessages, 
      packingList,
      decisionPath: "initial_generation_complete"
    };
  } catch (error) {
    console.error("❌ Generation error:", error);
    return { error: `Generation failed: ${error.message}` };
  }
}


// Node 4: Compatibility Check
async function compatibilityCheckNode(state) {
  console.log("🔍 Checking gear compatibility...");
  
  const { packingList, tripType, climate } = state;
  
  // Call compatibility check tool directly with proper parameters
  try {
    const compatibilityTool = tools.find(tool => tool.name === "check_gear_compatibility");
    if (!compatibilityTool) {
      throw new Error("Compatibility check tool not found");
    }

    // Call the tool directly with proper parameters
    const compatibilityResult = await compatibilityTool._call({
      gear_list: packingList,
      trip_type: tripType,
      climate: climate
    });

    const compatibilityCheck = JSON.parse(compatibilityResult);
    console.log(`✅ Compatibility check: ${compatibilityCheck.compatibility_level} (${compatibilityCheck.compatibility_score}%)`);

    return { 
      compatibilityCheck: compatibilityCheck,
      decisionPath: "compatibility_checked"
    };
  } catch (error) {
    console.error("Compatibility check error:", error);
    return { 
      compatibilityCheck: { 
        compatibility_score: 100, 
        compatibility_level: "excellent",
        error: error.message 
      },
      decisionPath: "compatibility_checked"
    };
  }
}

// Node 5: Decision Router
async function decisionRouterNode(state) {
  console.log("🤔 Making routing decisions...");
  
  const { 
    difficultyAssessment, 
    compatibilityCheck, 
    researchComplete,
    packingList,
    decisionPath 
  } = state;

  console.log("Current state:", {
    hasDifficulty: !!difficultyAssessment,
    hasPackingList: !!packingList,
    hasCompatibilityCheck: !!compatibilityCheck,
    researchComplete,
    currentPath: decisionPath
  });

  // Decision logic based on current state
  if (!difficultyAssessment) {
    console.log("→ Routing to difficulty assessment");
    return { decisionPath: "difficulty_assessment" };
  }
  
  if (!packingList) {
    console.log("→ Routing to initial packing list generation");
    return { decisionPath: "initial_generation" };
  }
  
  if (!compatibilityCheck) {
    console.log("→ Routing to compatibility check");
    return { decisionPath: "compatibility_check" };
  }
  
  // Check if we need more research based on results
  const needsMoreResearch = 
    (compatibilityCheck && compatibilityCheck.compatibility_score < 70) ||
    (difficultyAssessment && difficultyAssessment.difficulty_level === "Expert");
  
  if (needsMoreResearch && !researchComplete) {
    console.log("→ Routing to additional research");
    return { decisionPath: "additional_research" };
  }
  
  // If we have all analyses and don't need more research, go to final optimization
  if (difficultyAssessment && packingList && compatibilityCheck) {
    console.log("→ All analyses complete, routing to final optimization");
    return { decisionPath: "final_optimization" };
  }
  
  // Fallback - should not reach here
  console.log("→ Fallback: routing to final optimization");
  return { decisionPath: "final_optimization" };
}

// Node 6: Additional Research
async function additionalResearchNode(state) {
  console.log("🔬 Conducting additional research...");
  
  const { 
    difficultyAssessment, 
    compatibilityCheck,
    packingList,
    tripType,
    climate 
  } = state;

  let researchFocus = [];
  
  // Determine what needs more research
  if (compatibilityCheck && compatibilityCheck.compatibility_score < 70) {
    researchFocus.push("gear compatibility");
  }
  if (difficultyAssessment && difficultyAssessment.difficulty_level === "Expert") {
    researchFocus.push("safety equipment");
  }

  const messages = [
    {
      role: "system",
      content: `Conduct additional research to improve the packing list. Focus on: ${researchFocus.join(", ")}. Use available tools to gather more information and refine recommendations.`
    },
    {
      role: "user",
      content: `Current packing list needs improvement in: ${researchFocus.join(", ")}. Please research and provide better recommendations.`
    }
  ];

  try {
    const response = await modelWithTools.invoke(messages);
    const processedMessages = await processToolCalls([...messages, response]);
    
    return { 
      messages: processedMessages,
      researchComplete: true,
      decisionPath: "research_complete"
    };
  } catch (error) {
    return { error: `Additional research failed: ${error.message}` };
  }
}

// Node 7: Final Optimization
async function finalOptimizationNode(state) {
  console.log("🎯 Final optimization and recommendations...");
  
  const { 
    difficultyAssessment, 
    compatibilityCheck,
    packingList 
  } = state;

  // Generate final recommendations based on all analysis
  const finalRecommendations = {
    difficulty_based: difficultyAssessment,
    compatibility_check: compatibilityCheck,
    optimized_packing_list: packingList,
    summary: {
      total_weight: Object.values(packingList || {}).flat().reduce((sum, item) => sum + (item.weight || 0), 0),
      compatibility_score: compatibilityCheck?.compatibility_score || 100,
      difficulty_level: difficultyAssessment?.difficulty_level || "Moderate"
    }
  };

  return { 
    finalRecommendations,
    decisionPath: "complete"
  };
}

// Note: Router function removed - using linear flow to prevent recursion issues

// Simplified workflow to prevent recursion issues
const workflow = new StateGraph({ channels: stateSchema })
  .addNode("assess", assessTripNode)
  .addNode("generate", generateListNode)
  .addNode("compatibility", compatibilityCheckNode)
  .addNode("optimize", finalOptimizationNode)
  .addNode("final", (state) => ({ ...state, decisionPath: "complete" }))
  
  // Linear flow to prevent recursion
  .addEdge(START, "assess")
  .addEdge("assess", "generate")
  .addEdge("generate", "compatibility")
  .addEdge("compatibility", "optimize")
  .addEdge("optimize", "final")
  .addEdge("final", END)
  .compile();

// Main export function
export async function generatePackingListWithLangGraph(
  tripType,
  climate,
  weightLimit,
  destination
) {
  console.log("🚀 Starting enhanced LangGraph workflow with decision-making...");

  try {
    const result = await workflow.invoke({
      tripType,
      climate,
      weightLimit,
      destination,
      decisionPath: "initial"
    }, {
      recursionLimit: 50
    });

    if (result.error) throw new Error(result.error);
    
    // Return the final optimized packing list with all analysis
    return {
      packingList: result.packingList || result.finalRecommendations?.optimized_packing_list,
      analysis: {
        difficulty: result.difficultyAssessment,
        compatibility: result.compatibilityCheck,
        finalRecommendations: result.finalRecommendations
      },
      decisionPath: result.decisionPath
    };
  } catch (error) {
    console.error("❌ Enhanced workflow failed:", error);
    throw error;
  }
}
