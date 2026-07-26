import { formatMoney } from "#/lib/format";
import { cn } from "#/lib/utils";
import { fromMinor, percentOfTarget } from "./money";
import { priceSplitBg, priceSplitStroke } from "./palette";

export interface PriceSplitSegment {
	id: string;
	label: string;
	minor: number;
}

const SIZE = 200;
const CENTER = SIZE / 2;
const RADIUS = 80;
const STROKE_WIDTH = 28;
const GAP_DEGREES = 3;

function polarPoint(angleDeg: number) {
	const rad = ((angleDeg - 90) * Math.PI) / 180;
	return {
		x: CENTER + RADIUS * Math.cos(rad),
		y: CENTER + RADIUS * Math.sin(rad),
	};
}

function arcPath(startDeg: number, endDeg: number) {
	const start = polarPoint(endDeg);
	const end = polarPoint(startDeg);
	const largeArc = endDeg - startDeg > 180 ? 1 : 0;
	return `M ${start.x} ${start.y} A ${RADIUS} ${RADIUS} 0 ${largeArc} 0 ${end.x} ${end.y}`;
}

export function PriceSplitDonut({
	segments,
	targetMinor,
}: {
	segments: PriceSplitSegment[];
	targetMinor: number;
}) {
	let angle = 0;
	const arcs = segments
		.map((segment, i) => {
			const pct = percentOfTarget(segment.minor, targetMinor);
			if (pct <= 0) return null;
			const sweep = (pct / 100) * 360;
			const startDeg = angle;
			const endDeg = angle + Math.max(0, sweep - GAP_DEGREES);
			angle += sweep;
			return { segment, i, pct, startDeg, endDeg };
		})
		.filter((a) => a !== null);

	return (
		<div className="flex flex-col items-center gap-4">
			<div className="relative" style={{ width: SIZE, height: SIZE }}>
				<svg
					viewBox={`0 0 ${SIZE} ${SIZE}`}
					className="size-full"
					role="img"
					aria-label="Price split across live classes"
				>
					<circle
						cx={CENTER}
						cy={CENTER}
						r={RADIUS}
						fill="none"
						strokeWidth={STROKE_WIDTH}
						className="stroke-muted"
					/>
					{arcs.map(({ segment, i, startDeg, endDeg }) => (
						<path
							key={segment.id}
							d={arcPath(startDeg, endDeg)}
							fill="none"
							strokeWidth={STROKE_WIDTH}
							strokeLinecap="round"
							className={priceSplitStroke(i)}
						/>
					))}
				</svg>
				<div className="absolute inset-0 flex flex-col items-center justify-center">
					<span className="text-2xl font-bold tabular-nums">
						{formatMoney(fromMinor(targetMinor))}
					</span>
					<span className="text-xs text-muted-foreground">course price</span>
				</div>
			</div>

			<div className="grid w-full grid-cols-1 gap-x-4 gap-y-1.5 sm:grid-cols-2">
				{segments.map((segment, i) => {
					const pct = percentOfTarget(segment.minor, targetMinor);
					return (
						<div
							key={segment.id}
							className="flex items-center justify-between gap-2 text-xs"
						>
							<span className="flex min-w-0 items-center gap-1.5">
								<span
									className={cn(
										"size-2 shrink-0 rounded-full",
										priceSplitBg(i),
									)}
								/>
								<span className="truncate">{segment.label}</span>
							</span>
							<span className="shrink-0 tabular-nums text-muted-foreground">
								{formatMoney(fromMinor(segment.minor))} · {pct}%
							</span>
						</div>
					);
				})}
			</div>
		</div>
	);
}
