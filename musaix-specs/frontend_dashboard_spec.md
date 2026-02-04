# Musaix Pro - Frontend Dashboard Spec

## Overview
The dashboard is the visual interface for producers and engineers to interact with the Musaix Pro intelligence system. It does NOT process audio; it visualizes the artifacts emitted by the backend agents.

## Design Aesthetic
- **Theme**: "Dark Science" / "Future Lab".
- **Colors**: Deep slate backgrounds, electric blue/cyan accents for data, distinct semantic colors (Green=Safe, Amber=Warning, Red=Error/Clip).
- **Typography**: Inter or JetBrains Mono (for data).
- **Vibe**: Precision, clarity, professional tool.

## Core Views

### 1. Upload & Queue ('Ingest')
- **Function**: Drag-and-drop audio files for processing.
- **UI Elements**:
  - Drop zone with waveform preview.
  - Batch list with status indicators (Queued → DSP → Inference → Semantic → Done).
  - "Process" button with options (Fast vs. Deep analysis).

### 2. Analysis Detail View ('The Inspector')
This is the main view for a single track. It is divided into horizontal "swimlanes" corresponding to the Architecture Layers.

#### Header
- Title, Artist, Duration.
- Global Confidence Score (0-100%).

#### Lane 1: DSP Facts (The "Truth")
- **Visuals**:
  - Dynamic Waveform (Scrollable).
  - Spectrogram thumb.
  - Key & BPM Display (Large, crisp numbers).
  - Timbre Radar Chart (Sharp vectors).

#### Lane 2: Inference & Classification (The "Interpretation")
- **Genre Tags**: Chips with confidence opacity.
- **Energy Meter**: Bar gauge showing Energy Class.
- **Rule Inspector**: A collapsible panel that shows *why* a genre was picked.
  - *Example*: "Why Tech House?" -> Hover reveals: "BPM 124, 4/4 Kick Pattern, Minimal melody."

#### Lane 3: Semantic & Creative (The "Output")
- **Gen-AI Prompts**: Copy-pasteable text blocks for generative models.
  - "Copy Prompt" button.
- **Natural Language Summary**: A readable paragraph describing the track.

### 3. Sonic Fingerprint Gallery
- Grid view of analyzed tracks represented ONLY by their visual fingerprints (abstract radar/timbre shapes).
- fast visual comparison of a library.

## Interactions
- **Hover-to-Explain**: Hovering over any inferred metric (like "Mood: Ethereal") should show the confidence score and the contributing rules.
- **Compare Mode**: Select two tracks to see their radar charts overlaid for comparison.

## Tech Stack (Recommended)
- **Framework**: Next.js / React
- **State**: TanStack Query (fetching artifacts)
- **Visuals**: D3.js or Recharts for graphs; Wavesurfer.js for audio.
- **Styling**: Tailwind CSS + Shadcn UI (customized).
