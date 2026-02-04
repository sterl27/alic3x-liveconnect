'use client';

import { 
  Radar, 
  RadarChart, 
  PolarGrid, 
  PolarAngleAxis, 
  ResponsiveContainer,
  PolarRadiusAxis
} from 'recharts';

interface AnalysisRadarProps {
  data?: number[]; // MFCC or similar vector
  labels?: string[];
  color?: string;
  fillOpacity?: number;
}

const defaultLabels = [
  'Spectral Flatness',
  'Centroid',
  'Rolloff',
  'RMS Energy',
  'Zero Crossing',
  'Onset Density'
];

// Mock data mapper if we just receive a raw vector
const mapVectorToChartData = (vector: number[], labels: string[]) => {
  return vector.map((val, idx) => ({
    subject: labels[idx] || `Coeff ${idx + 1}`,
    A: val, // We assume normalized 0-1 or 0-100 for display
    fullMark: 100,
  }));
};

const AnalysisRadar = ({
  data = [80, 65, 90, 45, 70, 85], // fallback demo data
  labels = defaultLabels,
  color = '#22d3ee', // Cyan-400
  fillOpacity = 0.4
}: AnalysisRadarProps) => {

  const chartData = mapVectorToChartData(data, labels);

  return (
    <div className="w-full h-64 bg-slate-900/50 rounded-lg p-2 border border-slate-800 relative">
       <div className="absolute top-2 left-2 text-xs text-slate-500 font-mono z-10 pointer-events-none">
        DSP.FINGERPRINT_V1
      </div>
      <ResponsiveContainer width="100%" height="100%">
        <RadarChart cx="50%" cy="50%" outerRadius="70%" data={chartData}>
          <PolarGrid stroke="#334155" />
          <PolarAngleAxis 
            dataKey="subject" 
            tick={{ fill: '#94a3b8', fontSize: 10 }} 
          />
          <PolarRadiusAxis angle={30} domain={[0, 100]} tick={false} axisLine={false} />
          <Radar
            name="Fingerprint"
            dataKey="A"
            stroke={color}
            strokeWidth={2}
            fill={color}
            fillOpacity={fillOpacity}
          />
        </RadarChart>
      </ResponsiveContainer>
    </div>
  );
};

export default AnalysisRadar;
