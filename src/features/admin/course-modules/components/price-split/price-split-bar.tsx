import {
	Tooltip,
	TooltipContent,
	TooltipProvider,
	TooltipTrigger,
} from "#/components/ui/tooltip";
import { formatMoney } from "#/lib/format";
import { cn } from "#/lib/utils";
import { fromMinor, percentOfTarget } from "./money";
import { priceSplitFill } from "./palette";

export interface PriceSplitSegment {
	id: string;
	label: string;
	minor: number;
	isOffer?: boolean;
}

const VIEW_WIDTH = 1000;
const BAR_HEIGHT = 16;
const GAP = 3;
const RADIUS = 4;

export function PriceSplitBar({
	segments,
	targetMinor,
}: {
	segments: PriceSplitSegment[];
	targetMinor: number;
}) {
	const offers = segments.filter((segment) => segment.isOffer);

	let cursor = 0;
	const bars = segments
		.filter((segment) => !segment.isOffer)
		.map((segment, i) => {
			const pct = percentOfTarget(segment.minor, targetMinor);
			if (pct <= 0) return null;
			const width = Math.max(0, (pct / 100) * VIEW_WIDTH - GAP);
			const x = cursor;
			cursor += (pct / 100) * VIEW_WIDTH;
			return { segment, i, x, width, pct };
		})
		.filter((b) => b !== null);

	return (
		<TooltipProvider delayDuration={150}>
			<div className="flex flex-col gap-2">
				<svg
					viewBox={`0 0 ${VIEW_WIDTH} ${BAR_HEIGHT}`}
					preserveAspectRatio="none"
					className="h-4 w-full overflow-hidden rounded-full bg-muted"
					role="img"
					aria-label="Price split across live classes"
				>
					{bars.map(({ segment, i, x, width, pct }) => (
						<Tooltip key={segment.id}>
							<TooltipTrigger asChild>
								<rect
									x={x}
									y={0}
									width={width}
									height={BAR_HEIGHT}
									rx={RADIUS}
									className={cn(priceSplitFill(i), "cursor-default")}
								/>
							</TooltipTrigger>
							<TooltipContent>
								{segment.label}, {formatMoney(fromMinor(segment.minor))} ({pct}
								%)
							</TooltipContent>
						</Tooltip>
					))}
				</svg>
				{offers.length > 0 && (
					<div className="flex flex-wrap items-center gap-1.5">
						<span className="text-[0.65rem] text-muted-foreground">
							Offers (not priced):
						</span>
						{offers.map((segment) => (
							<span
								key={segment.id}
								className="rounded-full border border-dashed border-amber-400/60 bg-amber-100/60 px-1.5 py-0.5 text-[0.65rem] text-amber-800 dark:bg-amber-900/40 dark:text-amber-200"
							>
								{segment.label}
							</span>
						))}
					</div>
				)}
			</div>
		</TooltipProvider>
	);
}
