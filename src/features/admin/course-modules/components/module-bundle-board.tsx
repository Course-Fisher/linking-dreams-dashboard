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
import { useStore } from "@tanstack/react-form";
import { GripVerticalIcon, PlusIcon, XIcon } from "lucide-react";
import type { ReactNode } from "react";
import { useMemo } from "react";
import { z } from "zod";
import { useAppForm } from "#/components/form";
import { EmptyState } from "#/components/shared/empty-state";
import { Badge } from "#/components/ui/badge";
import { Button } from "#/components/ui/button";
import { Item } from "#/components/ui/item";
import { Spinner } from "#/components/ui/spinner";
import { ModuleStatusBadge } from "#/features/shared/course-modules/components/module-status-badge";
import { useSetModuleBundles } from "#/features/shared/course-modules/mutations";
import type { IBundleGroupPayload } from "#/features/shared/course-modules/services";
import type {
	ICourseModule,
	IModuleBundle,
} from "#/features/shared/course-modules/types";
import { BundleEmptyArt } from "#/features/shared/courses/components/course-illustrations";
import { formatMoney } from "#/lib/format";
import { cn } from "#/lib/utils";

const EPSILON = 0.01;
const UNASSIGNED = "unassigned";

const groupSchema = z.object({
	id: z.string(),
	title: z.string().min(1, "Group title is required"),
	price: z.number().min(0, "Price can't be negative"),
});

const boardSchema = z.object({
	groups: z.array(groupSchema),
	assignment: z.record(z.string(), z.string()),
});

type Group = z.infer<typeof groupSchema>;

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
	isPool,
	titleInput,
	priceInput,
	onRemove,
	modules,
}: {
	id: string;
	isPool?: boolean;
	titleInput?: ReactNode;
	priceInput?: ReactNode;
	onRemove?: () => void;
	modules: ICourseModule[];
}) {
	const { setNodeRef, isOver } = useDroppable({ id });

	return (
		<div
			ref={setNodeRef}
			className={cn(
				"flex h-full min-w-0 flex-col gap-2 rounded-md border bg-muted/20 p-3 transition-colors",
				isOver && "border-primary bg-primary/5",
			)}
		>
			<div className="flex items-start justify-between gap-2">
				{isPool || !titleInput ? (
					<span className="py-1 text-xs font-bold text-muted-foreground">
						Unassigned
					</span>
				) : (
					<div className="min-w-0 flex-1">{titleInput}</div>
				)}
				{onRemove && (
					<Button
						variant="ghost"
						size="icon-sm"
						onClick={onRemove}
						aria-label="Remove group"
						className="shrink-0"
					>
						<XIcon className="size-3.5" />
					</Button>
				)}
			</div>

			{!isPool && priceInput}

			<div className="flex min-h-16 flex-1 flex-col gap-1.5">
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
	const mutation = useSetModuleBundles(courseId);

	const form = useAppForm({
		defaultValues: { groups: initial.groups, assignment: initial.assignment },
		validators: { onChange: boardSchema },
		onSubmit: ({ value }) => {
			const byGroup = new Map<string, ICourseModule[]>();
			byGroup.set(UNASSIGNED, []);
			for (const g of value.groups) byGroup.set(g.id, []);
			for (const module of sortedModules) {
				const groupId = value.assignment[module.id] ?? UNASSIGNED;
				(byGroup.get(groupId) ?? byGroup.get(UNASSIGNED))?.push(module);
			}

			const allocated = value.groups.reduce((sum, g) => sum + g.price, 0);
			const remainder = Math.round((coursePrice - allocated) * 100) / 100;
			const pool = byGroup.get(UNASSIGNED) ?? [];

			const payload: IBundleGroupPayload[] = value.groups.map((group) => ({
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
			mutation.mutate(value.groups.length === 0 ? [] : payload);
		},
	});

	const groups = useStore(form.store, (s) => s.values.groups);
	const assignment = useStore(form.store, (s) => s.values.assignment);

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

		form.setFieldValue("assignment", (prev) => {
			const next = { ...prev };
			if (targetGroup === UNASSIGNED) delete next[moduleId];
			else next[moduleId] = targetGroup;
			return next;
		});
	}

	function addGroup() {
		form.setFieldValue("groups", (prev) => [
			...prev,
			{
				id: `new-${crypto.randomUUID()}`,
				title: `Group ${prev.length + 1}`,
				price: 0,
			},
		]);
	}

	function removeGroup(id: string) {
		form.setFieldValue("groups", (prev) => prev.filter((g) => g.id !== id));
		form.setFieldValue("assignment", (prev) => {
			const next = { ...prev };
			for (const moduleId of Object.keys(next)) {
				if (next[moduleId] === id) delete next[moduleId];
			}
			return next;
		});
	}

	if (sortedModules.length < 2) {
		return (
			<EmptyState
				className="flex-1"
				art={<BundleEmptyArt />}
				title="Add at least two live classes to arrange a price-split bundle."
			/>
		);
	}

	return (
		<form.AppForm>
			<div className="flex h-full min-h-0 flex-1 flex-col gap-3">
				<DndContext sensors={sensors} onDragEnd={handleDragEnd}>
					<div className="grid min-h-0 flex-1 auto-rows-fr grid-cols-[repeat(auto-fill,minmax(220px,1fr))] gap-3 overflow-y-auto pb-1">
						<GroupColumn id={UNASSIGNED} isPool modules={pool} />
						{groups.map((group, index) => (
							<GroupColumn
								key={group.id}
								id={group.id}
								titleInput={
									<form.AppField name={`groups[${index}].title`}>
										{(field) => (
											<field.TextField
												label="Group title"
												placeholder="Group title"
											/>
										)}
									</form.AppField>
								}
								priceInput={
									<form.AppField name={`groups[${index}].price`}>
										{(field) => (
											<field.NumberField
												label="Price"
												min={0}
												step={0.01}
												prefix="NPR"
											/>
										)}
									</form.AppField>
								}
								onRemove={() => removeGroup(group.id)}
								modules={byGroup.get(group.id) ?? []}
							/>
						))}
						<Button
							variant="outline"
							className="h-full min-h-24 w-full flex-col gap-1 border-dashed"
							onClick={addGroup}
						>
							<PlusIcon className="size-4" />
							Add group
						</Button>
					</div>
				</DndContext>

				<Item
					variant="muted"
					className="shrink-0 justify-between border-border"
				>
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
					className="shrink-0 self-end"
					disabled={!isBalanced || mutation.isPending}
					onClick={() => form.handleSubmit()}
				>
					{mutation.isPending && <Spinner />}
					Save price splits
				</Button>
			</div>
		</form.AppForm>
	);
}
