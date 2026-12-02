import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';

import { EmptyState } from '@/components/ui/States';
import type { PracticeActivityPoint } from '@/types/domain';

import { axisTick, chartColors, cursorHighlight, tooltipLabelStyle, tooltipStyle } from './chart-theme';

export interface PracticeActivityChartProps {
  data: PracticeActivityPoint[];
  height?: number;
}

/** Submissions per day, with passing submissions distinguished by colour. */
export function PracticeActivityChart({ data, height = 220 }: PracticeActivityChartProps) {
  if (data.length === 0) {
    return <EmptyState title="No practice recorded" description="Submit a solution to start building activity history." />;
  }

  return (
    <div style={{ height }} className="w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: 0 }} barGap={2}>
          <CartesianGrid stroke={chartColors.grid} strokeDasharray="3 3" vertical={false} />
          <XAxis dataKey="label" tick={axisTick} axisLine={false} tickLine={false} interval="preserveStartEnd" />
          <YAxis tick={axisTick} axisLine={false} tickLine={false} width={44} allowDecimals={false} />
          <Tooltip contentStyle={tooltipStyle} labelStyle={tooltipLabelStyle} cursor={cursorHighlight} />
          {/* Recharts paints each legend label with its series colour, so the
              "Submissions" label inherited the muted bar fill and became
              illegible on the dark surface. Formatter pins the label to Ice
              White; the swatch still carries the series colour. */}
          <Legend
            iconType="square"
            iconSize={8}
            wrapperStyle={{ fontSize: 11, paddingTop: 6, color: chartColors.slate }}
            formatter={(value: string) => <span style={{ color: chartColors.text }}>{value}</span>}
          />
          <Bar dataKey="submissions" name="Submissions" fill={chartColors.slate} radius={[3, 3, 0, 0]} maxBarSize={22} />
          <Bar dataKey="passed" name="Passed" fill={chartColors.brand} radius={[3, 3, 0, 0]} maxBarSize={22} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
