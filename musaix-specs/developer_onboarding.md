# Musaix Pro Developer Onboarding

Welcome to **Musaix Pro**, the agent-first music intelligence system.

## Mission
To analyze audio with deterministic signal processing, derive explainable musical meaning, and produce semantic insight without black-box guesswork.

## Core Philosophy
1. **Measure first.** (DSP Layer)
2. **Interpret second.** (Inference Layer)
3. **Explain last.** (Semantic Layer)

**Crucial Rule:** No layer is allowed to overstep its role. Upstream data is never mutated.

## System Architecture

Musaix Pro operates as a strict multi-layer pipeline where artifacts flow forward only.

### Pipeline Overview
1.  **Audio Input** → Raw Audio.
2.  **Layer 1: DSP Feature Extraction** → Extracts `audio_analysis_v1` (BPM, Key, Timbre). Deterministic.
3.  **Layer 2: Validation** → checks ranges and confidence.
4.  **Layer 3: Inference Agent** → Derives `audio_inference_v1` (Genre, Mood, Energy) based on rules.
5.  **Layer 4: Semantic Reasoning** → Translates data into natural language and prompts.

See `architecture.svg` for a visual diagram.

## Development Standards

### Code Quality
- **Determinism**: DSP functions must return identical results for identical inputs.
- **Explainability**: Inference rules must be logged. "Why did we classify this as Tech House?" must have a traceable answer (e.g., "BPM > 124 AND Kick_Transient_Steepness > X").
- **Types**: Strict typing is required for all Artifact schemas.

### Artifacts over Prose
All internal communication between agents/layers happens via versioned JSON artifacts.

### Repository Structure
(Proposed)

```text
/src
  /dsp        # Layer 1: Feature Extraction Logic (Python/C++)
  /inference  # Layer 3: Rule Engines & Classifiers
  /semantic   # Layer 4: LLM Prompts & Generators
  /schemas    # Shared Artifact Definitions (Zod/Pydantic)
  /core       # Shared utilities
```

## Getting Started

1. **Prerequisites**:
   - Python 3.10+ (for DSP/Inference)
   - Node.js 18+ (for API/Dashboard)
   - FFmpeg (for audio processing)

2. **Setup**:
   *(Instructions to be added once repository is scaffolded)*

3. **Running the Pipeline**:
   *(Instructions to be added)*

## Governance
- **Internal / Controlled Use Only.**
- **Correctness over Scale.** Do not optimize for speed if it sacrifices accuracy or transparency.
