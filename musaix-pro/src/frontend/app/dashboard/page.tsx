'use client';

import { useEffect, useState } from 'react';
import { supabase, subscribeToAgentLogs } from '@/lib/supabase';
// Ensure these components exist or are mocked if strictly following this file plan. 
// For now I will import the visualizations we made earlier as placeholders for the "WaveformPlayer" 
import WaveformViewer from '@/components/visualizations/WaveformViewer';
// Placeholder components for the ones not yet created
const AgentChatTabs = () => <div className="p-4 text-zinc-500">Agent Chat Matrix Placeholder</div>;
const AgentLogPanel = ({ logs }: { logs: any[] }) => (
  <div className="h-full flex flex-col font-mono text-xs overflow-y-auto p-2 space-y-1">
      {logs.map((log) => (
          <div key={log.id} className="flex gap-2 border-b border-zinc-800 pb-1">
              <span className="text-zinc-500">[{new Date(log.created_at).toLocaleTimeString()}]</span>
              <span className="font-bold text-cyan-500">{log.agent}:</span>
              <span className="text-zinc-300">{log.message}</span>
          </div>
      ))}
      {logs.length === 0 && <span className="text-zinc-600 italic">Waiting for telemetry...</span>}
  </div>
);

const Card = ({ children, className }: { children: React.ReactNode; className?: string }) => (
  <div className={`rounded-lg border ${className}`}>{children}</div>
);

export default function MusaixDashboard() {
  const [logs, setLogs] = useState<any[]>([]);

  useEffect(() => {
    // Subscribe to live telemetry from agents and Ableton (via OSC)
    const channel = subscribeToAgentLogs((newLog) => {
      setLogs((prev) => [newLog, ...prev].slice(0, 50)); // Keep last 50
    });

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  return (
    <main className="grid h-screen w-full grid-cols-12 gap-4 p-4 bg-zinc-950 text-zinc-100">
      {/* --- TOP: Audio Intelligence & Visualization --- */}
      <section className="col-span-12 lg:col-span-8">
        <Card className="h-full bg-zinc-900 border-zinc-800 p-4">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-bold tracking-tight">AUDIO INTELLIGENCE</h2>
            <div className="flex gap-4 text-xs font-mono text-zinc-400">
              <span>BPM: --</span>
              <span>KEY: --</span>
              <span>ENERGY: --</span>
            </div>
          </div>
          <div className="h-64">
             <WaveformViewer /> {/* WaveSurfer.js Integration */}
          </div>
        </Card>
      </section>

      {/* --- RIGHT: Live Telemetry & Logs --- */}
      <aside className="col-span-12 lg:col-span-4 flex flex-col gap-4">
        <Card className="flex-1 bg-zinc-900 border-zinc-800 overflow-hidden min-h-[300px]">
          <div className="bg-zinc-800 px-3 py-2 text-xs font-bold text-zinc-400 uppercase tracking-wider">
            Live Telemetry
          </div>
          <AgentLogPanel logs={logs} />
        </Card>
      </aside>

      {/* --- BOTTOM: Multi-Agent Persona Matrix --- */}
      <section className="col-span-12">
        <Card className="bg-zinc-900 border-zinc-800 p-4 min-h-[400px]">
          <AgentChatTabs /> {/* Manages Mani, ColdCase, Devon contexts */}
        </Card>
      </section>
    </main>
  );
}
