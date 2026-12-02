import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';

import { EmptyState } from '@/components/ui/States';
import type { LearningTimePoint } from '@/types/domain';

import { axisTick, chartColors, cursorHighlight, tooltipLabelStyle, tooltipStyle } from './chart-theme';

export interface LearningTimeChartProps {
  data: LearningTimePoint[];
  height?: number;
}

/** Recorded study minutes per week. */
export function LearningTimeChart({ data, height = 220 }: LearningTimeChartProps) {
  if (data.length === 0) {
    return <EmptyState title="No study time recorded" description="Time is recorded from practice activity." />;
  }

  return (
    <div style={{ height }} className="w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
          <CartesianGrid stroke={chartColors.grid} strokeDasharray="3 3" vertical={false} />
          <XAxis dataKey="label" tick={axisTick} axisLine={false} tickLine={false} />
          <YAxis tick={axisTick} axisLine={false} tickLine={false} width={44} allowDecimals={false} />
          <Tooltip
            contentStyle={tooltipStyle}
            labelStyle={tooltipLabelStyle}
            cursor={cursorHighlight}
            formatter={(value) => [`${Number(value)} min`, 'Study time']}
          />
          <Bar dataKey="minutes" fill={chartColors.brand} radius={[3, 3, 0, 0]} maxBarSize={26} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
