import { zodResponsesFunction } from "openai/helpers/zod";
2
 
3
export function defineTool({ name, description, fn, parameters }) {
4
return { name, description, fn, parameters };
5
}
6
 
7
export function toOpenAITool(tool) {
8
return zodResponsesFunction({
9
name: tool.name,
10
description: tool.description,
11
parameters: tool.parameters,
12
});
13
}