import { ArrowBigUpIcon } from "lucide-react";
import { Button } from "#/components/ui/button";
import { cn } from "#/lib/utils";

export function VoteButton({
	count,
	hasUpvoted,
	disabled,
	onToggle,
}: {
	count: number;
	hasUpvoted: boolean;
	disabled?: boolean;
	onToggle: (next: boolean) => void;
}) {
	return (
		<Button
			type="button"
			size="sm"
			variant={hasUpvoted ? "secondary" : "ghost"}
			aria-pressed={hasUpvoted}
			aria-label={hasUpvoted ? "Remove upvote" : "Upvote"}
			disabled={disabled}
			onClick={() => onToggle(!hasUpvoted)}
			className={cn("gap-1 px-2", hasUpvoted && "text-primary")}
		>
			<ArrowBigUpIcon className={cn(hasUpvoted && "fill-current")} />
			<span className="tabular-nums">{count}</span>
		</Button>
	);
}
