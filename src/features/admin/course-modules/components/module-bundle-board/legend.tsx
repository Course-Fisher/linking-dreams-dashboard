"use client";

function getGroupAccentStyle(index: number) {
  const accentIndex = (index % 8) + 1;
  return {
    backgroundColor: `var(--price-split-${accentIndex}-soft)`,
    borderColor: `var(--price-split-${accentIndex})`,
  } as const;
}

export function BundleLegend({
  groups,
}: {
  groups: Array<{ id: string; title: string }>;
}) {
  return (
    <div className="flex flex-wrap items-center gap-2 rounded-md border border-dashed border-border/70 bg-muted/20 px-2.5 py-1.5">
      <span className="text-[0.7rem] font-medium uppercase tracking-wide text-muted-foreground">
        Legend
      </span>
      <div className="flex flex-wrap gap-2">
        <div className="flex items-center gap-1.5 rounded-full border border-border/70 bg-background/70 px-2 py-1 text-[0.7rem] text-muted-foreground">
          <span className="size-2.5 rounded-full border border-border bg-muted" />
          <span>Unassigned</span>
        </div>
        {groups.map((group, index) => (
          <div
            key={group.id}
            className="flex items-center gap-1.5 rounded-full border border-border/70 bg-background/70 px-2 py-1 text-[0.7rem] text-muted-foreground"
          >
            <span
              className="size-2.5 rounded-full border"
              style={getGroupAccentStyle(index)}
            />
            <span className="max-w-28 truncate">{group.title}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
