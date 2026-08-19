import { input } from "@inquirer/prompts";
import OpenAI from "openai";
import { OPENAI_API_KEY } from "./config.js";

import {
  initMessage,
  addMessage,
  getMessages,
} from "./db/messages.js";

import * as allTools from "./tools/index.js";
import { toOpenAITool } from "./utils/func-tool.js";

const client = new OpenAI({
  apiKey: OPENAI_API_KEY,
});

// 取得所有工具
const toolList = Object.values(allTools);

// 轉成 OpenAI Tool Schema
const tools = toolList.map(toOpenAITool);

// 建立工具名稱對照表
const TOOLS_BY_NAME = Object.fromEntries(
  toolList.map((tool) => [tool.name, tool])
);

// 初始化系統訊息
await initMessage(`
你是一個 AI 助理。

規則：
1. 當使用者詢問時間時，呼叫 get_time。
2. 當使用者詢問天氣時，呼叫 get_weather。
3. 當使用者同時詢問時間與天氣時，呼叫兩個工具。
4. 回答請使用繁體中文。
`);

try {
  while (true) {
    const userQuestion = (
      await input({
        message: "請輸入你的問題：",
      })
    ).trim();

    if (!userQuestion) continue;

    if (userQuestion.toLowerCase() === "exit") {
      console.log("再會~");
      break;
    }

    await addMessage(userQuestion);

    // 第一次請求
    const response = await client.responses.create({
      model: "gpt-5.6-luna",
      input: getMessages(),
      tools,
      tool_choice: "auto",
    });

    // 取得所有工具呼叫
    const functionCalls = response.output.filter(
      (item) => item.type === "function_call"
    );

    // 如果有工具呼叫
    if (functionCalls.length > 0) {
      const outputs = [];

      for (const functionCall of functionCalls) {
        const tool = TOOLS_BY_NAME[functionCall.name];

        if (!tool) {
          throw new Error(
            `找不到工具：${functionCall.name}`
          );
        }

        const args = JSON.parse(
          functionCall.arguments || "{}"
        );

        console.log(
          `\n[呼叫工具] ${functionCall.name}`
        );

        const result = await tool.fn(args);

        outputs.push({
          type: "function_call_output",
          call_id: functionCall.call_id,
          output: JSON.stringify(result),
        });
      }

      // 第二次請求，將工具結果交回模型
      const finalResponse =
        await client.responses.create({
          model: "gpt-5.6-luna",
          input: [
            ...response.output,
            ...outputs,
          ],
        });

      console.log("\n" + finalResponse.output_text);

      await addMessage(
        finalResponse.output_text,
        "assistant"
      );
    } else {
      // 沒有工具呼叫
      console.log("\n" + response.output_text);

      await addMessage(
        response.output_text,
        "assistant"
      );
    }
  }
} catch (err) {
  if (err.name === "ExitPromptError") {
    console.log("\n再會~");
  } else {
    console.error(err);
  }
}
``