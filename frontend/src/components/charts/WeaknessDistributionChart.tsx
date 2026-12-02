import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';

import { EmptyState } from '@/components/ui/States';
import { masteryBand } from '@/lib/mastery';
import { formatPercent } from '@/lib/utils';
import type { SkillMastery } from '@/types/domain';

import { axisTick, chartColors, cursorHighlight, tooltipLabelStyle, tooltipStyle } from './chart-theme';

export interface WeaknessDistributionChartProps {
  rows: SkillMastery[];
  height?: number;
}

/**
 * Average mastery per category, with the count of concepts still weak.
 *
 * This is a distribution view of existing estimates, not a new prediction: no
 * weakness score is invented in the frontend.
 */
export function WeaknessDistributionChart({ rows, height = 240 }: WeaknessDistributionChartProps) {
  const tracked = rows.filter((row) => row.evidenceCount > 0);

  if (tracked.length === 0) {
    return <EmptyState title="No weakness data" description="Categories appear once concepts have evidence." />;
  }

  const byCategory = new Map<string, { total: number; count: number; weak: number }>();

  for (const row of tracked) {
    const entry = byCategory.get(row.category) ?? { total: 0, count: 0, weak: 0 };
    entry.total += row.masteryProbability;
    entry.count += 1;
    if (masteryBand(row) === 'weak') entry.weak += 1;
    byCategory.set(row.category, entry);
  }

  const series = [...byCategory.entries()]
    .map(([category, entry]) => ({
      category,
      averageMastery: entry.total / entry.count,
      weakConcepts: entry.weak,
    }))
    .sort((a, b) => a.averageMastery - b.averageMastery);

  return (
    <div style={{ height }} className="w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={series} layout="vertical" margin={{ top: 4, right: 16, bottom: 0, left: 8 }}>
          <CartesianGrid stroke={chartColors.grid} strokeDasharray="3 3" horizontal={false} />
          <XAxis
            type="number"
            domain={[0, 1]}
            tick={axisTick}
            axisLine={false}
            tickLine={false}
            tickFormatter={(value: number) => `${Math.round(value * 100)}%`}
          />
          <YAxis
            type="category"
            dataKey="category"
            tick={{ ...axisTick, fontSize: 10 }}
            axisLine={false}
            tickLine={false}
            width={112}
          />
          <Tooltip
            contentStyle={tooltipStyle}
            labelStyle={tooltipLabelStyle}
            cursor={cursorHighlight}
            formatter={(value, name) => [
              name === 'Average mastery' ? formatPercent(Number(value)) : String(value),
              String(name),
            ]}
          />
          <Bar dataKey="averageMastery" name="Average mastery" fill={chartColors.brand} radius={[0, 3, 3, 0]} maxBarSize={18} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
