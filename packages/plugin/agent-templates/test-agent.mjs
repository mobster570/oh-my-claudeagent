/**
 * Test agent template - used only for testing the rendering engine.
 * Will be deleted after T7 tests pass.
 */
export default function template(config) {
  return `---
name: test-agent
description: "Test agent for rendering engine validation"
---
<!-- agent-routing name:test-agent -->

Hello ${config.default_agent || "world"}

This is a test agent template.
`;
}
