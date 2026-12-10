# Tech Explainer Studio — Active Blender Production

**Canonical branch: professional-ai-production.** The old Remotion studio is archived on archive/legacy-remotion; do not use it for new production.

## Locked stack

- Blender: sole animation, rendering and editing application.
- Blender MCP: local AI scene control (community integration: https://github.com/ahujasid/blender-mcp).
- Python (bpy) and Blender CLI: reproducible automation and unattended rendering.
- Kokoro TTS: sole local narration engine. Do not use Chatterbox.
- Blender Video Sequence Editor: import, cut, trim, split, arrange, mix and synchronize audio; export the final video with narration.
- Codex / Claude Code: production agents.

## Workflow

1. Develop accurate technical narration and shot plan.
2. Generate narration with Kokoro using a consistent approved voice.
3. Automatically import audio into Blender as editable sound strips; measure timing and align animation cues.
4. Create editable Blender scenes, cameras, materials and animation using MCP/bpy.
5. Review and refine motion, narration, audio edits and timing inside Blender.
6. Render and export from Blender; human review before publication.

No custom animation engine, timeline editor, competing-engine benchmark, or manual audio transfer. Keep the voice generator a lightweight supporting component. Setup and integration must be verified before claiming readiness.
