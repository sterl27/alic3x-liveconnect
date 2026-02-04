from fastapi import FastAPI, UploadFile, File
import librosa
import numpy as np
import io
import soundfile as sf # librosa might need this backend

app = FastAPI()

@app.post("/analyze")
async def analyze_audio(file: UploadFile = File(...)):
    # 1. Load the audio bytes
    # librosa.load expects a path or file-like object. 
    # UploadFile.file is a SpooledTemporaryFile.
    
    print(f"Analyzing file: {file.filename}")
    
    # Read into memory for processing
    audio_bytes = await file.read()
    audio_buffer = io.BytesIO(audio_bytes)
    
    try:
        y, sr = librosa.load(audio_buffer, sr=None)
    except Exception as e:
        return {"error": f"Failed to decode audio: {str(e)}"}

    # 2. Extract Intelligence Metrics
    tempo, beat_frames = librosa.beat.beat_track(y=y, sr=sr)
    
    # 3. Key Detection (Chroma Feature)
    chroma = librosa.feature.chroma_cqt(y=y, sr=sr)
    key_index = np.argmax(np.mean(chroma, axis=1))
    keys = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B']
    
    # 4. Energy
    rms = librosa.feature.rms(y=y)
    energy = float(np.mean(rms))
    
    duration = float(librosa.get_duration(y=y, sr=sr))
    
    result = {
        "bpm": round(float(tempo) if np.ndim(tempo)==0 else float(tempo[0]), 2),
        "key": keys[key_index],
        "energy":  round(energy, 4),
        "duration": round(duration, 2)
    }
    
    print(f"Analysis complete: {result}")
    return result

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
