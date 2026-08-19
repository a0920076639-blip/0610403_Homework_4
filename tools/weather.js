export const weatherTool = defineTool({
  name: "get_weather",
  description: "取得指定城市天氣資訊",
  fn: getWeather,
  parameters: z.object({
    city: z.string(),
  }),
});