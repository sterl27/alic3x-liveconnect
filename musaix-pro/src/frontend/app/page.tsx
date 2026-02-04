'use client';

import { useState } from 'react';
import WaveformViewer from '@/components/visualizations/WaveformViewer';
import AnalysisRadar from '@/components/visualizations/AnalysisRadar';

export default function Dashboard() {
  const [selectedTrack, setSelectedTrack] = useState<string | null>(null);

  return (
    <main className="min-h-screen bg-slate-950 text-slate-200 font-sans selection:bg-cyan-500/30">
      
      {/* Header */}
      <header className="border-b border-slate-800 bg-slate-950/80 backdrop-blur-md sticky top-0 z-50">
        <div className="container mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-cyan-500 rounded-sm flex items-center justify-center font-bold text-slate-950">
              M
            </div>
            <div>
              <h1 className="text-sm font-bold tracking-wider text-slate-100 uppercase">Musaix Pro</h1>
              <p className="text-[10px] text-slate-500 font-mono tracking-widest">INTELLIGENCE ENGINE V1.0</p>
            </div>
          </div>
          <div className="flex items-center gap-4 text-xs font-mono text-slate-400">
             <span className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
                SYSTEM ONLINE
             </span>
             <span>DSP_AGENT: IDLE</span>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-6 py-8 grid grid-cols-12 gap-6">
        
        {/* Sidebar / Upload Queue */}
        <aside className="col-span-3 space-y-6">
           {/* Ingest Zone */}
           <div className="p-6 border border-dashed border-slate-700 rounded-lg bg-slate-900/30 hover:bg-slate-900/50 hover:border-cyan-500/50 transition-all cursor-pointer group text-center">
              <div className="w-10 h-10 mx-auto mb-3 text-slate-600 group-hover:text-cyan-400">
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5" />
                </svg>
              </div>
              <h3 className="text-sm font-medium text-slate-300">Ingest Audio</h3>
              <p className="text-xs text-slate-500 mt-1">Drag .WAV or .MP3 here for analysis</p>
           </div>

           {/* Queue List */}
           <div className="border border-slate-800 rounded-lg bg-slate-900/20 overflow-hidden">
              <div className="px-4 py-3 border-b border-slate-800 bg-slate-900/50 flex justify-between items-center">
                 <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Analysis Queue</span>
                 <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-800 text-slate-500">0 ITEMS</span>
              </div>
              <div className="p-4 text-center text-xs text-slate-600 italic h-32 flex items-center justify-center">
                 Queue is empty
              </div>
           </div>
        </aside>

        {/* Main Inspector Swimlanes */}
        <div className="col-span-9 space-y-8">
            
            {/* DSP FACTS LANE */}
            <section>
              <div className="flex items-center gap-3 mb-4">
                 <div className="h-px bg-slate-800 flex-1"></div>
                 <span className="text-xs font-bold text-cyan-500 px-2 py-1 bg-cyan-950/30 border border-cyan-900 rounded font-mono">
                    LAYER 01 // DSP SIGNAL
                 </span>
                 <div className="h-px bg-slate-800 flex-1"></div>
              </div>

              <div className="grid grid-cols-3 gap-4">
                 <div className="col-span-2">
                    <WaveformViewer />
                 </div>
                 <div className="col-span-1">
                    <AnalysisRadar />
                 </div>
              </div>

               {/* Metrics Row */}
               <div className="mt-4 grid grid-cols-4 gap-4">
                  {[
                    { label: 'BPM', value: '---' },
                    { label: 'KEY', value: '---' },
                    { label: 'DURATION', value: '00:00' },
                    { label: 'RMS LEVEL', value: '-Inf dB' },
                  ].map((metric) => (
                    <div key={metric.label} className="bg-slate-900/40 border border-slate-800 p-3 rounded flex flex-col items-center justify-center">
                       <span className="text-[10px] text-slate-500 font-mono mb-1">{metric.label}</span>
                       <span className="text-xl font-bold text-slate-200 font-numeric">{metric.value}</span>
                    </div>
                  ))}
               </div>
            </section>

             {/* INFERENCE LANE */}
            <section className="opacity-50 grayscale hover:opacity-100 hover:grayscale-0 transition-all duration-500">
               <div className="flex items-center gap-3 mb-4">
                 <div className="h-px bg-slate-800 flex-1"></div>
                 <span className="text-xs font-bold text-purple-400 px-2 py-1 bg-purple-950/30 border border-purple-900 rounded font-mono">
                    LAYER 03 // INFERENCE
                 </span>
                 <div className="h-px bg-slate-800 flex-1"></div>
              </div>
              
              <div className="bg-slate-900/20 border border-slate-800 rounded-lg p-6 flex items-center justify-center h-32">
                 <p className="text-sm text-slate-600">Waiting for DSP input...</p>
              </div>
            </section>

        </div>
      </div>
    </main>
  );
}
