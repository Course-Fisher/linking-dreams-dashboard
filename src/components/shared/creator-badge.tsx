import { Badge } from "#/components/ui/badge";
import { cn } from "#/lib/utils";

interface CreatorBadgeProps {
	isAdminCreated?: boolean | null;
}

export function CreatorBadge({ isAdminCreated }: CreatorBadgeProps) {
	if (isAdminCreated === null || isAdminCreated === undefined) return null;

	return (
		<Badge
			variant="outline"
			className={cn(
				"shrink-0 whitespace-nowrap",
				isAdminCreated
					? "border-violet-500/40 bg-violet-500/10 text-violet-700 dark:text-violet-300"
					: "border-sky-500/40 bg-sky-500/10 text-sky-700 dark:text-sky-300",
			)}
		>
			{isAdminCreated ? "Admin" : "Instructor"}
		</Badge>
	);
}