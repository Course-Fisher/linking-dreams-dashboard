import { Badge } from "#/components/ui/badge";
import { Item } from "#/components/ui/item";
import { Progress } from "#/components/ui/progress";
import { formatMoney } from "#/lib/format";
import { cn } from "#/lib/utils";
import { fromMinor } from "./money";

export function AllocationSummary({
	targetMinor,
	allocatedMinor,
	diffMinor,
}: {
	targetMinor: number;
	allocatedMinor: number;
	diffMinor: number;
}) {
	const isBalanced = diffMinor === 0;
	const isOver = diffMinor > 0;
	const percent =
		targetMinor > 0 ? Math.min(100, (allocatedMinor / targetMinor) * 100) : 0;

	return (
		<div className="flex flex-col gap-2">
			<Progress
				value={percent}
				aria-label="Share of the course price allocated"
				className={cn(
					isOver && "[&_[data-slot=progress-indicator]]:bg-destructive",
				)}
			/>
			<Item variant="muted" className="justify-between border-border">
				<span className="text-xs text-muted-foreground">
					Course price {formatMoney(fromMinor(targetMinor))}
				</span>
				<span className="flex items-center gap-2 text-xs tabular-nums">
					<span className="text-muted-foreground">
						Allocated {formatMoney(fromMinor(allocatedMinor))}
					</span>
					<Badge
						variant={isBalanced ? "success" : isOver ? "danger" : "warning"}
					>
						{isBalanced
							? "Balanced"
							: isOver
								? `${formatMoney(fromMinor(diffMinor))} over`
								: `${formatMoney(fromMinor(-diffMinor))} left`}
					</Badge>
				</span>
			</Item>
		</div>
	);
}
