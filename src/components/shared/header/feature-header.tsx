import type { ReactNode } from "react";

interface FeatureHeaderProps {
  title: string;
  description: string;
  children?: ReactNode;
}

export function FeatureHeader({
  title,
  description,
  children,
}: FeatureHeaderProps) {
  return (
    <div className="flex items-center justify-between gap-4 pb-4">
      <div className="flex flex-col gap-1">
        <h2 className="text-2xl font-bold tracking-tight">{title}</h2>
        <p className="text-sm text-muted-foreground">{description}</p>
      </div>
      <div className="flex items-center gap-2">{children}</div>
    </div>
  );
}
