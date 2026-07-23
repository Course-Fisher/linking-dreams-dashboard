"use client";

import {
	Background,
	BaseEdge,
	type Edge,
	EdgeLabelRenderer,
	type EdgeProps,
	getStraightPath,
	Handle,
	type Node,
	type NodeProps,
	Position,
	ReactFlow,
	ReactFlowProvider,
	useEdgesState,
	useNodesState,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import { PlusIcon, XIcon } from "lucide-react";
import { useCallback, useMemo, useState } from "react";
import { Button } from "#/components/ui/button";
import { Input } from "#/components/ui/input";
import { Item } from "#/components/ui/item";
import { Label } from "#/components/ui/label";
import {
	Popover,
	PopoverContent,
	PopoverTrigger,
} from "#/components/ui/popover";
import { Spinner } from "#/components/ui/spinner";
import { ModuleStatusBadge } from "#/features/shared/course-modules/components/module-status-badge";
import { useSetModuleBundles } from "#/features/shared/course-modules/mutations";
import type {
	ICourseModule,
	IModuleBundle,
} from "#/features/shared/course-modules/types";
import { formatMoney } from "#/lib/format";
import { cn } from "#/lib/utils";

const EPSILON = 0.01;
const COL_WIDTH = 240;
const ROW_Y = 80;

interface SplitState {
	id: string;
	gapIndex: number;
	title?: string;
	price: number;
}

function splitsFromBundles(
	bundles: IModuleBundle[],
	sortedModules: ICourseModule[],
): SplitState[] {
	if (bundles.length === 0) return [];
	const indexOf = new Map(sortedModules.map((m, i) => [m.id, i]));
	const ordered = [...bundles].sort((a, b) => a.order - b.order);
	return ordered.slice(0, -1).map((bundle) => {
		const indices = bundle.moduleIds
			.map((id) => indexOf.get(String(id)))
			.filter((i): i is number => i != null);
		return {
			id: bundle.id,
			gapIndex: Math.max(...indices),
			title: bundle.title ?? undefined,
			price: Number(bundle.price),
		};
	});
}

function computeBundlePayload(
	sortedModules: ICourseModule[],
	splits: SplitState[],
	coursePrice: number,
) {
	if (splits.length === 0) return { bundles: [], remainder: 0, allocated: 0 };

	const sorted = [...splits].sort((a, b) => a.gapIndex - b.gapIndex);
	const bundles: { title?: string; moduleIds: number[]; price: number }[] = [];
	let start = 0;
	let allocated = 0;

	for (const split of sorted) {
		bundles.push({
			title: split.title,
			moduleIds: sortedModules
				.slice(start, split.gapIndex + 1)
				.map((m) => Number(m.id)),
			price: split.price,
		});
		allocated += split.price;
		start = split.gapIndex + 1;
	}

	const remainder = Math.round((coursePrice - allocated) * 100) / 100;
	bundles.push({
		moduleIds: sortedModules.slice(start).map((m) => Number(m.id)),
		price: remainder,
	});

	return { bundles, remainder, allocated };
}

type ModuleNodeData = { module: ICourseModule };
type SplitNodeData = {
	split: SplitState;
	isTail?: boolean;
	onChange: (id: string, patch: Partial<SplitState>) => void;
	onRemove: (id: string) => void;
};
type GapEdgeData = { onAdd: () => void };

function ModuleNodeView({ data }: NodeProps & { data: ModuleNodeData }) {
	const { module } = data;
	return (
		<div className="w-52 rounded-lg border bg-card px-3 py-2.5">
			<Handle type="target" position={Position.Left} className="opacity-0" />
			<Handle type="source" position={Position.Right} className="opacity-0" />
			<div className="flex items-center justify-between gap-2">
				<span className="min-w-0 truncate text-sm font-medium">
					{module.title}
				</span>
				<ModuleStatusBadge status={module.status} />
			</div>
			<span className="text-xs text-muted-foreground">
				{module.price ? formatMoney(module.price) : "Unpriced"}
			</span>
		</div>
	);
}

function SplitNodeView({ data }: NodeProps & { data: SplitNodeData }) {
	const { split, isTail, onChange, onRemove } = data;
	const [open, setOpen] = useState(false);

	return (
		<div>
			<Handle type="target" position={Position.Left} className="opacity-0" />
			{!isTail && (
				<Handle type="source" position={Position.Right} className="opacity-0" />
			)}
			<Popover open={open} onOpenChange={setOpen}>
				<PopoverTrigger asChild>
					<button
						type="button"
						className={cn(
							"flex w-36 flex-col items-center gap-0.5 rounded-full border-2 border-primary bg-primary/10 px-3 py-2 text-center",
							isTail && "border-dashed",
						)}
					>
						<span className="text-xs text-muted-foreground">
							{isTail ? "Remaining" : "Price split"}
						</span>
						<span className="text-sm font-bold tabular-nums">
							{formatMoney(split.price)}
						</span>
					</button>
				</PopoverTrigger>
				<PopoverContent className="w-64">
					<div className="flex flex-col gap-3">
						<div className="flex flex-col gap-1.5">
							<Label htmlFor={`split-title-${split.id}`}>
								Label (optional)
							</Label>
							<Input
								id={`split-title-${split.id}`}
								value={split.title ?? ""}
								placeholder="e.g. Bundle 1"
								onChange={(e) => onChange(split.id, { title: e.target.value })}
							/>
						</div>
						<div className="flex flex-col gap-1.5">
							<Label htmlFor={`split-price-${split.id}`}>Price</Label>
							<Input
								id={`split-price-${split.id}`}
								type="number"
								min={0}
								step="0.01"
								disabled={isTail}
								value={split.price}
								onChange={(e) =>
									onChange(split.id, { price: Number(e.target.value) || 0 })
								}
							/>
							{isTail && (
								<p className="text-xs text-muted-foreground">
									Auto-balances to whatever's left of the course price.
								</p>
							)}
						</div>
						{!isTail && (
							<Button
								variant="outline"
								size="sm"
								className="text-destructive"
								onClick={() => {
									onRemove(split.id);
									setOpen(false);
								}}
							>
								<XIcon /> Remove split
							</Button>
						)}
					</div>
				</PopoverContent>
			</Popover>
		</div>
	);
}

function GapEdgeView({
	id,
	sourceX,
	sourceY,
	targetX,
	targetY,
	data,
}: EdgeProps & { data?: GapEdgeData }) {
	const [path, labelX, labelY] = getStraightPath({
		sourceX,
		sourceY,
		targetX,
		targetY,
	});
	return (
		<>
			<BaseEdge id={id} path={path} style={{ strokeDasharray: 4 }} />
			<EdgeLabelRenderer>
				<button
					type="button"
					onClick={data?.onAdd}
					style={{
						position: "absolute",
						transform: `translate(-50%, -50%) translate(${labelX}px, ${labelY}px)`,
						pointerEvents: "all",
					}}
					className="flex size-6 items-center justify-center rounded-full border bg-background text-muted-foreground hover:border-primary hover:text-primary"
					title="Insert a price split here"
				>
					<PlusIcon className="size-3.5" />
				</button>
			</EdgeLabelRenderer>
		</>
	);
}

const nodeTypes = { module: ModuleNodeView, split: SplitNodeView };
const edgeTypes = { gap: GapEdgeView };

interface ModuleBundleCanvasProps {
	courseId: string;
	modules: ICourseModule[];
	bundles: IModuleBundle[];
	coursePrice: number;
}

function ModuleBundleCanvasInner({
	courseId,
	modules,
	bundles,
	coursePrice,
}: ModuleBundleCanvasProps) {
	const sortedModules = useMemo(
		() => [...modules].sort((a, b) => a.order - b.order),
		[modules],
	);
	const [splits, setSplits] = useState<SplitState[]>(() =>
		splitsFromBundles(bundles, sortedModules),
	);
	const mutation = useSetModuleBundles(courseId);

	const gapCount = Math.max(sortedModules.length - 1, 0);
	const occupiedGaps = useMemo(
		() => new Set(splits.map((s) => s.gapIndex)),
		[splits],
	);

	const handleChange = useCallback((id: string, patch: Partial<SplitState>) => {
		setSplits((prev) =>
			prev.map((s) => (s.id === id ? { ...s, ...patch } : s)),
		);
	}, []);

	const handleRemove = useCallback((id: string) => {
		setSplits((prev) => prev.filter((s) => s.id !== id));
	}, []);

	const handleAdd = useCallback((gapIndex: number) => {
		setSplits((prev) => [
			...prev,
			{ id: `new-${crypto.randomUUID()}`, gapIndex, price: 0 },
		]);
	}, []);

	const {
		bundles: computedBundles,
		remainder,
		allocated,
	} = useMemo(
		() => computeBundlePayload(sortedModules, splits, coursePrice),
		[sortedModules, splits, coursePrice],
	);
	const isBalanced = splits.length === 0 || remainder >= -EPSILON;

	const nodes = useMemo<Node[]>(() => {
		const moduleNodes: Node[] = sortedModules.map((module, i) => ({
			id: `module-${module.id}`,
			type: "module",
			position: { x: i * COL_WIDTH, y: ROW_Y },
			data: { module },
			draggable: false,
		}));

		const splitNodes: Node[] = splits.map((split) => ({
			id: `split-${split.id}`,
			type: "split",
			position: {
				x: split.gapIndex * COL_WIDTH + COL_WIDTH / 2 - 72,
				y: ROW_Y + 8,
			},
			data: {
				split,
				onChange: handleChange,
				onRemove: handleRemove,
			} satisfies SplitNodeData,
		}));

		const tailNode: Node[] =
			splits.length > 0
				? [
						{
							id: "split-tail",
							type: "split",
							position: {
								x: sortedModules.length * COL_WIDTH,
								y: ROW_Y + 8,
							},
							data: {
								split: { id: "tail", gapIndex: -1, price: remainder },
								isTail: true,
								onChange: () => {},
								onRemove: () => {},
							} satisfies SplitNodeData,
							draggable: false,
						},
					]
				: [];

		return [...moduleNodes, ...splitNodes, ...tailNode];
	}, [sortedModules, splits, remainder, handleChange, handleRemove]);

	const edges = useMemo<Edge[]>(() => {
		const result: Edge[] = [];
		for (let gapIndex = 0; gapIndex < gapCount; gapIndex++) {
			const source = `module-${sortedModules[gapIndex].id}`;
			const target = `module-${sortedModules[gapIndex + 1].id}`;
			const split = splits.find((s) => s.gapIndex === gapIndex);

			if (split) {
				result.push(
					{
						id: `${source}-split-${split.id}`,
						source,
						target: `split-${split.id}`,
						type: "straight",
					},
					{
						id: `split-${split.id}-${target}`,
						source: `split-${split.id}`,
						target,
						type: "straight",
					},
				);
			} else {
				result.push({
					id: `${source}-${target}`,
					source,
					target,
					type: "gap",
					data: { onAdd: () => handleAdd(gapIndex) } satisfies GapEdgeData,
				});
			}
		}

		if (splits.length > 0 && sortedModules.length > 0) {
			result.push({
				id: "last-module-tail",
				source: `module-${sortedModules[sortedModules.length - 1].id}`,
				target: "split-tail",
				type: "straight",
			});
		}

		return result;
	}, [sortedModules, splits, gapCount, handleAdd]);

	const [flowNodes, setFlowNodes, onNodesChange] = useNodesState(nodes);
	const [flowEdges, , onEdgesChange] = useEdgesState(edges);

	useMemo(() => {
		setFlowNodes(nodes);
	}, [nodes, setFlowNodes]);

	const handleNodeDragStop = useCallback(
		(_: unknown, node: Node) => {
			if (node.type !== "split" || node.id === "split-tail") return;
			const splitId = node.id.replace("split-", "");

			const centerX = node.position.x + 72;
			let targetGap = Math.round(centerX / COL_WIDTH - 0.5);
			targetGap = Math.min(Math.max(targetGap, 0), gapCount - 1);

			if (occupiedGaps.has(targetGap)) {
				const current = splits.find((s) => s.id === splitId)?.gapIndex;
				if (current !== targetGap) {
					let offset = 1;
					while (
						occupiedGaps.has(targetGap - offset) &&
						occupiedGaps.has(targetGap + offset) &&
						offset <= gapCount
					) {
						offset++;
					}
					if (!occupiedGaps.has(targetGap - offset)) targetGap -= offset;
					else if (!occupiedGaps.has(targetGap + offset)) targetGap += offset;
					else targetGap = current ?? targetGap;
				}
			}

			handleChange(splitId, { gapIndex: targetGap });
		},
		[gapCount, occupiedGaps, splits, handleChange],
	);

	function handleSave() {
		mutation.mutate(computedBundles);
	}

	if (sortedModules.length < 2) {
		return (
			<p className="rounded-lg border border-dashed p-4 text-sm text-muted-foreground">
				Add at least two live classes to arrange a price split.
			</p>
		);
	}

	return (
		<div className="flex flex-col gap-3">
			<div className="h-72 w-full overflow-hidden rounded-lg border">
				<ReactFlow
					nodes={flowNodes}
					edges={flowEdges}
					onNodesChange={onNodesChange}
					onEdgesChange={onEdgesChange}
					onNodeDragStop={handleNodeDragStop}
					nodeTypes={nodeTypes}
					edgeTypes={edgeTypes}
					nodesConnectable={false}
					elementsSelectable={false}
					fitView
					fitViewOptions={{ padding: 0.2 }}
					proOptions={{ hideAttribution: true }}
				>
					<Background gap={24} />
				</ReactFlow>
			</div>

			<Item variant="muted" className="justify-between border-border">
				<span className="text-sm text-muted-foreground">
					Course price: {formatMoney(coursePrice)}
				</span>
				<span
					className={cn(
						"text-sm font-semibold tabular-nums",
						isBalanced ? "text-success" : "text-destructive",
					)}
				>
					{splits.length === 0
						? "No splits, course sells as a single purchase"
						: isBalanced
							? `Allocated: ${formatMoney(allocated)} + ${formatMoney(remainder)} remaining`
							: `Splits total ${formatMoney(allocated)}, over the course price`}
				</span>
			</Item>

			<Button
				className="self-end"
				disabled={!isBalanced || mutation.isPending}
				onClick={handleSave}
			>
				{mutation.isPending && <Spinner />}
				Save price splits
			</Button>
		</div>
	);
}

export function ModuleBundleCanvas(props: ModuleBundleCanvasProps) {
	return (
		<ReactFlowProvider>
			<ModuleBundleCanvasInner {...props} />
		</ReactFlowProvider>
	);
}
