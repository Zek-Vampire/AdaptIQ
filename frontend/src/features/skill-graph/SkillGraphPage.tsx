import {
  Background,
  Controls,
  MarkerType,
  MiniMap,
  Panel,
  ReactFlow,
  ReactFlowProvider,
  useReactFlow,
} from '@xyflow/react';
import type { Edge, Node } from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { Crosshair, Maximize2, Search, X } from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { ReactNode, RefObject } from 'react';
import { Link } from 'react-router-dom';

import { DemoDataNotice } from '@/components/common/Feedback';
import { Badge } from '@/components/ui/Badge';
import { buttonStyles, IconButton } from '@/components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { ErrorState, LoadingPanel } from '@/components/ui/States';
import { Input } from '@/components/ui/Input';
import { MasteryBadge } from '@/components/ui/MasteryBadge';
import { PageHeader } from '@/components/ui/PageHeader';
import { Select } from '@/components/ui/Select';
import { useDocumentTitle } from '@/hooks/use-document-title';
import { confidenceLabel, masteryBand, MASTERY_BAND_LABELS } from '@/lib/mastery';
import { cn, formatPercent } from '@/lib/utils';
import { toApiError } from '@/services';
import type { MasteryBand, SkillGraph, SkillMastery } from '@/types/domain';
import { DIFFICULTY_LABELS } from '@/types/domain';

import { useMastery, useSkillGraph, useSkills } from '../skills/useSkills';

import { graphColors } from './graph-theme';
import { PrerequisiteEdge } from './PrerequisiteEdge';
import { SkillGraphNode } from './SkillGraphNode';
import type { SkillNodeData, SkillNodeEmphasis } from './SkillGraphNode';

// Node and edge type registries. New relationship types are added here.
const nodeTypes = { skill: SkillGraphNode };
const edgeTypes = { prerequisite: PrerequisiteEdge };

/*
 * Layout metrics.
 *
 * These are as tight as the compact node card allows: the graph is laid out
 * eight prerequisite levels deep, so every horizontal pixel saved across seven
 * column gaps raises the zoom the complete graph is fitted at, which is the
 * single biggest factor in label legibility at full-graph fit.
 */
const NODE_WIDTH = 156;
const COLUMN_GAP = 44;
const ROW_GAP = 22;
const NODE_HEIGHT = 78;

/*
 * Viewport tuning.
 *
 * The graph is eight prerequisite levels deep, so the layered layout is far
 * wider than the canvas. Any hard zoom floor in the *fit* options clips the
 * right-hand levels, which is why the previous `minZoom: 0.75` opened the page
 * with a cut-off, off-centre graph. The fit therefore has to be allowed to go
 * as low as the interactive minimum. `FIT_MAX_ZOOM` keeps a small filtered
 * graph from being blown up past 1:1.
 *
 * React Flow 13 reads a numeric padding as *pixels* (a fraction such as 0.08
 * is floored to 0), so the breathing room is expressed as a percentage of the
 * measured canvas.
 */
const FIT_PADDING = '8%';
const FIT_MIN_ZOOM = 0.08;
const FIT_MAX_ZOOM = 1;
const MIN_ZOOM = 0.08;
const MAX_ZOOM = 1.6;

type FlowNode = Node<SkillNodeData>;
type MasteryRow = Pick<SkillMastery, 'skillId' | 'masteryProbability' | 'evidenceCount' | 'confidence'>;

/**
 * Layered layout: a skill sits one column to the right of its deepest
 * prerequisite. The prerequisite graph is acyclic (validated by the backend), so
 * depth is well defined.
 */
function computeDepth(graph: SkillGraph): Map<string, number> {
  const prerequisites = new Map<string, string[]>();
  for (const node of graph.nodes) prerequisites.set(node.id, []);
  for (const edge of graph.edges) prerequisites.get(edge.target)?.push(edge.source);

  const depth = new Map<string, number>();
  const visit = (id: string, stack: Set<string>): number => {
    const cached = depth.get(id);
    if (cached !== undefined) return cached;
    if (stack.has(id)) return 0; // defensive: a cycle would be a backend bug
    stack.add(id);
    const parents = prerequisites.get(id) ?? [];
    const value = parents.length === 0 ? 0 : Math.max(...parents.map((parent) => visit(parent, stack) + 1));
    stack.delete(id);
    depth.set(id, value);
    return value;
  };

  for (const node of graph.nodes) visit(node.id, new Set());
  return depth;
}

function buildNodes(
  graph: SkillGraph,
  masteryBySkill: Map<string, MasteryRow>,
  matchedIds: Set<string> | null,
  selectedId: string | null,
  relatedIds: Set<string> | null,
): FlowNode[] {
  const depth = computeDepth(graph);
  const columns = new Map<number, string[]>();

  for (const node of graph.nodes) {
    const column = depth.get(node.id) ?? 0;
    const bucket = columns.get(column) ?? [];
    bucket.push(node.id);
    columns.set(column, bucket);
  }

  const nodes: FlowNode[] = [];

  for (const [column, ids] of columns) {
    ids.sort((a, b) => a.localeCompare(b));
    const offset = ((ids.length - 1) * (NODE_HEIGHT + ROW_GAP)) / 2;

    ids.forEach((id, index) => {
      const graphNode = graph.nodes.find((candidate) => candidate.id === id);
      if (!graphNode) return;
      const masteryRow = masteryBySkill.get(id);
      const band: MasteryBand = masteryRow ? masteryBand(masteryRow) : 'not_started';

      // Visual hierarchy for the current selection: the selected node leads,
      // its direct prerequisites/dependents stay readable, and everything else
      // recedes without disappearing.
      const emphasis: SkillNodeEmphasis =
        id === selectedId
          ? 'selected'
          : relatedIds?.has(id)
            ? 'related'
            : relatedIds
              ? 'faded'
              : 'normal';

      const relationLabel =
        emphasis === 'related'
          ? ', connected to the selected concept'
          : emphasis === 'faded'
            ? ', not connected to the selected concept'
            : '';

      nodes.push({
        id,
        type: 'skill',
        // The node array is controlled, so React Flow cannot keep its own
        // selection state: mark the selected node explicitly instead.
        selected: id === selectedId,
        // The selected card must not be covered by a neighbour it overlaps.
        zIndex: id === selectedId ? 10 : undefined,
        position: {
          x: column * (NODE_WIDTH + COLUMN_GAP),
          y: index * (NODE_HEIGHT + ROW_GAP) - offset,
        },
        // React Flow puts this on the focusable node wrapper, so a keyboard or
        // screen-reader user hears the concept and its state, not a UUID.
        ariaLabel: `${graphNode.name} — ${MASTERY_BAND_LABELS[band]}${
          masteryRow && masteryRow.evidenceCount > 0 ? `, ${formatPercent(masteryRow.masteryProbability)} mastery` : ''
        }${relationLabel}`,
        data: {
          slug: graphNode.slug,
          name: graphNode.name,
          category: graphNode.category,
          band,
          mastery: masteryRow?.masteryProbability ?? 0,
          dimmed: matchedIds !== null && !matchedIds.has(id),
          matched: matchedIds?.has(id) ?? false,
          emphasis,
        },
      });
    });
  }

  return nodes;
}

function buildEdges(graph: SkillGraph, matchedIds: Set<string> | null, selectedId: string | null): Edge[] {
  return graph.edges.map((edge) => {
    // Edges touching the selected node explain why it is connected; every other
    // edge steps back so the local structure stays legible at full-graph fit.
    const related = selectedId !== null && (edge.source === selectedId || edge.target === selectedId);
    const fadedBySelection = selectedId !== null && !related;
    const dimmedBySearch = matchedIds !== null && !matchedIds.has(edge.source) && !matchedIds.has(edge.target);

    return {
      id: edge.id,
      source: edge.source,
      target: edge.target,
      type: 'prerequisite',
      data: {
        relationshipType: edge.relationshipType,
        emphasis: related ? 'related' : fadedBySelection ? 'faded' : 'normal',
      },
      style: {
        stroke: related ? graphColors.edgeSelected : graphColors.edge,
        strokeWidth: related ? 2.5 : 1.5,
        opacity: fadedBySelection ? 0.15 : dimmedBySearch ? 0.2 : 1,
      },
      markerEnd: {
        type: MarkerType.ArrowClosed,
        color: related ? graphColors.edgeSelected : graphColors.edge,
        width: 14,
        height: 14,
      },
    };
  });
}

interface AutoFitViewProps {
  containerRef: RefObject<HTMLDivElement | null>;
  /** Identity of the rendered graph; a change triggers one new fit. */
  datasetKey: string;
  /** Guards against fitting a store that still holds the previous dataset. */
  nodeCount: number;
}

/**
 * Fits the camera to the complete graph once the container and every node have
 * been measured.
 *
 * React Flow measures nodes asynchronously, and the canvas size depends on the
 * sidebar, header, details panel and breakpoint. Fitting before either is ready
 * produces exactly the clipped camera this component replaces, so the fit is
 * retried across animation frames until both are available.
 *
 * Fitting is deliberately *not* tied to selection, search or hover state: those
 * re-render the node array but never call this component's triggers. It runs on
 * mount, on a dataset change, and on a real canvas resize only.
 */
function AutoFitView({ containerRef, datasetKey, nodeCount }: AutoFitViewProps) {
  const { fitView } = useReactFlow();
  const lastFit = useRef<{ datasetKey: string; width: number; height: number } | null>(null);
  const frame = useRef<number | null>(null);
  const resizeTimer = useRef<number | null>(null);
  const mounted = useRef(true);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      if (frame.current !== null) cancelAnimationFrame(frame.current);
      if (resizeTimer.current !== null) window.clearTimeout(resizeTimer.current);
    };
  }, []);

  /** Returns true once a fit has actually been applied. */
  const fitToGraph = useCallback((): boolean => {
    const element = containerRef.current;
    if (!element) return false;

    const width = element.clientWidth;
    const height = element.clientHeight;
    // Never fit against a hidden, zero-sized or mid-layout canvas.
    if (width < 80 || height < 80) return false;

    // Readiness is taken from the rendered nodes rather than a store flag: the
    // fit must not run while the node cards are still layering out or the
    // category filter has left the previous dataset on screen.
    const rendered = element.querySelectorAll<HTMLElement>('.react-flow__node');
    if (rendered.length === 0 || rendered.length !== nodeCount) return false;
    for (const node of rendered) {
      const rect = node.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return false;
    }

    void fitView({ padding: FIT_PADDING, minZoom: FIT_MIN_ZOOM, maxZoom: FIT_MAX_ZOOM, duration: 0 });
    lastFit.current = { datasetKey, width, height };
    return true;
  }, [containerRef, datasetKey, fitView, nodeCount]);

  const scheduleFit = useCallback(() => {
    if (frame.current !== null) cancelAnimationFrame(frame.current);
    let attempts = 0;

    const step = () => {
      if (!mounted.current) return;
      if (fitToGraph()) {
        frame.current = null;
        return;
      }
      // Fonts and the panel layout settle within a few frames; give up after
      // roughly half a second rather than looping indefinitely.
      if (attempts >= 30) {
        frame.current = null;
        return;
      }
      attempts += 1;
      frame.current = requestAnimationFrame(step);
    };

    frame.current = requestAnimationFrame(step);
  }, [fitToGraph]);

  // Initial load and dataset changes (for example a category filter).
  useEffect(() => {
    if (lastFit.current?.datasetKey === datasetKey) return;
    scheduleFit();
  }, [datasetKey, scheduleFit]);

  // Genuine canvas-size changes: window resize, breakpoint switch, sidebar
  // state. Small height-only changes (mobile browser chrome collapsing while
  // the learner scrolls) are ignored so the camera is not reset mid-use.
  useEffect(() => {
    const element = containerRef.current;
    if (!element || typeof ResizeObserver === 'undefined') return;

    const observer = new ResizeObserver(() => {
      const previous = lastFit.current;
      if (!previous) return; // the mount/dataset effect owns the first fit

      const width = element.clientWidth;
      const height = element.clientHeight;
      if (width < 80 || height < 80) return;

      const widthChanged = Math.abs(width - previous.width) >= 24;
      const heightChanged = Math.abs(height - previous.height) >= 180;
      if (!widthChanged && !heightChanged) return;

      if (resizeTimer.current !== null) window.clearTimeout(resizeTimer.current);
      resizeTimer.current = window.setTimeout(scheduleFit, 160);
    });

    observer.observe(element);
    return () => {
      observer.disconnect();
      if (resizeTimer.current !== null) window.clearTimeout(resizeTimer.current);
    };
  }, [containerRef, scheduleFit]);

  return null;
}

function GraphToolButton({
  label,
  title,
  disabled,
  onClick,
  icon,
}: {
  label: string;
  title: string;
  disabled?: boolean;
  onClick: () => void;
  icon: ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      title={title}
      className={cn(
        'inline-flex min-h-11 items-center gap-1.5 rounded-sm px-2.5 text-2xs font-medium transition-colors duration-150',
        'text-muted hover:bg-surface-raised hover:text-ice disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent disabled:hover:text-muted',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-void',
      )}
    >
      {icon}
      {label}
    </button>
  );
}

/**
 * Camera controls for the fitted overview.
 *
 * At full-graph fit the graph is necessarily small on a laptop. Instead of
 * forcing a minimum zoom (which clipped the right-hand levels), reading is
 * handled by explicit navigation: fit everything, focus the selected concept at
 * reading size, or frame only the current search matches.
 */
function GraphTools({
  nodes,
  edgeCount,
  selectedId,
  matchIds,
  inspected,
}: {
  nodes: FlowNode[];
  edgeCount: number;
  selectedId: string | null;
  matchIds: string[];
  /** Node under the pointer, keyboard focus, or selection — named at full size. */
  inspected: FlowNode | null;
}) {
  const { fitView, setCenter } = useReactFlow();

  const fitWholeGraph = () => {
    void fitView({ padding: FIT_PADDING, minZoom: FIT_MIN_ZOOM, maxZoom: FIT_MAX_ZOOM, duration: 400 });
  };

  const focusSelected = () => {
    const node = nodes.find((candidate) => candidate.id === selectedId);
    if (!node) return;
    void setCenter(node.position.x + NODE_WIDTH / 2, node.position.y + NODE_HEIGHT / 2, {
      zoom: 0.95,
      duration: 400,
    });
  };

  const focusMatches = () => {
    const matched = nodes.filter((node) => matchIds.includes(node.id));
    if (matched.length === 0) return;
    void fitView({ nodes: matched, padding: '18%', minZoom: FIT_MIN_ZOOM, maxZoom: 1, duration: 400 });
  };

  return (
    <Panel position="top-left" className="!m-2.5">
      <div className="flex w-max max-w-[min(18rem,calc(100vw-5rem))] flex-col rounded-md border border-line bg-surface/95 p-1 backdrop-blur">
        <div role="group" aria-label="Graph view controls" className="flex flex-wrap gap-0.5">
          <GraphToolButton
            label="Fit graph"
            title="Fit the whole graph in view"
            onClick={fitWholeGraph}
            icon={<Maximize2 aria-hidden="true" className="size-3.5" />}
          />
          <GraphToolButton
            label="Focus node"
            title="Zoom to the selected concept at reading size"
            disabled={!selectedId}
            onClick={focusSelected}
            icon={<Crosshair aria-hidden="true" className="size-3.5" />}
          />
          <GraphToolButton
            label={matchIds.length > 0 ? `Matches (${matchIds.length})` : 'Matches'}
            title="Frame only the skills matching the current search"
            disabled={matchIds.length === 0}
            onClick={focusMatches}
            icon={<Search aria-hidden="true" className="size-3.5" />}
          />
        </div>

        {/*
          The graph totals live in this panel rather than in a second floating
          chip: at 390px the top-right chip covered the Focus and Matches
          buttons. One panel keeps every control reachable at every width.
        */}
        <p className="px-2 pb-0.5 pt-1 text-2xs text-muted">
          {nodes.length} concepts · {edgeCount} prerequisites
        </p>

        {/*
          The fitted graph scales node cards down with the canvas, so their own
          text is unreadable at overview size. This label is outside the zoom
          transform, which keeps the hovered, focused or selected concept
          readable at every viewport without changing node size or the camera.
        */}
        {inspected ? (
          <div className="mt-1 border-t border-line/70 px-2 pb-0.5 pt-1.5">
            <p className="truncate text-sm font-semibold text-ice">{inspected.data.name}</p>
            <p className="text-2xs text-muted">
              {MASTERY_BAND_LABELS[inspected.data.band]}
              {inspected.id === selectedId ? ' · selected' : ' · click to select'}
            </p>
          </div>
        ) : null}
      </div>
    </Panel>
  );
}

interface GraphCanvasProps {
  nodes: FlowNode[];
  edges: Edge[];
  datasetKey: string;
  selectedId: string | null;
  matchIds: string[];
  onSelect: (id: string) => void;
  onClearSelection: () => void;
}

function GraphCanvas({ nodes, edges, datasetKey, selectedId, matchIds, onSelect, onClearSelection }: GraphCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [focusedId, setFocusedId] = useState<string | null>(null);

  // Hover and keyboard focus both name a node at readable size; the selection
  // is the fallback so a tapped node stays identified on touch screens.
  const inspectedId = hoveredId ?? focusedId ?? selectedId;
  const inspected = inspectedId ? (nodes.find((node) => node.id === inspectedId) ?? null) : null;

  const nodeIdFor = (target: EventTarget | null): string | null =>
    target instanceof HTMLElement ? (target.closest('.react-flow__node')?.getAttribute('data-id') ?? null) : null;

  return (
    <ReactFlowProvider>
      <div
        ref={containerRef}
        role="group"
        aria-label="Skill graph canvas. Pan with a drag or the arrow keys; zoom with the controls."
        className="relative h-[62dvh] min-h-[440px] w-full bg-void lg:h-[70dvh] lg:min-h-[540px]"
        onFocus={(event) => setFocusedId(nodeIdFor(event.target))}
        onBlur={(event) => {
          const id = nodeIdFor(event.target);
          if (id) setFocusedId((current) => (current === id ? null : current));
        }}
      >
        <ReactFlow
          nodes={nodes}
          edges={edges}
          nodeTypes={nodeTypes}
          edgeTypes={edgeTypes}
          fitViewOptions={{ padding: FIT_PADDING, minZoom: FIT_MIN_ZOOM, maxZoom: FIT_MAX_ZOOM }}
          minZoom={MIN_ZOOM}
          maxZoom={MAX_ZOOM}
          nodesDraggable={false}
          nodesConnectable={false}
          elementsSelectable
          onNodeClick={(_event, node) => onSelect(node.id)}
          onNodeMouseEnter={(_event, node) => setHoveredId(node.id)}
          onNodeMouseLeave={() => setHoveredId(null)}
          onPaneClick={() => {
            setHoveredId(null);
            onClearSelection();
          }}
          className="[&_.react-flow__attribution]:bg-transparent [&_.react-flow__attribution]:text-muted-dim"
        >
          <Background color={graphColors.canvas} gap={26} size={1} />
          <Controls showInteractive={false} />
          <GraphTools
            nodes={nodes}
            edgeCount={edges.length}
            selectedId={selectedId}
            matchIds={matchIds}
            inspected={inspected}
          />
          <MiniMap
            ariaLabel="Skill graph overview map"
            pannable
            zoomable
            className="!hidden !rounded-md !border !border-line !bg-surface-sunken md:!block"
            maskColor={graphColors.minimapMask}
            nodeColor={(node) =>
              graphColors.minimapNode[(node.data as SkillNodeData).band] ?? graphColors.minimapNode.not_started
            }
            nodeStrokeWidth={0}
            nodeBorderRadius={2}
          />
        </ReactFlow>
        <AutoFitView containerRef={containerRef} datasetKey={datasetKey} nodeCount={nodes.length} />
      </div>
    </ReactFlowProvider>
  );
}

/** Presentation-only readiness derived from prerequisite bands. */
function learningStatus(band: MasteryBand, prerequisitesReady: boolean, hasPrerequisites: boolean): string {
  if (band === 'mastered') return 'Mastered — review or build on it';
  if (band === 'weak' || band === 'developing') return 'Currently practising';
  if (!hasPrerequisites) return 'Entry concept — ready to start';
  return prerequisitesReady ? 'Ready to start' : 'Prerequisites not secure yet';
}

export default function SkillGraphPage() {
  useDocumentTitle('Skill Graph');
  const graph = useSkillGraph();
  const mastery = useMastery();
  const skills = useSkills();

  const [category, setCategory] = useState('all');
  const [query, setQuery] = useState('');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const panelRef = useRef<HTMLElement>(null);

  const masteryBySkill = useMemo(
    () =>
      new Map(
        (mastery.data ?? []).map((row) => [
          row.skillId,
          {
            skillId: row.skillId,
            masteryProbability: row.masteryProbability,
            evidenceCount: row.evidenceCount,
            confidence: row.confidence,
          },
        ]),
      ),
    [mastery.data],
  );

  const bandFor = (skillId: string): MasteryBand => {
    const row = masteryBySkill.get(skillId);
    return row ? masteryBand(row) : 'not_started';
  };

  const categories = useMemo(() => {
    const values = new Set((graph.data?.nodes ?? []).map((node) => node.category));
    return [{ value: 'all', label: 'All categories' }, ...[...values].sort().map((value) => ({ value, label: value }))];
  }, [graph.data]);

  const filteredGraph = useMemo(() => {
    if (!graph.data) return null;
    if (category === 'all') return graph.data;

    const nodes = graph.data.nodes.filter((node) => node.category === category);
    const ids = new Set(nodes.map((node) => node.id));
    return {
      nodes,
      edges: graph.data.edges.filter((edge) => ids.has(edge.source) && ids.has(edge.target)),
    };
  }, [graph.data, category]);

  const needle = query.trim().toLowerCase();
  const matchedNodes = useMemo(() => {
    if (!filteredGraph || needle === '') return [];
    return filteredGraph.nodes.filter((node) => node.name.toLowerCase().includes(needle));
  }, [filteredGraph, needle]);
  const matchedIds = needle === '' ? null : new Set(matchedNodes.map((node) => node.id));

  /** Direct prerequisites and dependents of the selected node (one hop). */
  const relatedIds = useMemo(() => {
    if (!graph.data || !selectedId) return null;
    const ids = new Set<string>();
    for (const edge of graph.data.edges) {
      if (edge.source === selectedId) ids.add(edge.target);
      else if (edge.target === selectedId) ids.add(edge.source);
    }
    return ids;
  }, [graph.data, selectedId]);

  const nodes = useMemo(
    () => (filteredGraph ? buildNodes(filteredGraph, masteryBySkill, matchedIds, selectedId, relatedIds) : []),
    // matchedIds is rebuilt from the same inputs as matchedNodes.
    [filteredGraph, masteryBySkill, needle, matchedNodes, selectedId, relatedIds],
  );
  const edges = useMemo(
    () => (filteredGraph ? buildEdges(filteredGraph, matchedIds, selectedId) : []),
    [filteredGraph, needle, matchedNodes, selectedId],
  );

  const selectedGraphNode = graph.data?.nodes.find((node) => node.id === selectedId) ?? null;
  const selectedSkill = selectedId ? (skills.data ?? []).find((skill) => skill.id === selectedId) : undefined;
  const selectedMastery = selectedId ? masteryBySkill.get(selectedId) : undefined;
  const selectedBand = selectedId ? bandFor(selectedId) : 'not_started';

  const prerequisiteNodes = useMemo(() => {
    if (!graph.data || !selectedId) return [];
    const ids = graph.data.edges.filter((edge) => edge.target === selectedId).map((edge) => edge.source);
    return ids
      .map((id) => graph.data.nodes.find((node) => node.id === id))
      .filter((node): node is SkillGraph['nodes'][number] => node !== undefined);
  }, [graph.data, selectedId]);

  const dependentNodes = useMemo(() => {
    if (!graph.data || !selectedId) return [];
    const ids = graph.data.edges.filter((edge) => edge.source === selectedId).map((edge) => edge.target);
    return ids
      .map((id) => graph.data.nodes.find((node) => node.id === id))
      .filter((node): node is SkillGraph['nodes'][number] => node !== undefined);
  }, [graph.data, selectedId]);

  const prerequisitesReady =
    prerequisiteNodes.length === 0 || prerequisiteNodes.every((node) => bandFor(node.id) === 'mastered');

  const revealPanel = () => {
    if (typeof window === 'undefined') return;
    if (window.matchMedia('(max-width: 63.999rem)').matches) {
      window.requestAnimationFrame(() => panelRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }));
    }
  };

  const selectSkill = (id: string) => {
    setSelectedId(id);
    revealPanel();
  };

  const clearSearch = () => setQuery('');

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Prerequisites"
        title="Skill graph"
        description="Every concept is a node; every arrow is a prerequisite. Pan and zoom with touch or trackpad, then select a node to inspect it here."
      />

      <DemoDataNotice />

      {graph.isError ? (
        <ErrorState
          message={toApiError(graph.error).message}
          requestId={toApiError(graph.error).requestId}
          onRetry={() => void graph.refetch()}
        />
      ) : null}

      <div className="grid gap-3 md:grid-cols-[minmax(0,15rem)_minmax(0,1fr)] md:items-end">
        <Select
          label="Filter by category"
          value={category}
          onChange={(event) => {
            setCategory(event.target.value);
            setSelectedId(null);
          }}
          options={categories}
          hint="Filtering hides unrelated nodes but keeps prerequisite links intact."
        />
        <div>
          <Input
            label="Search skills"
            placeholder="Search by skill name"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            leadingIcon={<Search className="size-4" />}
          />
          {needle !== '' ? (
            <p className="mt-1.5 flex flex-wrap items-center gap-2 text-xs text-muted" role="status">
              {matchedNodes.length === 0
                ? `No skills match “${query.trim()}”.`
                : `${matchedNodes.length} matching skill${matchedNodes.length === 1 ? '' : 's'}.`}
              <button
                type="button"
                onClick={clearSearch}
                className="inline-flex items-center gap-1 rounded-sm text-brand transition-colors hover:text-brand-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-void"
              >
                <X aria-hidden="true" className="size-3" />
                Clear search
              </button>
            </p>
          ) : null}
        </div>
      </div>

      {needle !== '' && matchedNodes.length > 0 ? (
        <div className="rounded-md border border-line bg-surface px-3 py-2.5">
          <p className="text-2xs font-semibold uppercase tracking-[0.1em] text-muted">Matches</p>
          <ul className="mt-2 flex flex-wrap gap-1.5">
            {matchedNodes.slice(0, 8).map((node) => (
              <li key={node.id}>
                <button
                  type="button"
                  onClick={() => selectSkill(node.id)}
                  className={cn(
                    'inline-flex min-h-11 items-center gap-1.5 rounded-sm border px-2.5 py-1 text-xs transition-colors',
                    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-void',
                    node.id === selectedId
                      ? 'border-brand-line bg-brand-soft text-ice'
                      : 'border-line bg-transparent text-muted hover:border-brand-line hover:text-ice',
                  )}
                >
                  {node.name}
                  <span className="text-2xs text-muted-dim">{MASTERY_BAND_LABELS[bandFor(node.id)]}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      {/*
        The graph owns the full width and the details panel floats over its right
        edge on lg. A panel that changes the canvas width would make the resize
        observer refit the camera, so opening details would silently move the
        viewport the learner had just navigated to.
      */}
      <div className="relative">
        <Card className="overflow-hidden">
          <CardContent className="p-0">
            {graph.isLoading ? (
              <LoadingPanel label="Building graph" className="rounded-none border-0" />
            ) : nodes.length === 0 ? (
              <div className="flex h-[60dvh] items-center justify-center px-4 text-center text-sm text-muted">
                No skills in this category.
              </div>
            ) : (
              <GraphCanvas
                nodes={nodes}
                edges={edges}
                // Categories are the only dataset change; search and selection
                // re-render the same graph and must not move the camera.
                datasetKey={category}
                selectedId={selectedId}
                matchIds={matchedNodes.map((node) => node.id)}
                onSelect={selectSkill}
                onClearSelection={() => setSelectedId(null)}
              />
            )}
          </CardContent>
        </Card>

        <aside
          ref={panelRef}
          aria-label="Selected skill details"
          className={cn(
            'mt-4 lg:absolute lg:bottom-3 lg:right-3 lg:top-3 lg:z-20 lg:mt-0 lg:w-[19rem] lg:overflow-y-auto lg:scrollbar-slim',
            // With nothing selected there is nothing to inspect, so the panel
            // stays out of the way of the graph rather than reserving space.
            !selectedGraphNode && 'lg:hidden',
          )}
        >
          <Card className="lg:shadow-overlay">
            <CardHeader
              actions={
                selectedGraphNode ? (
                  <div className="flex items-center gap-1">
                    <MasteryBadge band={selectedBand} className="px-2" />
                    <IconButton label="Close skill details" size="sm" onClick={() => setSelectedId(null)}>
                      <X aria-hidden="true" className="size-3.5" />
                    </IconButton>
                  </div>
                ) : null
              }
            >
              <CardTitle>{selectedGraphNode ? selectedGraphNode.name : 'Skill details'}</CardTitle>
              {selectedGraphNode ? (
                <p className="mt-0.5 text-xs text-muted">
                  {selectedGraphNode.category}
                  {selectedSkill ? ` · ${DIFFICULTY_LABELS[selectedSkill.difficultyLevel]}` : ''}
                </p>
              ) : (
                <p className="mt-0.5 text-xs text-muted">Select a node or search to inspect a concept.</p>
              )}
            </CardHeader>

            <CardContent>
              {selectedGraphNode ? (
                <div className="space-y-4">
                  <p className="text-sm text-muted">
                    {selectedSkill?.description ??
                      (skills.isLoading ? 'Loading description…' : 'Description is not available in the catalogue.')}
                  </p>

                  <dl className="grid grid-cols-2 gap-3 border-y border-line py-3 text-xs">
                    <div>
                      <dt className="text-muted">Mastery</dt>
                      <dd className="mt-0.5 font-mono text-sm text-ice">
                        {selectedMastery && selectedMastery.evidenceCount > 0
                          ? formatPercent(selectedMastery.masteryProbability)
                          : '—'}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-muted">Evidence</dt>
                      <dd className="mt-0.5 font-mono text-sm text-ice">
                        {selectedMastery ? selectedMastery.evidenceCount : 0}
                      </dd>
                    </div>
                    <div className="col-span-2">
                      <dt className="text-muted">Learning status</dt>
                      <dd className="mt-0.5 text-sm text-ice">
                        {learningStatus(selectedBand, prerequisitesReady, prerequisiteNodes.length > 0)}
                      </dd>
                    </div>
                    {selectedMastery ? (
                      <div className="col-span-2">
                        <dt className="text-muted">Confidence</dt>
                        <dd className="mt-0.5 text-sm text-ice">
                          {formatPercent(selectedMastery.confidence)}{' '}
                          <span className="text-muted">({confidenceLabel(selectedMastery.confidence)})</span>
                        </dd>
                      </div>
                    ) : null}
                  </dl>

                  <div>
                    <p className="text-2xs font-semibold uppercase tracking-[0.1em] text-muted">Prerequisites</p>
                    {prerequisiteNodes.length === 0 ? (
                      <p className="mt-1.5 text-xs text-muted">None — this is an entry concept.</p>
                    ) : (
                      <ul className="mt-1.5 space-y-1">
                        {prerequisiteNodes.map((node) => (
                          <li key={node.id}>
                            <Link
                              to={`/skills/${node.slug}`}
                              className={cn(
                                'flex min-h-11 items-center justify-between gap-2 rounded-sm border px-2.5 py-1.5 text-xs transition-colors',
                                bandFor(node.id) === 'weak'
                                  ? 'border-danger-line bg-danger-soft text-danger-text'
                                  : 'border-line bg-surface-sunken text-ice hover:border-brand-line',
                              )}
                            >
                              <span className="truncate">{node.name}</span>
                              <span className="shrink-0 text-2xs text-muted">{MASTERY_BAND_LABELS[bandFor(node.id)]}</span>
                            </Link>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>

                  <div>
                    <p className="text-2xs font-semibold uppercase tracking-[0.1em] text-muted">Unlocks</p>
                    {dependentNodes.length === 0 ? (
                      <p className="mt-1.5 text-xs text-muted">No dependent concepts.</p>
                    ) : (
                      <ul className="mt-1.5 flex flex-wrap gap-1.5">
                        {dependentNodes.map((node) => (
                          <li key={node.id}>
                            <Link
                              to={`/skills/${node.slug}`}
                              className="inline-flex min-h-11 items-center rounded-sm border border-line bg-surface-sunken px-2.5 py-1 text-xs text-muted transition-colors hover:border-brand-line hover:text-ice"
                            >
                              {node.name}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>

                  <Link
                    to={`/skills/${selectedGraphNode.slug}`}
                    className={buttonStyles('secondary', 'sm', 'min-h-11 w-full justify-between')}
                  >
                    Open skill page
                    <span aria-hidden="true">→</span>
                  </Link>
                </div>
              ) : (
                <div className="space-y-3">
                  <p className="text-xs text-muted">
                    The graph shows prerequisite structure. Selecting a node reveals its mastery state, prerequisites,
                    and the concepts it unlocks.
                  </p>
                  {skills.isError ? (
                    <p className="text-xs text-muted">Skill descriptions could not be loaded; graph structure is unaffected.</p>
                  ) : null}
                </div>
              )}
            </CardContent>
          </Card>
        </aside>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {(['mastered', 'developing', 'weak', 'not_started'] as MasteryBand[]).map((band) => (
          <Badge
            key={band}
            variant={band === 'weak' ? 'danger' : band === 'mastered' ? 'brand' : band === 'developing' ? 'neutral' : 'outline'}
            dot
          >
            {MASTERY_BAND_LABELS[band]}
          </Badge>
        ))}
        <p className="text-xs text-muted">
          Bands are a presentation layer over the backend estimate; a concept with no evidence is always shown as not
          started.
        </p>
      </div>
    </div>
  );
}
