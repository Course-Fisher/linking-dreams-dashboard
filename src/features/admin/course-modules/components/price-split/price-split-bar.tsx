import {
	Tooltip,
	TooltipContent,
	TooltipProvider,
	TooltipTrigger,
} from "#/components/ui/tooltip";
import { formatMoney } from "#/lib/format";
import { cn } from "#/lib/utils";
import { fromMinor, percentOfTarget } from "./money";

const PALETTE = [
	"bg-primary",
	"bg-blue-500",
	"bg-emerald-500",
	"bg-amber-500",
	"bg-violet-500",
	"bg-rose-500",
] as const;

export interface PriceSplitSegment {
	id: string;
	label: string;
	minor: number;
}

export function PriceSplitBar({
	segments,
	targetMinor,
}: {
	segments: PriceSplitSegment[];
	targetMinor: number;
}) {
	const allocatedMinor = segments.reduce((sum, s) => sum + s.minor, 0);
	const remainderMinor = Math.max(0, targetMinor - allocatedMinor);

	return (
		<TooltipProvider delayDuration={150}>
			<div className="flex flex-col gap-2">
				<div className="flex h-3 w-full overflow-hidden rounded-full bg-muted">
					{segments.map((segment, i) => {
						const pct = percentOfTarget(segment.minor, targetMinor);
						if (pct <= 0) return null;
						return (
							<Tooltip key={segment.id}>
								<TooltipTrigger asChild>
									<div
										style={{ width: `${pct}%` }}
										className={cn(
											"h-full first:rounded-l-full last:rounded-r-full",
											PALETTE[i % PALETTE.length],
										)}
									/>
								</TooltipTrigger>
								<TooltipContent>
									{segment.label}, {formatMoney(fromMinor(segment.minor))} (
									{pct}%)
								</TooltipContent>
							</Tooltip>
						);
					})}
					{remainderMinor > 0 && (
						<div
							style={{
								width: `${percentOfTarget(remainderMinor, targetMinor)}%`,
							}}
							className="h-full bg-transparent"
						/>
					)}
				</div>

				<div className="flex flex-wrap gap-x-3 gap-y-1 text-xs text-muted-foreground">
					{segments.map((segment, i) => (
						<span key={segment.id} className="flex items-center gap-1.5">
							<span
								className={cn(
									"size-2 shrink-0 rounded-full",
									PALETTE[i % PALETTE.length],
								)}
							/>
							<span className="truncate">{segment.label}</span>
						</span>
					))}
				</div>
			</div>
		</TooltipProvider>
	);
}
