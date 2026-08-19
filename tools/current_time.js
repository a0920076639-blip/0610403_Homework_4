export const timeTool = defineTool({
name: "get_time",
description: "取得目前台灣時間",
fn: getTime,
parameters: z.object({}),
});