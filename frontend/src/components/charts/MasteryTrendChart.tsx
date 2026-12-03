import {
  Area,
  AreaChart,
  CartesianGrid,
  Legend,
  ReferenceDot,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

import { EmptyState } from '@/components/ui/States';
import { formatPercent } from '@/lib/utils';
import type { MasteryTrendPoint } from '@/types/domain';

import { axisTick, chartColors, tooltipLabelStyle, tooltipStyle } from './chart-theme';

export interface MasteryTrendChartProps {
  data: MasteryTrendPoint[];
  height?: number;
}

/**
 * Mastery and confidence over time.
 *
 * Confidence is drawn as a separate dashed line rather than folded into the
 * mastery value: Documents/06_AI_Guardrails.docx requires the estimate and the
 * evidence behind it to stay distinguishable.
 */
export function MasteryTrendChart({ data, height = 260 }: MasteryTrendChartProps) {
  if (data.length === 0) {
    return <EmptyState title="No mastery history yet" description="Trends appear once submissions have been recorded." />;
  }

  return (
    <div style={{ height }} className="w-full">
      {/* No negative left margin: it pulls the Y-axis ticks outside the
          responsive container and clips "100%" on narrow screens. */}
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
          <defs>
            <linearGradient id="adaptiq-mastery-fill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={chartColors.brand} stopOpacity={0.28} />
              <stop offset="100%" stopColor={chartColors.brand} stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid stroke={chartColors.grid} strokeDasharray="3 3" vertical={false} />
          <XAxis dataKey="label" tick={axisTick} axisLine={false} tickLine={false} />
          <YAxis
            domain={[0, 1]}
            tick={axisTick}
            axisLine={false}
            tickLine={false}
            width={52}
            tickFormatter={(value: number) => `${Math.round(value * 100)}%`}
          />
          <Tooltip
            contentStyle={tooltipStyle}
            labelStyle={tooltipLabelStyle}
            formatter={(value) => formatPercent(Number(value))}
          />
          <Legend
            iconType="plainline"
            iconSize={10}
            wrapperStyle={{ fontSize: 11, paddingTop: 8, color: chartColors.slate }}
          />
          <Area
            type="monotone"
            dataKey="masteryProbability"
            name="Mastery"
            stroke={chartColors.brand}
            strokeWidth={2}
            fill="url(#adaptiq-mastery-fill)"
            dot={false}
            activeDot={{ r: 3, strokeWidth: 0, fill: chartColors.brand }}
          />
          <Area
            type="monotone"
            dataKey="confidence"
            name="Confidence"
            stroke={chartColors.slate}
            strokeWidth={1.5}
            strokeDasharray="4 3"
            fill="transparent"
            dot={false}
            activeDot={{ r: 3, strokeWidth: 0, fill: chartColors.slate }}
          />
          {/* The latest estimate carries the orange accent: it is the point the
              next recommendation is derived from. The series stay blue and
              slate, so the accent never replaces the mastery line. */}
          <ReferenceDot
            x={data[data.length - 1].label}
            y={data[data.length - 1].masteryProbability}
            r={3.5}
            fill={chartColors.accent}
            stroke={chartColors.surface}
            strokeWidth={2}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
