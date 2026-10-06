"use client";

import {
	type CollisionDetection,
	closestCorners,
	DndContext,
	type DragEndEvent,
	DragOverlay,
	type DragStartEvent,
	KeyboardSensor,
	MeasuringStrategy,
	PointerSensor,
	pointerWithin,
	rectIntersection,
	useSensor,
	useSensors,
} from "@dnd-kit/core";
import { useStore } from "@tanstack/react-form";
import { useQueryClient } from "@tanstack/react-query";
import { PlusIcon } from "lucide-react";
import {
	forwardRef,
	useCallback,
	useEffect,
	useImperativeHandle,
	useMemo,
	useState,
} from "react";
import { toast } from "sonner";
import { z } from "zod";
import { useAppForm } from "#/components/form";
import { EmptyState } from "#/components/shared/empty-state";
import { Badge } from "#/components/ui/badge";
import { Button } from "#/components/ui/button";
import { Item } from "#/components/ui/item";
import { courseModulesKeys } from "#/features/shared/course-modules/constants";
import {
	useReorderCourseModules,
	useSetModuleBundles,
} from "#/features/shared/course-modules/mutations";
import type { IBundleGroupPayload } from "#/features/shared/course-modules/services";
import {
	type ICourseModule,
	type IModuleBundle,
	isSlotType,
} from "#/features/shared/course-modules/types";
import { BundleEmptyArt } from "#/features/shared/courses/components/course-illustrations";
import { usePersona } from "#/features/shared/organization/current-access-context";
import { formatMoney } from "#/lib/format";
import { isModuleDndId, parseDndId } from "./module-bundle-board/dnd-ids";
import { GroupColumn } from "./module-bundle-board/group-column";
import { ModuleChip, type MoveTarget } from "./module-bundle-board/module-chip";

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
type BoardValue = z.infer<typeof boardSchema>;

function groupsFromBundles(bundles: IModuleBundle[]) {
	const ordered = [...bundles].sort((a, b) => a.order - b.order);
	const groups: Group[] = ordered.map((bundle, i) => ({
		id: String(bundle.id),
		title: bundle.title ?? `Group ${i + 1}`,
		price: Number(bundle.price),
	}));
	const assignment: Record<string, string> = {};
	ordered.forEach((bundle) => {
		for (const id of bundle.moduleIds) {
			assignment[String(id)] = String(bundle.id);
		}
	});
	return { groups, assignment };
}

function bucketByGroup(
	modules: ICourseModule[],
	groups: Group[],
	assignment: Record<string, string>,
) {
	const map = new Map<string, ICourseModule[]>();
	map.set(UNASSIGNED, []);
	for (const group of groups) map.set(group.id, []);
	for (const module of modules) {
		const groupId = assignment[String(module.id)] ?? UNASSIGNED;
		(map.get(groupId) ?? map.get(UNASSIGNED))?.push(module);
	}
	return map;
}

export interface ModuleBundleBoardHandle {
	save: () => void;
}

interface ModuleBundleBoardProps {
	courseId: string;
	modules: ICourseModule[];
	bundles: IModuleBundle[];
	coursePrice: number;
	onDirtyChange?: (isDirty: boolean) => void;
	onPendingChange?: (isPending: boolean) => void;
}

export const ModuleBundleBoard = forwardRef<
	ModuleBundleBoardHandle,
	ModuleBundleBoardProps
>(function ModuleBundleBoard(
	{ courseId, modules, bundles, coursePrice, onDirtyChange, onPendingChange },
	ref,
) {
	const persona = usePersona();
	const sortedModules = useMemo(
		() => [...modules].sort((a, b) => a.order - b.order),
		[modules],
	);
	const initial = useMemo(() => groupsFromBundles(bundles), [bundles]);
	const mutation = useSetModuleBundles(courseId);
	const queryClient = useQueryClient();
	const reorderMutation = useReorderCourseModules(courseId);
	const [activeId, setActiveId] = useState<string | null>(null);

	function findProblem(value: BoardValue) {
		if (value.groups.length === 0) return null;
		const buckets = bucketByGroup(
			sortedModules,
			value.groups,
			value.assignment,
		);

		const empty = value.groups.find(
			(group) => (buckets.get(group.id) ?? []).length === 0,
		);
		if (empty) {
			return `"${empty.title}" has no live classes, drop at least one in it or remove the group.`;
		}

		const allocated = value.groups.reduce((sum, group) => sum + group.price, 0);
		const leftover = (buckets.get(UNASSIGNED) ?? []).length;
		const difference = Math.round((coursePrice - allocated) * 100) / 100;
		if (difference < -EPSILON) {
			return `Group prices add up to ${formatMoney(allocated)}, over the course price of ${formatMoney(coursePrice)}.`;
		}
		if (leftover === 0 && difference > EPSILON) {
			return `Group prices add up to ${formatMoney(allocated)} but must total ${formatMoney(coursePrice)}, every live class is already in a group, so there is nothing left to hold the remaining ${formatMoney(difference)}.`;
		}
		return null;
	}

	const form = useAppForm({
		defaultValues: { groups: initial.groups, assignment: initial.assignment },
		validators: { onChange: boardSchema },
		onSubmitInvalid: ({ formApi }) => {
			const message = Object.values(formApi.state.fieldMeta)
				.flatMap((meta) => meta?.errors ?? [])
				.map((error) =>
					typeof error === "string" ? error : (error?.message ?? ""),
				)
				.find(Boolean);
			toast.error(message || "Fix the highlighted fields before saving.");
		},
		onSubmit: ({ value }) => {
			const problem = findProblem(value);
			if (problem) {
				toast.error(problem);
				return;
			}

			const buckets = bucketByGroup(
				sortedModules,
				value.groups,
				value.assignment,
			);
			const allocated = value.groups.reduce((sum, g) => sum + g.price, 0);
			const remainder = Math.round((coursePrice - allocated) * 100) / 100;
			const pool = (buckets.get(UNASSIGNED) ?? []).filter(
				(module) => !isSlotType(module.type),
			);

			const payload: IBundleGroupPayload[] = value.groups.map((group) => ({
				title: group.title,
				price: group.price,
				moduleIds: (buckets.get(group.id) ?? []).map((m) => Number(m.id)),
			}));
			if (pool.length > 0) {
				payload.push({
					price: remainder,
					moduleIds: pool.map((m) => Number(m.id)),
				});
			}
			mutation.mutate(value.groups.length === 0 ? [] : payload, {
				onSuccess: () => form.reset(value),
			});
		},
	});

	const groups = useStore(form.store, (s) => s.values.groups);
	const assignment = useStore(form.store, (s) => s.values.assignment);
	const isDirty = useStore(form.store, (s) => s.isDirty);

	useEffect(() => {
		onDirtyChange?.(isDirty);
	}, [isDirty, onDirtyChange]);

	useEffect(() => {
		onPendingChange?.(mutation.isPending);
	}, [mutation.isPending, onPendingChange]);

	const sensors = useSensors(
		useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
		useSensor(KeyboardSensor),
	);

	const collisionDetection = useCallback<CollisionDetection>((args) => {
		let candidates = pointerWithin(args);
		if (candidates.length === 0) candidates = rectIntersection(args);
		if (candidates.length === 0) candidates = closestCorners(args);
		const chips = candidates.filter((collision) =>
			isModuleDndId(String(collision.id)),
		);
		return chips.length > 0 ? chips : candidates;
	}, []);

	const byGroup = useMemo(
		() => bucketByGroup(sortedModules, groups, assignment),
		[sortedModules, groups, assignment],
	);

	const targets = useMemo<MoveTarget[]>(
		() => [
			{ id: UNASSIGNED, label: "Unassigned" },
			...groups.map((group, index) => ({
				id: group.id,
				label: group.title || `Group ${index + 1}`,
			})),
		],
		[groups],
	);

	const allocated = groups.reduce((sum, group) => sum + group.price, 0);
	const remainder = Math.round((coursePrice - allocated) * 100) / 100;
	const isBalanced = groups.length === 0 || remainder >= -EPSILON;
	const pool = byGroup.get(UNASSIGNED) ?? [];
	const activeModule = activeId
		? sortedModules.find((module) => String(module.id) === activeId)
		: undefined;

	const applyGlobalOrder = useCallback(
		(nextSequence: ICourseModule[]) => {
			const orders = nextSequence.map((module, index) => ({
				id: Number(module.id),
				order: index + 1,
			}));
			const reordered = nextSequence.map((module, index) => ({
				...module,
				order: index + 1,
			}));

			queryClient.setQueryData(
				courseModulesKeys.lists(persona, courseId),
				(old: unknown) => {
					if (!old || typeof old !== "object") return old;
					return { ...(old as object), data: reordered };
				},
			);

			reorderMutation.mutate(orders);
		},
		[courseId, persona, queryClient, reorderMutation],
	);

	const reorderWithinGroup = useCallback(
		(groupId: string, fromIndex: number, toIndex: number) => {
			if (reorderMutation.isPending) return;
			const bucket = byGroup.get(groupId) ?? [];
			if (fromIndex === toIndex) return;
			if (fromIndex < 0 || fromIndex >= bucket.length) return;
			if (toIndex < 0 || toIndex >= bucket.length) return;

			const next = [...sortedModules];
			const from = next.findIndex((m) => m.id === bucket[fromIndex].id);
			const to = next.findIndex((m) => m.id === bucket[toIndex].id);
			if (from === -1 || to === -1) return;

			const [moved] = next.splice(from, 1);
			next.splice(to, 0, moved);
			applyGlobalOrder(next);
		},
		[applyGlobalOrder, byGroup, reorderMutation.isPending, sortedModules],
	);

	const moveModule = useCallback(
		(moduleId: string, targetGroupId: string) => {
			form.setFieldValue("assignment", (prev) => {
				const current = prev[moduleId] ?? UNASSIGNED;
				if (current === targetGroupId) return prev;
				const next = { ...prev };
				if (targetGroupId === UNASSIGNED) delete next[moduleId];
				else next[moduleId] = targetGroupId;
				return next;
			});
		},
		[form],
	);

	function isKnownGroup(groupId: string) {
		return (
			groupId === UNASSIGNED || groups.some((group) => group.id === groupId)
		);
	}

	function handleDragEnd(event: DragEndEvent) {
		setActiveId(null);
		const { active, over } = event;
		if (!over) return;

		const dragged = parseDndId(String(active.id));
		const dropped = parseDndId(String(over.id));
		if (!dragged || dragged.kind !== "module" || !dropped) return;

		const moduleId = dragged.id;
		const sourceGroup = assignment[moduleId] ?? UNASSIGNED;

		if (dropped.kind === "group") {
			if (!isKnownGroup(dropped.id)) return;
			moveModule(moduleId, dropped.id);
			return;
		}

		if (dropped.id === moduleId) return;
		const targetGroup = assignment[dropped.id] ?? UNASSIGNED;
		if (targetGroup !== sourceGroup) {
			if (!isKnownGroup(targetGroup)) return;
			moveModule(moduleId, targetGroup);
			return;
		}

		const bucket = byGroup.get(sourceGroup) ?? [];
		reorderWithinGroup(
			sourceGroup,
			bucket.findIndex((module) => String(module.id) === moduleId),
			bucket.findIndex((module) => String(module.id) === dropped.id),
		);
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

	function splitEvenly() {
		if (groups.length === 0) return;
		const totalCents = Math.round(coursePrice * 100);
		const baseCents = Math.floor(totalCents / groups.length);
		let leftoverCents = totalCents - baseCents * groups.length;

		form.setFieldValue("groups", (prev) =>
			prev.map((group) => {
				const cents = baseCents + (leftoverCents > 0 ? 1 : 0);
				if (leftoverCents > 0) leftoverCents--;
				return { ...group, price: cents / 100 };
			}),
		);
	}

	function handleSave() {
		if (!isDirty) {
			toast.info("No changes to save.");
			return;
		}
		form.handleSubmit();
	}

	useImperativeHandle(ref, () => ({ save: handleSave }));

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
				<DndContext
					sensors={sensors}
					collisionDetection={collisionDetection}
					measuring={{ droppable: { strategy: MeasuringStrategy.Always } }}
					onDragStart={(event: DragStartEvent) => {
						const dragged = parseDndId(String(event.active.id));
						setActiveId(dragged?.kind === "module" ? dragged.id : null);
					}}
					onDragCancel={() => setActiveId(null)}
					onDragEnd={handleDragEnd}
				>
					<div className="grid min-h-0 flex-1 auto-rows-fr grid-cols-[repeat(auto-fill,minmax(180px,1fr))] gap-2 overflow-y-auto pb-1">
						<GroupColumn
							id={UNASSIGNED}
							isPool
							modules={pool}
							targets={targets}
							onMoveModule={moveModule}
							onReorderModule={(fromIndex, toIndex) =>
								reorderWithinGroup(UNASSIGNED, fromIndex, toIndex)
							}
							isReorderPending={reorderMutation.isPending}
						/>
						{groups.map((group, index) => (
							<GroupColumn
								key={group.id}
								id={group.id}
								title={group.title}
								accentIndex={index}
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
								targets={targets}
								onMoveModule={moveModule}
								onReorderModule={(fromIndex, toIndex) =>
									reorderWithinGroup(group.id, fromIndex, toIndex)
								}
								isReorderPending={reorderMutation.isPending}
							/>
						))}
						<Button
							type="button"
							variant="outline"
							className="h-full min-h-24 w-full flex-col gap-1 border-dashed"
							onClick={addGroup}
						>
							<PlusIcon className="size-4" />
							Add group
						</Button>
					</div>

					<DragOverlay dropAnimation={null}>
						{activeModule && <ModuleChip module={activeModule} isOverlay />}
					</DragOverlay>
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
								<Button
									type="button"
									variant="outline"
									size="sm"
									onClick={splitEvenly}
								>
									Split evenly
								</Button>
							</>
						)}
					</span>
				</Item>
			</div>
		</form.AppForm>
	);
});
