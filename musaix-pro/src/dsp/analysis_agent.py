
import json
import sys
import os
import uuid
from datetime import datetime
import numpy as np
import librosa
import soundfile as sf
from dataclasses import dataclass, asdict

# --- Schema Definitions (Mirroring artifact_schema.md) ---

@dataclass
class AudioAnalysisArtifact:
    id: str
    version: str
    type: str
    created_at: str
    source_file: str
    payload: dict
    meta: dict

class DSPAgent:
    VERSION = "1.0.0"

    def __init__(self):
        pass

    def analyze(self, file_path: str) -> AudioAnalysisArtifact:
        """
        Main entry point. Orchestrates the DSP extraction pipeline.
        Guarantees: Determinism (where possible), No Interpretation.
        """
        print(f"Loading audio: {file_path}...")
        
        try:
            # multiple=True allows loading stereo which we might want to check, 
            # but for basic analysis we usually downmix to mono.
            # sr=None preserves native sampling rate.
            y, sr = librosa.load(file_path, sr=None, mono=True)
        except Exception as e:
            raise ValueError(f"Failed to load audio: {e}")

        duration = librosa.get_duration(y=y, sr=sr)
        
        # --- 1. Tempo & Rhythm ---
        # deterministic check: ensure randomness is seeded if algorithms use it 
        # (librosa.beat.beat_track is largely deterministic for same input)
        onset_env = librosa.onset.onset_strength(y=y, sr=sr)
        tempo, _ = librosa.beat.beat_track(onset_envelope=onset_env, sr=sr)
        
        # Float conversion for JSON serialization
        bpm = float(tempo) if np.ndim(tempo) == 0 else float(tempo[0])
        
        # --- 2. Tonal Analysis ---
        # Extract Chroma
        chroma = librosa.feature.chroma_cens(y=y, sr=sr)
        # Simple key estimation (naive max sum strategy for prototype)
        # In a real PRO system, we'd use a more robust profile (e.g. Krumhansl-Schmuckler)
        key_index = np.argmax(np.sum(chroma, axis=1))
        notes = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B']
        estimated_key = notes[key_index]
        
        # --- 3. Spectral Features ---
        cent = librosa.feature.spectral_centroid(y=y, sr=sr)
        rolloff = librosa.feature.spectral_rolloff(y=y, sr=sr)
        
        # --- 4. Timbre (MFCC) ---
        mfcc = librosa.feature.mfcc(y=y, sr=sr, n_mfcc=13)
        mfcc_mean = np.mean(mfcc, axis=1).tolist()

        # --- Construct Payload ---
        payload = {
            "duration_sec": float(duration),
            "bpm": bpm,
            "bpm_confidence": 0.0, # Placeholder for V1
            "key": estimated_key,
            "key_confidence": 0.0, # Placeholder
            "spectral_centroid_mean": float(np.mean(cent)),
            "spectral_rolloff_mean": float(np.mean(rolloff)),
            "rms_energy": float(np.sqrt(np.mean(y**2))),
            "mfcc_mean": mfcc_mean
        }

        # --- Wrap in Artifact ---
        artifact = AudioAnalysisArtifact(
            id=str(uuid.uuid4()),
            version="1.0.0",
            type="analysis",
            created_at=datetime.utcnow().isoformat() + "Z",
            source_file=os.path.basename(file_path),
            payload=payload,
            meta={
                "agent_version": self.VERSION,
                "library_versions": {
                    "librosa": librosa.__version__,
                    "numpy": np.__version__
                }
            }
        )

        return artifact

    def save_artifact(self, artifact: AudioAnalysisArtifact, output_path: str):
        with open(output_path, 'w') as f:
            json.dump(asdict(artifact), f, indent=2)
        print(f"Artifact saved to: {output_path}")

if __name__ == "__main__":
    if len(sys.argv) < 2:
        print("Usage: python analysis_agent.py <audio_file_path> [output_json_path]")
        sys.exit(1)

    input_file = sys.argv[1]
    output_file = sys.argv[2] if len(sys.argv) > 2 else "analysis_artifact.json"

    agent = DSPAgent()
    try:
        result = agent.analyze(input_file)
        agent.save_artifact(result, output_file)
        
        # Print summary to stdout for piping
        print(f"\n[SUCCESS] Analysis Complete.")
        print(f"BPM: {result.payload['bpm']:.2f}")
        print(f"Key: {result.payload['key']}")
        print(f"Duration: {result.payload['duration_sec']:.2f}s")
        
    except Exception as e:
        print(f"[ERROR] Analysis failed: {e}", file=sys.stderr)
        sys.exit(1)
