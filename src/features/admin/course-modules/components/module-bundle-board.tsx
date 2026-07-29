"use client";

import {
  DndContext,
  type DragEndEvent,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import { useStore } from "@tanstack/react-form";
import { PlusIcon } from "lucide-react";
import { useEffect, useMemo, useRef } from "react";
import { z } from "zod";
import { useAppForm } from "#/components/form";
import { EmptyState } from "#/components/shared/empty-state";
import { Badge } from "#/components/ui/badge";
import { Button } from "#/components/ui/button";
import { Item } from "#/components/ui/item";
import { Spinner } from "#/components/ui/spinner";
import { useSetModuleBundles } from "#/features/shared/course-modules/mutations";
import type { IBundleGroupPayload } from "#/features/shared/course-modules/services";
import type {
  ICourseModule,
  IModuleBundle,
} from "#/features/shared/course-modules/types";
import { BundleEmptyArt } from "#/features/shared/courses/components/course-illustrations";
import { formatMoney } from "#/lib/format";
import { BundleLegend } from "./module-bundle-board/legend";
import { GroupColumn } from "./module-bundle-board/group-column";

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
  const hasInitialized = useRef(false);

  useEffect(() => {
    if (!hasInitialized.current) {
      hasInitialized.current = true;
      return;
    }
    if (mutation.isPending) return;

    const timeout = window.setTimeout(() => {
      form.handleSubmit();
    }, 450);

    return () => window.clearTimeout(timeout);
  }, [assignment, groups, form, mutation.isPending]);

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
          <div className="grid min-h-0 flex-1 auto-rows-fr grid-cols-[repeat(auto-fill,minmax(180px,1fr))] gap-2 overflow-y-auto pb-1">
            <GroupColumn id={UNASSIGNED} isPool modules={pool} />
            {groups.map((group, index) => (
              <GroupColumn
                key={group.id}
                id={group.id}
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

        <BundleLegend groups={groups} />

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

        <div className="flex items-center justify-end gap-2 text-xs text-muted-foreground">
          {mutation.isPending ? (
            <span className="flex items-center gap-1 text-primary">
              <Spinner />
              Saving…
            </span>
          ) : (
            <span>Changes save automatically after edits or drag drops.</span>
          )}
        </div>
      </div>
    </form.AppForm>
  );
}
