import axios from "axios";
import { OLLAMA_API_URL, MODEL, SYSTEM_MESSAGE } from '../config/constants.js';
import { lookup_gear_weight} from '../tools/gearLookup.js';
import { calculate_hiking_difficulty } from '../tools/hikingDifficulty.js';
import { TOOL_DEFINITIONS } from '../tools/definitions.js';

export async function generatePackingList(tripType, climate, weightLimit, destination) {
  let messages = [
    {
      role: "system",
      content: SYSTEM_MESSAGE,
    },
    {
      role: "user",
      content: `Trip type: ${tripType}, Climate: ${climate}, Weight limit: ${weightLimit}kg, Destination: ${destination}. 

      For this trip, assume typical hiking parameters:
      - Distance: 15km for day hikes, 25km for multi-day trips  
      - Elevation gain: 800m for moderate terrain
      - Terrain type: trail for most destinations, technical for mountainous areas

      First, calculate the hiking difficulty to understand gear requirements, then use gear weight lookups for accurate weights. Provide a JSON packing list optimized for this specific destination and climate conditions.`
    }
  ];

  let response = await axios.post(OLLAMA_API_URL, {
    model: MODEL,
    stream: false,
    messages: messages,
    tools: TOOL_DEFINITIONS
  }, {
    timeout: 60000
  });

  // Handle tool calls
  while (response.data.message.tool_calls && response.data.message.tool_calls.length > 0) {
    console.log(`🔧 Processing ${response.data.message.tool_calls.length} tool call(s)`);
    
    messages.push({
      role: "assistant",
      content: response.data.message.content,
      tool_calls: response.data.message.tool_calls
    });
    
    for (const toolCall of response.data.message.tool_calls) {
      if (toolCall.function) {
        console.log(`🛠️ Calling tool: ${toolCall.function.name}`);
        
        try {
          let args;
          if (typeof toolCall.function.arguments === 'string') {
            args = JSON.parse(toolCall.function.arguments);
          } else {
            args = toolCall.function.arguments;
          }
          
          console.log(`Tool arguments:`, args);
          
          let result;
          if (toolCall.function.name === "lookup_gear_weight") {
            result = lookup_gear_weight(args.gear_item);
          } else if (toolCall.function.name === "calculate_hiking_difficulty") {
            result = calculate_hiking_difficulty(args.distance_km, args.elevation_gain_m, args.terrain_type);
          }
          
          if (result) {
            messages.push({
              role: "tool",
              content: JSON.stringify(result),
              tool_call_id: toolCall.id
            });
            console.log(`Tool ${toolCall.function.name} executed successfully`);
          } else {
            console.log(`Tool ${toolCall.function.name} returned no result`);
          }
        } catch (parseError) {
          console.error(`Error executing tool ${toolCall.function.name}:`, parseError.message);
          messages.push({
            role: "tool",
            content: JSON.stringify({ error: "Could not parse arguments" }),
            tool_call_id: toolCall.id
          });
        }
      }
    }
    
    console.log(`🔄 Making follow-up request to LLM with tool results`);
    
    response = await axios.post(OLLAMA_API_URL, {
      model: MODEL,
      stream: false,
      messages: messages,
      tools: TOOL_DEFINITIONS
    }, {
      timeout: 60000
    });
  }

  if (!response.data.message || !response.data.message.content) {
    throw new Error("No content in response");
  }

  const content = response.data.message.content;
  const cleanContent = content
    .replace(/```json\n?/g, '')
    .replace(/```\n?/g, '')
    .replace(/^[^{]*/, '')
    .replace(/[^}]*$/, '')
    .trim();
  
  if (!cleanContent.startsWith('{')) {
    throw new Error("Response does not contain valid JSON");
  }
  
  return JSON.parse(cleanContent);
}