export type ToolDefinition = {
  name: string;
  usage?: string[];
  description?: string;
};

export type ToolSelectionResult = {
  selectedTools: ToolDefinition[];
  reasoning: string[];
};