import { Label, Pie, PieChart } from "recharts";
import {
	type ChartConfig,
	ChartContainer,
	ChartLegend,
	ChartLegendContent,
	ChartTooltip,
	ChartTooltipContent,
} from "#/components/ui/chart";
import { formatMoney } from "#/lib/format";
import { fromMinor, percentOfTarget } from "./money";
import { priceSplitColorVar } from "./palette";

export interface PriceSplitSegment {
	id: string;
	label: string;
	minor: number;
	isOffer?: boolean;
}

export function PriceSplitDonut({
	segments,
	targetMinor,
}: {
	segments: PriceSplitSegment[];
	targetMinor: number;
}) {
	const offers = segments.filter((segment) => segment.isOffer);
	const visible = segments.filter(
		(segment) => !segment.isOffer && segment.minor > 0,
	);

	const chartConfig = Object.fromEntries(
		visible.map((segment, i) => [
			segment.id,
			{ label: segment.label, color: priceSplitColorVar(i) },
		]),
	) satisfies ChartConfig;

	const chartData = visible.map((segment) => ({
		id: segment.id,
		fill: `var(--color-${segment.id})`,
		value: segment.minor,
	}));

	const offersList = offers.length > 0 && (
		<div className="flex flex-wrap items-center justify-center gap-1.5">
			<span className="text-xs text-muted-foreground">
				Offers (not priced):
			</span>
			{offers.map((segment) => (
				<span
					key={segment.id}
					className="rounded-full border border-dashed border-amber-400/60 bg-amber-100/60 px-2 py-0.5 text-xs text-amber-800 dark:bg-amber-900/40 dark:text-amber-200"
				>
					{segment.label}
				</span>
			))}
		</div>
	);

	if (visible.length === 0) {
		return (
			<div className="flex flex-col gap-3">
				<p className="flex flex-1 items-center justify-center py-12 text-sm text-muted-foreground">
					Nothing priced yet.
				</p>
				{offersList}
			</div>
		);
	}

	return (
		<div className="flex flex-col gap-3">
			<ChartContainer
				config={chartConfig}
				className="mx-auto aspect-square max-h-[320px] w-full"
			>
				<PieChart>
					<ChartTooltip
						cursor={false}
						content={
							<ChartTooltipContent
								hideLabel
								formatter={(value, name) => {
									const minor = Number(value);
									const pct = percentOfTarget(minor, targetMinor);
									const label =
										chartConfig[String(name)]?.label ?? String(name);
									return `${label}, ${formatMoney(fromMinor(minor))} (${pct}%)`;
								}}
							/>
						}
					/>
					<Pie
						data={chartData}
						dataKey="value"
						nameKey="id"
						innerRadius={60}
						outerRadius={90}
						strokeWidth={3}
						paddingAngle={visible.length > 1 ? 2 : 0}
					>
						<Label
							content={({ viewBox }) => {
								if (!viewBox || !("cx" in viewBox) || !("cy" in viewBox)) {
									return null;
								}
								return (
									<text
										x={viewBox.cx}
										y={viewBox.cy}
										textAnchor="middle"
										dominantBaseline="middle"
									>
										<tspan
											x={viewBox.cx}
											y={viewBox.cy}
											className="fill-foreground text-2xl font-bold tabular-nums"
										>
											{formatMoney(fromMinor(targetMinor))}
										</tspan>
										<tspan
											x={viewBox.cx}
											y={(viewBox.cy ?? 0) + 20}
											className="fill-muted-foreground text-xs"
										>
											course price
										</tspan>
									</text>
								);
							}}
						/>
					</Pie>
					<ChartLegend
						content={<ChartLegendContent nameKey="id" />}
						verticalAlign="bottom"
						className="flex-wrap"
					/>
				</PieChart>
			</ChartContainer>
			{offersList}
		</div>
	);
}
