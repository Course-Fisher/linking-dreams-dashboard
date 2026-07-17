import type { LucideIcon } from "lucide-react";
import { useId } from "react";
import {
	Area,
	AreaChart,
	Bar,
	BarChart,
	CartesianGrid,
	XAxis,
} from "recharts";
import { EmptyState } from "#/components/shared/empty-state";
import { GenericEmptyArt, ProgressEmptyArt } from "#/components/shared/empty-state-art";
import {
	type StatTrend,
	TrendBadge,
} from "#/components/shared/stat-card";
import {
	Card,
	CardAction,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "#/components/ui/card";
import {
	type ChartConfig,
	ChartContainer,
	ChartTooltip,
	ChartTooltipContent,
} from "#/components/ui/chart";
import { usePrefersReducedMotion } from "#/hooks/use-prefers-reduced-motion";
import { formatNumber } from "#/lib/format";
import { cn } from "#/lib/utils";

export interface ChartPoint {
	label: string;
	value: number;
}

interface BaseChartProps {
	title: string;
	description: string;
	icon: LucideIcon;
	data: ChartPoint[];
	/** Formats values in the header total and tooltip. */
	valueFormat?: (n: number) => string;
	/** CSS var for the series color, e.g. "--chart-1". */
	colorVar?: string;
	/** Optional delta badge shown beside the header total. */
	delta?: StatTrend;
	/** How the header number is derived from `data` — "sum" (default, e.g. revenue/counts) or "avg" (e.g. percentages, where summing is meaningless). */
	aggregate?: "sum" | "avg";
	/** Use a viewport-relative height (`60vh`) instead of filling the parent card
	 * — for a chart that's the sole content of a dialog. `vh` resolves against the
	 * viewport regardless of ancestor height, unlike the default flex-fill, which
	 * recharts' `ResponsiveContainer` needs a resolved ancestor height to size. */
	fill?: boolean;
}

const defaultFormat = (n: number) => formatNumber(n);

function ChartFrame({
	title,
	description,
	icon: Icon,
	total,
	delta,
	valueFormat = defaultFormat,
	children,
	empty,
}: {
	title: string;
	description: string;
	icon: LucideIcon;
	total: number;
	delta?: StatTrend;
	valueFormat?: (n: number) => string;
	children: React.ReactNode;
	empty?: boolean;
}) {
	return (
		<Card className="h-full">
			<CardHeader>
				<CardTitle className="flex items-center gap-2">
					<Icon className="size-4 text-muted-foreground" />
					{title}
				</CardTitle>
				<CardDescription>{description}</CardDescription>
				{!empty && (
					<CardAction className="text-right">
						<div className="text-xl font-bold tracking-tight tabular-nums">
							{valueFormat(total)}
						</div>
						{delta && <TrendBadge trend={delta} className="mt-1" />}
					</CardAction>
				)}
			</CardHeader>
			<CardContent className="flex min-h-0 flex-1 flex-col">{children}</CardContent>
		</Card>
	);
}

/**
 * Trend chart as a gradient area with a light stroke — reads as "movement over
 * time" more clearly than a bare line. Header carries an icon, the running
 * total, and an optional delta. Entrance animation respects reduced motion.
 */
export function TrendAreaChart({
	title,
	description,
	icon,
	data,
	valueFormat = defaultFormat,
	colorVar = "--chart-1",
	delta,
}: BaseChartProps) {
	const reduced = usePrefersReducedMotion();
	const gradientId = useId();
	const total = data.reduce((acc, d) => acc + d.value, 0);

	const config = {
		value: { label: title, color: `var(${colorVar})` },
	} satisfies ChartConfig;

	return (
		<ChartFrame
			title={title}
			description={description}
			icon={icon}
			total={total}
			delta={delta}
			valueFormat={valueFormat}
			empty={data.length === 0}
		>
			{data.length === 0 ? (
				<EmptyState
					className="py-8"
					art={<ProgressEmptyArt className="w-32" />}
					title="No data yet — it'll appear here as activity comes in."
				/>
			) : (
				<ChartContainer
						config={config}
						className="aspect-auto min-h-60 w-full flex-1"
						role="img"
						aria-label={`${title}: ${valueFormat(total)} total across ${data.length} points`}
					>
					<AreaChart
						accessibilityLayer
						data={data}
						margin={{ left: 12, right: 12, top: 8 }}
					>
						<defs>
							<linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
								<stop
									offset="5%"
									stopColor="var(--color-value)"
									stopOpacity={0.35}
								/>
								<stop
									offset="95%"
									stopColor="var(--color-value)"
									stopOpacity={0}
								/>
							</linearGradient>
						</defs>
						<CartesianGrid vertical={false} strokeDasharray="3 3" />
						<XAxis
							dataKey="label"
							tickLine={false}
							axisLine={false}
							tickMargin={8}
							minTickGap={32}
						/>
						<ChartTooltip
							content={
								<ChartTooltipContent
									className="w-37.5"
									formatter={(value) => valueFormat(Number(value))}
								/>
							}
						/>
						<Area
							dataKey="value"
							type="monotone"
							stroke="var(--color-value)"
							strokeWidth={2}
							fill={`url(#${gradientId})`}
							dot={false}
							isAnimationActive={!reduced}
							animationDuration={800}
						/>
					</AreaChart>
				</ChartContainer>
			)}
		</ChartFrame>
	);
}

/**
 * Category comparison as vertical bars with a soft top-down gradient and
 * rounded caps. Same header treatment as the area chart for a consistent
 * dashboard rhythm.
 */
export function CategoryBarChart({
	title,
	description,
	icon,
	data,
	valueFormat = defaultFormat,
	colorVar = "--chart-2",
	delta,
	aggregate = "sum",
	fill,
}: BaseChartProps) {
	const reduced = usePrefersReducedMotion();
	const gradientId = useId();
	const sum = data.reduce((acc, d) => acc + d.value, 0);
	const total = aggregate === "avg" && data.length > 0
		? Math.round(sum / data.length)
		: sum;

	const config = {
		value: { label: title, color: `var(${colorVar})` },
	} satisfies ChartConfig;

	return (
		<ChartFrame
			title={title}
			description={description}
			icon={icon}
			total={total}
			delta={delta}
			valueFormat={valueFormat}
			empty={data.length === 0}
		>
			{data.length === 0 ? (
				<EmptyState
					className="py-8"
					art={<GenericEmptyArt className="w-32" />}
					title="No data yet — breakdown will appear once there's activity."
				/>
			) : (
				<ChartContainer
						config={config}
						className={cn(
							"aspect-auto w-full",
							fill ? "h-[60vh]" : "min-h-60 flex-1",
						)}
						role="img"
						aria-label={`${title}: ${valueFormat(total)} total across ${data.length} points`}
					>
					<BarChart
						accessibilityLayer
						data={data}
						margin={{ left: 12, right: 12, top: 8 }}
					>
						<defs>
							<linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
								<stop
									offset="0%"
									stopColor="var(--color-value)"
									stopOpacity={0.95}
								/>
								<stop
									offset="100%"
									stopColor="var(--color-value)"
									stopOpacity={0.5}
								/>
							</linearGradient>
						</defs>
						<CartesianGrid vertical={false} strokeDasharray="3 3" />
						<XAxis
							dataKey="label"
							tickLine={false}
							axisLine={false}
							tickMargin={8}
							minTickGap={16}
							angle={-20}
							textAnchor="end"
							height={60}
							tickFormatter={(v: string) =>
								v.length > 14 ? `${v.slice(0, 14)}…` : v
							}
						/>
						<ChartTooltip
							content={
								<ChartTooltipContent
									className="w-37.5"
									formatter={(value) => valueFormat(Number(value))}
								/>
							}
						/>
						<Bar
							dataKey="value"
							fill={`url(#${gradientId})`}
							radius={[6, 6, 0, 0]}
							isAnimationActive={!reduced}
							animationDuration={800}
						/>
					</BarChart>
				</ChartContainer>
			)}
		</ChartFrame>
	);
}
