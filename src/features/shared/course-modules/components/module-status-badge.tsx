import { Badge } from "#/components/ui/badge";
import type { ModuleStatus } from "#/features/shared/course-modules/types";

const STATUS_VARIANT: Record<
	ModuleStatus,
	"default" | "outline" | "secondary" | "destructive"
> = {
	draft: "outline",
	scheduled: "secondary",
	live: "default",
	completed: "secondary",
	cancelled: "destructive",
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
