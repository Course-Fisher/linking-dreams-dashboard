import { cn } from "#/lib/utils";
import { Spinner } from "#/components/ui/spinner";

export function LoadingState() {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center gap-2 h-full w-full min-h-[200px]",
      )}
    >
      <Spinner className="size-8 text-primary" />
      <p className="text-sm text-muted-foreground animate-pulse">Loading...</p>
    </div>
  );
}
