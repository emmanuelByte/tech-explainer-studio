# Agent instructions

This is the active production branch: professional-ai-production. The legacy Remotion implementation is archived at archive/legacy-remotion and must not be revived for new work.

- Use Blender as the sole professional animation and editing engine.
- Use local Blender MCP, bpy and CLI for automation.
- Use Kokoro TTS only for narration; do not use Chatterbox.
- Generate narration first, import automatically into Blender's Video Sequence Editor as editable sound strips, and synchronize animation to measured speech timing.
- Perform audio cutting, trimming, sequencing, mixing and final export in Blender.
- Preserve editable .blend files and reproducible production scripts.
- No custom animation engine, custom editor or alternative-engine evaluation.
- Verify actual renders and audio before claiming completion; obtain human review before publication.
