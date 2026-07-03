import type { ReactNode } from "react";
import { FeatureLoadingArt, LoadingArt } from "#/components/shared/empty-state-art";
import { cn } from "#/lib/utils";

interface LoadingStateProps {
  className?: string;
  /** Feature-specific glyph (see `featureGlyphs`); falls back to the generic loading art when omitted. */
  glyph?: ReactNode;
  label?: string;
  text?: string;
}

export function LoadingState({
  className,
  glyph,
  label = "Loading",
  text = "Loading...",
}: LoadingStateProps) {
  return (
    <div
      className={cn(
        "flex h-full min-h-50 w-full flex-col items-center justify-center gap-2",
        className,
      )}
    >
      {glyph ? (
        <FeatureLoadingArt glyph={glyph} label={label} className="w-28" />
      ) : (
        <LoadingArt className="w-28" />
      )}
      <p className="text-sm text-muted-foreground">{text}</p>
    </div>
  );
}
