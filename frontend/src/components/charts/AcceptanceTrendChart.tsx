import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';

import { EmptyState } from '@/components/ui/States';
import { formatPercent } from '@/lib/utils';
import type { PracticeActivityPoint } from '@/types/domain';

import { axisTick, chartColors, tooltipLabelStyle, tooltipStyle } from './chart-theme';

export interface AcceptanceTrendChartProps {
  data: PracticeActivityPoint[];
  height?: number;
}

/**
 * Acceptance (pass) rate per day.
 *
 * Derived from the same practice-activity series as the volume chart, so the two
 * can never disagree. Days with no submissions are omitted rather than plotted
 * as 0%, which would read as a bad day rather than a rest day.
 */
export function AcceptanceTrendChart({ data, height = 220 }: AcceptanceTrendChartProps) {
  const series = data
    .filter((point) => point.submissions > 0)
    .map((point) => ({
      label: point.label,
      acceptance: point.passed / point.submissions,
    }));

  if (series.length === 0) {
    return <EmptyState title="No acceptance data" description="Pass rates appear once submissions exist." />;
  }

  return (
    <div style={{ height }} className="w-full">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={series} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
          <CartesianGrid stroke={chartColors.grid} strokeDasharray="3 3" vertical={false} />
          <XAxis dataKey="label" tick={axisTick} axisLine={false} tickLine={false} interval="preserveStartEnd" />
          <YAxis
            domain={[0, 1]}
            tick={axisTick}
            axisLine={false}
            tickLine={false}
            width={44}
            tickFormatter={(value: number) => `${Math.round(value * 100)}%`}
          />
          <Tooltip
            contentStyle={tooltipStyle}
            labelStyle={tooltipLabelStyle}
            formatter={(value) => [formatPercent(Number(value)), 'Accepted']}
          />
          <Line
            type="monotone"
            dataKey="acceptance"
            stroke={chartColors.brand}
            strokeWidth={2}
            dot={{ r: 2.5, fill: chartColors.brand, strokeWidth: 0 }}
            activeDot={{ r: 4, strokeWidth: 0, fill: chartColors.brand }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
