import axios from "axios";
import { OLLAMA_API_URL, MODEL, SYSTEM_MESSAGE } from '../config/constants.js';
import { lookup_gear_weight, TOOL_DEFINITION } from '../tools/gearLookup.js';

export async function generatePackingList(tripType, climate, weightLimit, destination) {
  let messages = [
    {
      role: "system",
      content: SYSTEM_MESSAGE,
    },
    {
      role: "user",
      content: `Trip type: ${tripType}, Climate: ${climate}, Weight limit: ${weightLimit}kg, Destination: ${destination}. Provide a JSON packing list optimized for this specific destination and climate conditions.`
    }
  ];

  let response = await axios.post(OLLAMA_API_URL, {
    model: MODEL,
    stream: false,
    messages: messages,
    tools: [TOOL_DEFINITION]
  }, {
    timeout: 60000
  });

  // Handle tool calls
  while (response.data.message.tool_calls && response.data.message.tool_calls.length > 0) {
    messages.push({
      role: "assistant",
      content: response.data.message.content,
      tool_calls: response.data.message.tool_calls
    });
    
    for (const toolCall of response.data.message.tool_calls) {
      if (toolCall.function && toolCall.function.name === "lookup_gear_weight") {
        try {
          let args;
          if (typeof toolCall.function.arguments === 'string') {
            args = JSON.parse(toolCall.function.arguments);
          } else {
            args = toolCall.function.arguments;
          }
          
          const result = lookup_gear_weight(args.gearItem);
          
          messages.push({
            role: "tool",
            content: JSON.stringify(result),
            tool_call_id: toolCall.id
          });
        } catch (parseError) {
          messages.push({
            role: "tool",
            content: JSON.stringify({ error: "Could not parse arguments" }),
            tool_call_id: toolCall.id
          });
        }
      }
    }
    
    response = await axios.post(OLLAMA_API_URL, {
      model: MODEL,
      stream: false,
      messages: messages,
      tools: [TOOL_DEFINITION]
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