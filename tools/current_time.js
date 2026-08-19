import { z } from "zod";
import { defineTool } from "../utils/func-tool.js";

function getTime() {
  return new Date().toLocaleString("zh-TW", {
    timeZone: "Asia/Taipei",
  });
}

export const currentTimeTool = defineTool({
  name: "get_time",
  description: "取得目前台灣時間",
  fn: getTime,
  parameters: z.object({}),
});