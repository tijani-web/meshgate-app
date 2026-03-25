'use client';

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import {
  ChartContainer,
  ChartTooltipContent,
  ChartTooltip,
} from '@/components/ui/chart';
import type { TrafficDataPoint } from '@/lib/types';

// Mock data — 24 hours of traffic
const generateMockTraffic = (): TrafficDataPoint[] => {
  const hours = Array.from({ length: 24 }, (_, i) => {
    const h = i.toString().padStart(2, '0');
    const base = 200 + Math.sin(i / 3) * 120 + Math.random() * 80;
    return {
      time: `${h}:00`,
      requests: Math.round(base),
      errors: Math.round(base * (0.01 + Math.random() * 0.03)),
      latency: Math.round(40 + Math.random() * 80),
    };
  });
  return hours;
};

const MOCK_DATA = generateMockTraffic();

const chartConfig = {
  requests: {
    label: 'Requests',
    color: '#00d4ff',
  },
  errors: {
    label: 'Errors',
    color: '#ef4444',
  },
};

interface ApiTrafficChartProps {
  data?: TrafficDataPoint[];
}

export function ApiTrafficChart({ data = MOCK_DATA }: ApiTrafficChartProps) {
  return (
    <ChartContainer config={chartConfig} className="w-full h-full min-h-[260px]">
      <LineChart data={data} margin={{ top: 4, right: 16, left: -10, bottom: 0 }}>
        <CartesianGrid
          strokeDasharray="3 3"
          stroke="#1f1f1f"
          horizontal={true}
          vertical={false}
        />
        <XAxis
          dataKey="time"
          tick={{ fill: '#71717a', fontSize: 11, fontFamily: 'var(--font-geist-mono)' }}
          axisLine={{ stroke: '#1f1f1f' }}
          tickLine={false}
          interval={3}
        />
        <YAxis
          tick={{ fill: '#71717a', fontSize: 11, fontFamily: 'var(--font-geist-mono)' }}
          axisLine={false}
          tickLine={false}
        />
        <ChartTooltip
          content={
            <ChartTooltipContent
              className="bg-[#111111] border-[#1f1f1f] text-white"
              labelClassName="text-[#71717a] text-xs"
            />
          }
          cursor={{ stroke: '#1f1f1f', strokeWidth: 1 }}
        />
        <Legend
          formatter={(value) => (
            <span style={{ color: '#71717a', fontSize: 11 }}>{value}</span>
          )}
        />
        <Line
          type="monotone"
          dataKey="requests"
          stroke="#00d4ff"
          strokeWidth={2}
          dot={false}
          activeDot={{ r: 4, fill: '#00d4ff', strokeWidth: 0 }}
        />
        <Line
          type="monotone"
          dataKey="errors"
          stroke="#ef4444"
          strokeWidth={1.5}
          dot={false}
          activeDot={{ r: 3, fill: '#ef4444', strokeWidth: 0 }}
          strokeDasharray="4 2"
        />
      </LineChart>
    </ChartContainer>
  );
}
