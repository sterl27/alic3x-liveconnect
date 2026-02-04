'use client';

import { useEffect, useRef, useState } from 'react';
import WaveSurfer from 'wavesurfer.js';

interface WaveformViewerProps {
  audioUrl?: string; // URL to the audio file
  height?: number;
  waveColor?: string;
  progressColor?: string;
  onReady?: () => void;
}

const WaveformViewer = ({
  audioUrl,
  height = 128,
  waveColor = '#3b82f6', // bright blue
  progressColor = '#22d3ee', // cyan
  onReady,
}: WaveformViewerProps) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const wavesurferRef = useRef<WaveSurfer | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);

  useEffect(() => {
    if (!containerRef.current || !audioUrl) return;

    // Initialize WaveSurfer
    const wavesurfer = WaveSurfer.create({
      container: containerRef.current,
      waveColor: waveColor,
      progressColor: progressColor,
      height: height,
      barWidth: 2,
      barGap: 3,
      barRadius: 3,
      cursorWidth: 1,
      cursorColor: '#ffffff',
      normalize: true,
      minPxPerSec: 50,
    });

    wavesurfer.load(audioUrl);

    wavesurfer.on('ready', () => {
      if (onReady) onReady();
    });

    wavesurfer.on('finish', () => {
      setIsPlaying(false);
    });

    wavesurferRef.current = wavesurfer;

    return () => {
      if (wavesurfer) wavesurfer.destroy();
    };
  }, [audioUrl, height, waveColor, progressColor, onReady]);

  const togglePlay = () => {
    if (wavesurferRef.current) {
      if (wavesurferRef.current.isPlaying()) {
        wavesurferRef.current.pause();
        setIsPlaying(false);
      } else {
        wavesurferRef.current.play();
        setIsPlaying(true);
      }
    }
  };

  return (
    <div className="w-full bg-slate-900/50 rounded-lg p-4 border border-slate-800 backdrop-blur-sm relative group">
      <div className="absolute top-2 right-2 text-xs text-slate-500 font-mono z-10 pointer-events-none">
        DSP.WAVEFORM_V1
      </div>
      
      {/* Waveform Container */}
      <div ref={containerRef} className="w-full" />

      {/* Controls Overlay (appears on hover) */}
      <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
        <button
          onClick={togglePlay}
          className="bg-cyan-500/20 hover:bg-cyan-500/40 text-cyan-400 border border-cyan-500/50 rounded-full p-3 backdrop-blur-md pointer-events-auto transition-all transform hover:scale-105"
        >
          {isPlaying ? (
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="6" y="4" width="4" height="16"></rect><rect x="14" y="4" width="4" height="16"></rect></svg>
          ) : (
             <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="5 3 19 12 5 21 5 3"></polygon></svg>
          )}
        </button>
      </div>
    </div>
  );
};

export default WaveformViewer;
