# Musaix Pro System Modules

## Module 0: AI Operating System Core
The platform is intentionaly bifurcated to isolate heavy audio processing from lightweight marketing content.
- **Marketing Layer (/)**: Optimized for SEO, clarity, and rapid onboarding.
- **Application Workspace (/app)**: Stateful environment hosting core audio/MIDI tools.
- **Shared Audio Core**: "Single Source of Truth" model utilizing one AudioContext/AudioBuffer.

## Module 1: Audio Intelligence (The "Eyes")
Provides vision for the AI, allowing it to "hear" and understand technical properties.
- **Librosa Analysis**: Python FastAPI backend extracts BPM, key, energy, beat-grid.
- **WaveSurfer Visualization**: Renders high-frame-rate waveforms with active beat-grid overlays.
- **AI Mastering Assistant**: Provides safe, actionable engineering notes based on spectral analysis.

## Module 2: Multi-Agent Persona Matrix (The "Brains")
Collaborative environment where specialized AI personas act as independent assistants.
- **Persona Isolation**: Agents (Mani, ColdCase, Devon) with independent memory (pgvector).
- **Prompt Versioning**: Built-in diff viewer for deterministic prompt changes.
- **Parallel Execution**: Multiple agents processing data simultaneously.

## Module 3: Input & Collaboration
Bridging the gap between human intent and AI execution.
- **Voice → AI Pipeline**: Captures mic input for transcription and routing.
- **Multi-User Sessions**: Live collaboration with presence indicators.
- **Creative Artifacts**: Read-only, replayable history of the creative process.

## Module 4: DAW Integration (The "Hands")
Connects digital OS to physical studio.
- **Ableton Live OSC Bridge**: Max for Live + Python proxy streams events to agent logs.
- **Bidirectional Control**: Support for Ableton Push 3.
- **Programmatic MIDI**: Exports AI-generated patterns as standard data.

## Module 5: Generative Engine
Powered by Eleven Music API.
- **Composition Plans**: JSON-based plans for granular control.
- **Music Inpainting**: Replace/regenerate specific sections.
- **Multilingual Vocals**: High-quality vocal generation.
