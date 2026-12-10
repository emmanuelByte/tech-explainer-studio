# Tech Explainer Studio — Blender AI Production

Blender is the selected professional animation and rendering engine. AI agents operate Blender through a local community Blender MCP integration and Blender's native Python API (`bpy`) and CLI. No custom animation engine, timeline editor, or competing-engine benchmark is planned.

## Production workflow

1. AI develops the technical explanation, storyboard and shot plan.
2. AI creates editable Blender scenes, materials, lighting, cameras, typography and animations through MCP and Python.
3. AI inspects viewport previews and rendered frames, corrects visual issues and verifies timing.
4. Blender renders draft and final animations; narration, captions and audio are assembled using Blender's video editing facilities or FFmpeg where necessary.
5. Human reviews the result before publication.

## Integration

Use Blender MCP (https://github.com/ahujasid/blender-mcp) for interactive scene control, with native Python scripts for reproducible automation and the Blender CLI for unattended rendering. Validate the selected MCP implementation and keep its connection local. Avoid installing or enabling unrelated external services.

## Principles

- Professional visual quality, not generic diagram slides.
- Editable `.blend` files and versioned production scripts.
- Reusable scene assets, animation techniques and visual standards.
- Preserve the prior implementation on `main`.
