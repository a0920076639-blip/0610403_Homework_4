import { z } from "zod";
import { defineTool } from "../utils/func-tool.js";

async function getWeather({ city }) {
  return {
    city,
    weather: "晴天",
  };
}

export const weatherTool = defineTool({
  name: "get_weather",
  description: "查詢天氣",
  fn: getWeather,
  parameters: z.object({
    city: z.string(),
  }),
});