"use client";

import {
	DndContext,
	type DragEndEvent,
	KeyboardSensor,
	PointerSensor,
	useDraggable,
	useDroppable,
	useSensor,
	useSensors,
} from "@dnd-kit/core";
import { GripVerticalIcon, PlusIcon, XIcon } from "lucide-react";
import { useMemo, useState } from "react";
import { Badge } from "#/components/ui/badge";
import { Button } from "#/components/ui/button";
import { Input } from "#/components/ui/input";
import { Item } from "#/components/ui/item";
import { Label } from "#/components/ui/label";
import { Spinner } from "#/components/ui/spinner";
import { ModuleStatusBadge } from "#/features/shared/course-modules/components/module-status-badge";
import { useSetModuleBundles } from "#/features/shared/course-modules/mutations";
import type { IBundleGroupPayload } from "#/features/shared/course-modules/services";
import type {
	ICourseModule,
	IModuleBundle,
} from "#/features/shared/course-modules/types";
import { formatMoney } from "#/lib/format";
import { cn } from "#/lib/utils";

const EPSILON = 0.01;
const UNASSIGNED = "unassigned";

interface Group {
	id: string;
	title: string;
	price: number;
}

function groupsFromBundles(bundles: IModuleBundle[]) {
	const ordered = [...bundles].sort((a, b) => a.order - b.order);
	const groups: Group[] = ordered.map((bundle, i) => ({
		id: bundle.id,
		title: bundle.title ?? `Group ${i + 1}`,
		price: Number(bundle.price),
	}));
	const assignment: Record<string, string> = {};
	ordered.forEach((bundle) => {
		for (const id of bundle.moduleIds) assignment[String(id)] = bundle.id;
	});
	return { groups, assignment };
}

function ModuleChip({ module }: { module: ICourseModule }) {
	const { attributes, listeners, setNodeRef, transform, isDragging } =
		useDraggable({ id: module.id });

	return (
		<div
			ref={setNodeRef}
			{...listeners}
			{...attributes}
			style={
				transform
					? {
							transform: `translate3d(${transform.x}px, ${transform.y}px, 0)`,
							zIndex: 10,
						}
					: undefined
			}
			className={cn(
				"flex touch-none items-center gap-2 rounded-md border bg-card px-2.5 py-2 text-xs",
				isDragging ? "opacity-40" : "cursor-grab active:cursor-grabbing",
			)}
		>
			<GripVerticalIcon className="size-3.5 shrink-0 text-muted-foreground" />
			<span className="shrink-0 text-muted-foreground tabular-nums">
				{module.order + 1}
			</span>
			<span className="min-w-0 flex-1 truncate font-bold">{module.title}</span>
			<ModuleStatusBadge status={module.status} />
			<span className="shrink-0 text-muted-foreground">
				{module.price ? formatMoney(module.price) : "Unpriced"}
			</span>
		</div>
	);
}

function GroupColumn({
	id,
	title,
	isPool,
	price,
	onTitleChange,
	onPriceChange,
	onRemove,
	modules,
}: {
	id: string;
	title: string;
	isPool?: boolean;
	price?: number;
	onTitleChange?: (value: string) => void;
	onPriceChange?: (value: number) => void;
	onRemove?: () => void;
	modules: ICourseModule[];
}) {
	const { setNodeRef, isOver } = useDroppable({ id });

	return (
		<div
			ref={setNodeRef}
			className={cn(
				"flex w-64 shrink-0 flex-col gap-2 rounded-md border bg-muted/20 p-3 transition-colors",
				isOver && "border-primary bg-primary/5",
			)}
		>
			<div className="flex items-center justify-between gap-2">
				{isPool ? (
					<span className="text-xs font-bold text-muted-foreground">
						{title}
					</span>
				) : (
					<Input
						value={title}
						onChange={(e) => onTitleChange?.(e.target.value)}
						placeholder="Group title"
						className="h-7 text-xs font-bold"
					/>
				)}
				{onRemove && (
					<Button
						variant="ghost"
						size="icon-sm"
						onClick={onRemove}
						aria-label="Remove group"
					>
						<XIcon className="size-3.5" />
					</Button>
				)}
			</div>

			{!isPool && (
				<div className="flex items-center gap-1.5">
					<Label className="text-xs text-muted-foreground">Price</Label>
					<Input
						type="number"
						min={0}
						step="0.01"
						value={price}
						onChange={(e) => onPriceChange?.(Number(e.target.value) || 0)}
						className="h-7 text-xs"
					/>
				</div>
			)}

			<div className="flex min-h-16 flex-col gap-1.5">
				{modules.length === 0 ? (
					<p className="rounded-md border border-dashed p-2 text-center text-[0.65rem] text-muted-foreground">
						Drop live classes here
					</p>
				) : (
					modules.map((module) => (
						<ModuleChip key={module.id} module={module} />
					))
				)}
			</div>
		</div>
	);
}

interface ModuleBundleBoardProps {
	courseId: string;
	modules: ICourseModule[];
	bundles: IModuleBundle[];
	coursePrice: number;
}

export function ModuleBundleBoard({
	courseId,
	modules,
	bundles,
	coursePrice,
}: ModuleBundleBoardProps) {
	const sortedModules = useMemo(
		() => [...modules].sort((a, b) => a.order - b.order),
		[modules],
	);
	const initial = useMemo(() => groupsFromBundles(bundles), [bundles]);
	const [groups, setGroups] = useState<Group[]>(initial.groups);
	const [assignment, setAssignment] = useState<Record<string, string>>(
		initial.assignment,
	);
	const mutation = useSetModuleBundles(courseId);

	const sensors = useSensors(
		useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
		useSensor(KeyboardSensor),
	);

	const byGroup = useMemo(() => {
		const map = new Map<string, ICourseModule[]>();
		map.set(UNASSIGNED, []);
		for (const group of groups) map.set(group.id, []);
		for (const module of sortedModules) {
			const groupId = assignment[module.id] ?? UNASSIGNED;
			(map.get(groupId) ?? map.get(UNASSIGNED))?.push(module);
		}
		return map;
	}, [sortedModules, assignment, groups]);

	const allocated = groups.reduce((sum, group) => sum + group.price, 0);
	const remainder = Math.round((coursePrice - allocated) * 100) / 100;
	const isBalanced = groups.length === 0 || remainder >= -EPSILON;
	const pool = byGroup.get(UNASSIGNED) ?? [];

	function handleDragEnd(event: DragEndEvent) {
		const { active, over } = event;
		if (!over) return;
		const moduleId = String(active.id);
		const targetGroup = String(over.id);

		setAssignment((prev) => {
			const next = { ...prev };
			if (targetGroup === UNASSIGNED) delete next[moduleId];
			else next[moduleId] = targetGroup;
			return next;
		});
	}

	function addGroup() {
		setGroups((prev) => [
			...prev,
			{
				id: `new-${crypto.randomUUID()}`,
				title: `Group ${prev.length + 1}`,
				price: 0,
			},
		]);
	}

	function removeGroup(id: string) {
		setGroups((prev) => prev.filter((group) => group.id !== id));
		setAssignment((prev) => {
			const next = { ...prev };
			for (const moduleId of Object.keys(next)) {
				if (next[moduleId] === id) delete next[moduleId];
			}
			return next;
		});
	}

	function handleSave() {
		const payload: IBundleGroupPayload[] = groups.map((group) => ({
			title: group.title,
			price: group.price,
			moduleIds: (byGroup.get(group.id) ?? []).map((m) => Number(m.id)),
		}));
		if (pool.length > 0) {
			payload.push({
				price: remainder,
				moduleIds: pool.map((m) => Number(m.id)),
			});
		}
		mutation.mutate(groups.length === 0 ? [] : payload);
	}

	if (sortedModules.length < 2) {
		return (
			<p className="rounded-md border border-dashed p-4 text-xs text-muted-foreground">
				Add at least two live classes to arrange a price split.
			</p>
		);
	}

	return (
		<div className="flex flex-col gap-3">
			<DndContext sensors={sensors} onDragEnd={handleDragEnd}>
				<div className="flex gap-3 overflow-x-auto pb-2">
					<GroupColumn
						id={UNASSIGNED}
						title="Unassigned"
						isPool
						modules={pool}
					/>
					{groups.map((group) => (
						<GroupColumn
							key={group.id}
							id={group.id}
							title={group.title}
							price={group.price}
							onTitleChange={(value) =>
								setGroups((prev) =>
									prev.map((g) =>
										g.id === group.id ? { ...g, title: value } : g,
									),
								)
							}
							onPriceChange={(value) =>
								setGroups((prev) =>
									prev.map((g) =>
										g.id === group.id ? { ...g, price: value } : g,
									),
								)
							}
							onRemove={() => removeGroup(group.id)}
							modules={byGroup.get(group.id) ?? []}
						/>
					))}
					<Button
						variant="outline"
						className="h-auto w-32 shrink-0 flex-col gap-1 border-dashed py-6"
						onClick={addGroup}
					>
						<PlusIcon className="size-4" />
						Add group
					</Button>
				</div>
			</DndContext>

			<Item variant="muted" className="justify-between border-border">
				<span className="text-xs text-muted-foreground">
					Course price {formatMoney(coursePrice)}
				</span>
				<span className="flex items-center gap-2 text-xs tabular-nums">
					{groups.length === 0 ? (
						<span className="text-muted-foreground">
							No splits, sells as a single purchase
						</span>
					) : (
						<>
							<span className="text-muted-foreground">
								Allocated {formatMoney(allocated)}
							</span>
							<Badge variant={isBalanced ? "success" : "danger"}>
								{isBalanced
									? `${formatMoney(remainder)} remaining`
									: "Over the course price"}
							</Badge>
						</>
					)}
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
