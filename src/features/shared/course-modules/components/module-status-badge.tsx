import type { ComponentProps } from "react";
import { Badge } from "#/components/ui/badge";
import type { ModuleStatus } from "#/features/shared/course-modules/types";

const STATUS_VARIANT: Record<
	ModuleStatus,
	ComponentProps<typeof Badge>["variant"]
> = {
	draft: "neutral",
	upcoming: "warning",
	scheduled: "info",
	live: "default",
	completed: "success",
	cancelled: "danger",
};

export const MODULE_STATUS_ROW: Record<ModuleStatus, string> = {
	draft:
		"border-muted-foreground/40 bg-linear-to-r from-muted-foreground/20 to-transparent hover:border-muted-foreground/70 hover:from-muted-foreground/30",
	upcoming:
		"border-warning-soft-foreground/40 bg-linear-to-r from-warning-soft to-transparent hover:border-warning-soft-foreground/70 hover:from-warning-soft/80",
	scheduled:
		"border-info-soft-foreground/40 bg-linear-to-r from-info-soft to-transparent hover:border-info-soft-foreground/70 hover:from-info-soft/80",
	live: "border-primary/50 bg-linear-to-r from-primary/25 to-transparent hover:border-primary/80 hover:from-primary/35",
	completed:
		"border-success-soft-foreground/40 bg-linear-to-r from-success-soft to-transparent hover:border-success-soft-foreground/70 hover:from-success-soft/80",
	cancelled:
		"border-danger-soft-foreground/40 bg-linear-to-r from-danger-soft to-transparent hover:border-danger-soft-foreground/70 hover:from-danger-soft/80",
};

export const MODULE_STATUS_MEDIA: Record<ModuleStatus, string> = {
	draft: "border-muted-foreground/40 bg-muted text-muted-foreground",
	upcoming:
		"border-warning-soft-foreground/40 bg-warning-soft text-warning-soft-foreground",
	scheduled:
		"border-info-soft-foreground/40 bg-info-soft text-info-soft-foreground",
	live: "border-primary/50 bg-primary/20 text-primary",
	completed:
		"border-success-soft-foreground/40 bg-success-soft text-success-soft-foreground",
	cancelled:
		"border-danger-soft-foreground/40 bg-danger-soft text-danger-soft-foreground",
};

export function ModuleStatusBadge({ status }: { status: ModuleStatus }) {
	return (
		<Badge variant={STATUS_VARIANT[status]} className="capitalize">
			{status === "live" && (
				<span
					aria-hidden
					className="mr-1 inline-block size-1.5 animate-pulse rounded-full bg-current"
				/>
			)}
			{status}
		</Badge>
	);
}
