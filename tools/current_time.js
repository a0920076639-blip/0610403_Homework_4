import { z } from "zod";
import { defineTool } from "../utils/func-tool.js";

async function getTime() {
  return {
    currentTime: new Date().toLocaleString("zh-TW"),
  };
}

export const currentTimeTool = defineTool({
  name: "get_time",
  description: "取得目前時間",
  fn: getTime,
  parameters: z.object({}),
});