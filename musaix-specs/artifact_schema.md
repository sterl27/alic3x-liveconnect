# Musaix Pro Artifact Schemas

This document defines the strict schemas for artifacts passed between layers.

## Common Metadata
All artifacts share this envelope:

```typescript
interface ArtifactEnvelope<T> {
  id: string;              // UUID
  version: string;         // e.g. "1.0.0"
  type: ArtifactType;      // "analysis", "inference", "semantic"
  created_at: string;      // ISO 8601
  source_id?: string;      // ID of the upstream artifact this was derived from
  payload: T;
  meta: {
    agent_version: string;
    processing_time_ms: number;
  }
}
```

## Layer 1: Audio Analysis Artifact (`audio_analysis_v1`)

Produced by the DSP layer. Contains raw, measured facts.

```typescript
type AudioAnalysisPayload = {
  // Temporal
  duration_sec: number;
  bpm: number;
  bpm_confidence: number; // 0.0 - 1.0

  // Tonal
  key: string;            // e.g., "C Minor"
  key_confidence: number;
  tuning_frequency_hz: number; // e.g., 440.0

  // Spectral
  spectral_centroid_mean: number;
  spectral_rolloff_mean: number;
  
  // Dynamics & Rhythm
  rms_energy: number;     // -dbFS
  onset_density: number;  // onsets per second
  
  // Timbre Fingerprint (Summary)
  mfcc_mean: number[];    // Vector of 13-20 coefficients
  
  // Audio Fingerprint (Hash)
  chromaprint_hash?: string;
}
```

## Layer 3: Inference Artifact (`audio_inference_v1`)

Produced by the Inference Agent. Contains derived musical meaning based on rules.

```typescript
type AudioInferencePayload = {
  // Classification
  primary_genre: string;
  sub_genres: string[];
  
  // Energy Profile
  energy_class: "Low" | "Mid" | "High" | "Explosive";
  tempo_class: "Downtempo" | "Midtempo" | "Uptempo" | "Fast";

  // Mood/Vibe
  mood_tags: string[];    // e.g., "Dark", "Euphoric", "Aggressive"
  
  // Rule Trace (Explainability)
  // Explains WHY a decision was made
  decision_trace: {
    rule_id: string;      // e.g. "RULE_TECHNO_01"
    description: string;  // "BPM 120-135 AND Four-on-the-floor detected"
    confidence: number;
  }[];
}
```

## Layer 4: Semantic Output Artifact (`semantic_report_v1`)

Produced by the Semantic Reasoning layer. Human-readable.

```typescript
type SemanticReportPayload = {
  // Natural Language Summary
  summary: string;     // One paragraph overview
  
  // Structured Details
  long_form_analysis: string;
  
  // Generative Prompts
  stable_audio_prompt: string;
  musiclm_prompt: string;
  
  // Visuals References
  visual_fingerprint_svg_url?: string;
}
```
