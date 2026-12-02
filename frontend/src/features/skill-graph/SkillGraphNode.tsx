import { Handle, Position } from '@xyflow/react';
import type { NodeProps } from '@xyflow/react';

import { MASTERY_BAND_LABELS } from '@/lib/mastery';
import { cn, formatPercent } from '@/lib/utils';
import type { MasteryBand } from '@/types/domain';

export interface SkillNodeData extends Record<string, unknown> {
  slug: string;
  name: string;
  category: string;
  band: MasteryBand;
  mastery: number;
  /** True when an active search does not match this node. */
  dimmed: boolean;
  /** True when an active search matches this node. */
  matched: boolean;
}

const BAND_DOT_CLASSES: Record<MasteryBand, string> = {
  mastered: 'bg-brand',
  developing: 'bg-brand/55',
  weak: 'bg-danger',
  not_started: 'bg-line-strong',
};

/**
 * Compact skill node.
 *
 * The whole graph is fitted into the viewport, so every pixel of a card counts:
 * the category is one small line, the name may wrap to two lines, and the
 * mastery band is a dot plus its written label rather than a bordered chip.
 * State is never colour-only — the band is always spelled out.
 */
export function SkillGraphNode({ data, selected }: NodeProps) {
  const node = data as SkillNodeData;
  const isUntracked = node.band === 'not_started';

  return (
    <div
      className={cn(
        'w-[156px] rounded-md border bg-surface px-2.5 py-2 shadow-subtle transition-[color,opacity,border-color,box-shadow] duration-150',
        selected
          ? 'border-brand shadow-overlay ring-2 ring-brand/50'
          : node.matched
            ? 'border-brand-line ring-1 ring-brand/30'
            : 'border-line hover:border-line-strong',
        isUntracked && 'bg-surface-sunken',
        node.dimmed && 'opacity-30',
      )}
    >
      <Handle type="target" position={Position.Left} className="!size-1.5 !border-0 !bg-line-strong" />
      <p className="truncate text-[10px] uppercase leading-[0.85rem] tracking-[0.08em] text-muted">{node.category}</p>
      <p className="mt-0.5 line-clamp-2 text-[13px] font-medium leading-[1.1rem] text-ice" title={node.name}>
        {node.name}
      </p>

      <div className="mt-1.5 flex items-center justify-between gap-1.5">
        <span className="inline-flex min-w-0 items-center gap-1 text-[10px] text-muted">
          <span aria-hidden="true" className={cn('size-1.5 shrink-0 rounded-full', BAND_DOT_CLASSES[node.band])} />
          <span className="truncate">{MASTERY_BAND_LABELS[node.band]}</span>
        </span>
        <span className="shrink-0 font-mono text-[10px] text-muted">{isUntracked ? '—' : formatPercent(node.mastery)}</span>
      </div>

      <Handle type="source" position={Position.Right} className="!size-1.5 !border-0 !bg-line-strong" />
    </div>
  );
}
