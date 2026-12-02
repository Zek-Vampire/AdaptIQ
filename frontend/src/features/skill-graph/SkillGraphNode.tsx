import { Handle, Position } from '@xyflow/react';
import type { NodeProps } from '@xyflow/react';

import { MASTERY_BAND_LABELS } from '@/lib/mastery';
import { cn, formatPercent } from '@/lib/utils';
import type { MasteryBand } from '@/types/domain';

/**
 * How a node relates to the current selection.
 *
 * `selected` — the node the learner picked; `related` — one hop away through a
 * prerequisite edge (its prerequisites or the concepts it unlocks); `faded` —
 * connected to neither; `normal` — no selection, so every node keeps its
 * ordinary emphasis.
 */
export type SkillNodeEmphasis = 'selected' | 'related' | 'faded' | 'normal';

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
  /** Relation to the selected node, so the graph reads as a hierarchy. */
  emphasis: SkillNodeEmphasis;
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
 * the category is one small, deliberately de-emphasised line, the name may wrap
 * to two lines and carries the weight, and the mastery band is a dot plus its
 * written label rather than a bordered chip. State is never colour-only — the
 * band is always spelled out.
 */
export function SkillGraphNode({ data }: NodeProps) {
  const node = data as SkillNodeData;
  const isUntracked = node.band === 'not_started';

  // One class per concern, chosen explicitly: overlapping `bg-*`/`opacity-*`
  // utilities would otherwise be resolved by stylesheet order rather than by
  // this precedence.
  const surfaceClass =
    node.emphasis === 'selected' ? 'bg-surface-raised' : isUntracked ? 'bg-surface-sunken' : 'bg-surface';

  const borderClass =
    node.emphasis === 'selected'
      ? 'border-brand shadow-overlay ring-2 ring-brand/60'
      : node.emphasis === 'related'
        ? 'border-brand-line ring-1 ring-brand/25'
        : node.matched
          ? 'border-brand-line ring-1 ring-brand/30'
          : 'border-line hover:border-line-strong';

  // Selection dominates search: a selected or connected node keeps full
  // opacity even when the current search does not match it, while an unrelated
  // node recedes but never disappears.
  const opacityClass =
    node.emphasis === 'faded'
      ? 'opacity-40'
      : node.emphasis === 'normal' && node.dimmed
        ? 'opacity-30'
        : '';

  return (
    <div
      className={cn(
        'w-[156px] rounded-md border px-2.5 py-2 shadow-subtle transition-[color,opacity,border-color,box-shadow] duration-150',
        surfaceClass,
        borderClass,
        opacityClass,
      )}
    >
      <Handle type="target" position={Position.Left} className="!size-1.5 !border-0 !bg-line-strong" />
      <p className="truncate text-2xs uppercase leading-tight tracking-[0.08em] text-muted-dim">{node.category}</p>
      <p className="mt-0.5 line-clamp-2 text-sm font-semibold leading-tight text-ice" title={node.name}>
        {node.name}
      </p>

      <div className="mt-1.5 flex items-center justify-between gap-1.5">
        <span className="inline-flex min-w-0 items-center gap-1 text-2xs text-muted">
          <span aria-hidden="true" className={cn('size-1.5 shrink-0 rounded-full', BAND_DOT_CLASSES[node.band])} />
          <span className="truncate">{MASTERY_BAND_LABELS[node.band]}</span>
        </span>
        <span className="shrink-0 font-mono text-2xs text-muted">{isUntracked ? '—' : formatPercent(node.mastery)}</span>
      </div>

      <Handle type="source" position={Position.Right} className="!size-1.5 !border-0 !bg-line-strong" />
    </div>
  );
}
