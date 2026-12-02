import { BaseEdge, getSmoothStepPath } from '@xyflow/react';
import type { EdgeProps } from '@xyflow/react';

import { graphColors } from './graph-theme';

export interface PrerequisiteEdgeData extends Record<string, unknown> {
  relationshipType?: 'requires' | 'recommended_before';
  /** `related` marks an edge touching the selected node. */
  emphasis?: 'related' | 'faded' | 'normal';
}

/**
 * Prerequisite edge.
 *
 * Registered as the `prerequisite` edge type. Solid = a hard requirement,
 * dashed = "recommended before". Edge styling is defined here rather than
 * inline in the page so new relationship types have one place to live.
 */
export function PrerequisiteEdge({
  id,
  sourceX,
  sourceY,
  targetX,
  targetY,
  sourcePosition,
  targetPosition,
  markerEnd,
  style,
  data,
  selected,
}: EdgeProps) {
  const [edgePath] = getSmoothStepPath({
    sourceX,
    sourceY,
    sourcePosition,
    targetX,
    targetY,
    targetPosition,
    borderRadius: 14,
  });

  const relationship = (data as PrerequisiteEdgeData | undefined)?.relationshipType ?? 'requires';
  const related = (data as PrerequisiteEdgeData | undefined)?.emphasis === 'related';

  return (
    <BaseEdge
      id={id}
      path={edgePath}
      markerEnd={markerEnd}
      style={{
        ...style,
        stroke: selected || related ? graphColors.edgeSelected : graphColors.edge,
        strokeWidth: selected || related ? 2.5 : 1.5,
        strokeDasharray: relationship === 'recommended_before' ? '5 4' : undefined,
      }}
    />
  );
}
