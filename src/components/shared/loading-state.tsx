import type { ReactNode } from "react";
import { FeatureLoadingArt, LoadingArt } from "#/components/shared/empty-state-art";
import { cn } from "#/lib/utils";

interface LoadingStateProps {
  className?: string;
  /** Full feature-specific illustration — reuse that feature's own empty-state
   * art component (e.g. `<CategoriesEmptyArt />`) so loading reads as "that
   * feature," not a generic spinner. This is the default for feature pages. */
  art?: ReactNode;
  /** Small ring+icon glyph (see `featureGlyphs`) — reserved for layout-level
   * states (session verification), not feature pages. */
  glyph?: ReactNode;
  label?: string;
  text?: string;
}

export function LoadingState({
  className,
  art,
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
      {art ? (
        <div className="motion-safe:animate-pulse [animation-duration:1.8s]">
          {art}
        </div>
      ) : glyph ? (
        <FeatureLoadingArt glyph={glyph} label={label} className="w-28" />
      ) : (
        <LoadingArt className="w-28" />
      )}
      <p className="text-sm text-muted-foreground">{text}</p>
    </div>
  );
}
