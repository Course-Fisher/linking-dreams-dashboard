"use client";

import { useDroppable } from "@dnd-kit/core";
import { XIcon } from "lucide-react";
import type { ReactNode } from "react";
import { Button } from "#/components/ui/button";
import { cn } from "#/lib/utils";
import type { ICourseModule } from "#/features/shared/course-modules/types";
import { ModuleChip } from "./module-chip";

function getGroupAccentStyle(index: number) {
  const accentIndex = (index % 8) + 1;
  return {
    backgroundColor: `var(--price-split-${accentIndex}-soft)`,
    borderColor: `var(--price-split-${accentIndex})`,
  } as const;
}

export function GroupColumn({
  id,
  isPool,
  accentIndex,
  titleInput,
  priceInput,
  onRemove,
  modules,
}: {
  id: string;
  isPool?: boolean;
  accentIndex?: number;
  titleInput?: ReactNode;
  priceInput?: ReactNode;
  onRemove?: () => void;
  modules: ICourseModule[];
}) {
  const { setNodeRef, isOver } = useDroppable({ id });
  const accentStyle =
    accentIndex === undefined ? undefined : getGroupAccentStyle(accentIndex);

  return (
    <div
      ref={setNodeRef}
      style={accentStyle}
      className={cn(
        "flex h-full min-w-0 flex-col gap-2 rounded-md border bg-muted/20 p-2.5 transition-colors",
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

      <div className="flex min-h-12 flex-1 flex-col gap-1.5">
        {modules.length === 0 ? (
          <p className="rounded-md border border-dashed p-2 text-center text-[0.65rem] text-muted-foreground">
            Drop live classes here
          </p>
        ) : (
          modules.map((module, moduleIndex) => (
            <ModuleChip
              key={module.id}
              module={module}
              accentIndex={accentIndex ?? moduleIndex}
            />
          ))
        )}
      </div>
    </div>
  );
}
