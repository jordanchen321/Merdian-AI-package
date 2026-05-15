/** Appends a runtime catalog of tool names + descriptions to the system prompt. */
export function buildMeridianToolsSystemSection(
  tools: Record<string, { description?: string }>
): string {
  const entries = Object.entries(tools)
  if (entries.length === 0) {
    return '\n\n## Tools\n\nNo tools are registered. Answer from conversation only.'
  }

  const catalog = entries
    .map(([name, t]) => `- **${name}**: ${t.description?.trim() || '(no description)'}`)
    .join('\n')

  return `

## Tools

You can call tools when they help answer the user. Definitions live in \`MeridianChatPanel/ACTION/void_tools.ts\` (client/UI) and \`MeridianChatPanel/ACTION/return_tools.ts\` (server/data). Names and descriptions are listed below.

Rules:
- Prefer calling a tool over guessing when the user needs live or computed data.
- After tool results return, explain the outcome clearly in your reply.
- If no tool applies, answer directly.

### Registered tools

${catalog}
`
}
