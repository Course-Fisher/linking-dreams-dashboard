import { Link, type LinkProps } from "@tanstack/react-router";
import {
	ArrowDownRight,
	ArrowUpRight,
	type LucideIcon,
} from "lucide-react";
import { useEffect, useId, useState } from "react";
import { Skeleton } from "#/components/ui/skeleton";
import { usePrefersReducedMotion } from "#/hooks/use-prefers-reduced-motion";
import { formatNumber } from "#/lib/format";
import { cn } from "#/lib/utils";

export interface StatTrend {
	value: number;
	label?: string;
}

export type StatTone = "primary" | "teal" | "violet" | "amber" | "emerald";

const toneIconClasses: Record<StatTone, string> = {
	primary: "bg-primary/10 text-primary group-hover:bg-primary/15 group-hover:text-primary",
	teal: "bg-chart-2/10 text-chart-2 group-hover:bg-chart-2/15 group-hover:text-chart-2",
	violet: "bg-chart-3/10 text-chart-3 group-hover:bg-chart-3/15 group-hover:text-chart-3",
	amber: "bg-warning/15 text-warning group-hover:bg-warning/20 group-hover:text-warning",
	emerald: "bg-success/10 text-success group-hover:bg-success/15 group-hover:text-success",
};

const toneRailClasses: Record<StatTone, string> = {
	primary: "bg-primary/40 group-hover:bg-primary",
	teal: "bg-chart-2/40 group-hover:bg-chart-2",
	violet: "bg-chart-3/40 group-hover:bg-chart-3",
	amber: "bg-warning/50 group-hover:bg-warning",
	emerald: "bg-success/40 group-hover:bg-success",
};

const toneTextClasses: Record<StatTone, string> = {
	primary: "text-primary",
	teal: "text-chart-2",
	violet: "text-chart-3",
	amber: "text-warning",
	emerald: "text-success",
};

interface StatCardProps {
	label: string;
	value: number;
	icon: LucideIcon;
	format?: (n: number) => string;
	hint?: string;
	trend?: StatTrend;
	series?: number[];
	link?: Pick<LinkProps, "to" | "search">;
	linkLabel?: string;
	urgent?: boolean;
	tone?: StatTone;
	className?: string;
	style?: React.CSSProperties;
}

function useCountUp(target: number, duration = 900) {
	const reduced = usePrefersReducedMotion();
	const animate = !reduced && Number.isFinite(target) && target !== 0;
	const [display, setDisplay] = useState(animate ? 0 : target);

	useEffect(() => {
		if (!animate) {
			setDisplay(target);
			return;
		}
		let raf = 0;
		let startTs = 0;
		const tick = (ts: number) => {
			if (!startTs) startTs = ts;
			const p = Math.min((ts - startTs) / duration, 1);
			const eased = 1 - (1 - p) ** 3;
			setDisplay(target * eased);
			if (p < 1) raf = requestAnimationFrame(tick);
			else setDisplay(target);
		};
		raf = requestAnimationFrame(tick);
		return () => cancelAnimationFrame(raf);
	}, [target, duration, animate]);

	return display;
}

export function TrendBadge({
	trend,
	className,
}: {
	trend: StatTrend;
	className?: string;
}) {
	const dir = trend.value > 0 ? "up" : trend.value < 0 ? "down" : "flat";
	return (
		<span
			className={cn(
				"inline-flex items-center gap-0.5 rounded-full px-1.5 py-0.5 text-xs font-medium tabular-nums",
				dir === "up" && "bg-success/10 text-success",
				dir === "down" && "bg-destructive/10 text-destructive",
				dir === "flat" && "bg-muted text-muted-foreground",
				className,
			)}
		>
			{dir === "up" && <ArrowUpRight className="size-3" />}
			{dir === "down" && <ArrowDownRight className="size-3" />}
			{dir === "up" ? "+" : ""}
			{trend.value}%
		</span>
	);
}

function Sparkline({ data }: { data: number[] }) {
	const id = useId();
	if (data.length < 2) return null;

	const w = 100;
	const h = 32;
	const max = Math.max(...data);
	const min = Math.min(...data);
	const range = max - min || 1;
	const pts = data.map((d, i) => {
		const x = (i / (data.length - 1)) * w;
		const y = h - ((d - min) / range) * h;
		return `${x.toFixed(2)},${y.toFixed(2)}`;
	});
	const line = pts.map((p, i) => `${i === 0 ? "M" : "L"}${p}`).join(" ");
	const area = `${line} L${w},${h} L0,${h} Z`;

	return (
		<svg
			viewBox={`0 0 ${w} ${h}`}
			preserveAspectRatio="none"
			aria-hidden="true"
			className="h-full w-full"
		>
			<defs>
				<linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
					<stop offset="0%" stopColor="currentColor" stopOpacity={0.35} />
					<stop offset="100%" stopColor="currentColor" stopOpacity={0} />
				</linearGradient>
			</defs>
			<path d={area} fill={`url(#${id})`} />
			<path
				d={line}
				fill="none"
				stroke="currentColor"
				strokeWidth={2}
				strokeLinecap="round"
				strokeLinejoin="round"
				vectorEffect="non-scaling-stroke"
				pathLength={1}
				style={{ strokeDasharray: 1 }}
				className="motion-safe:animate-[spark-draw_1.1s_ease-out]"
			/>
		</svg>
	);
}

export function StatCard({
	label,
	value,
	icon: Icon,
	format,
	hint,
	trend,
	series,
	link,
	linkLabel,
	urgent,
	tone = "primary",
	className,
	style,
}: StatCardProps) {
	const animated = useCountUp(value);
	const shown = Math.round(animated);
	const isUrgent = urgent === true && value > 0;

	const Wrapper = link ? Link : "div";

	return (
		<Wrapper
			{...(link ?? {})}
			style={style}
			aria-label={link ? `${label}: ${linkLabel ?? "show all"}` : undefined}
			className={cn(
				"group relative flex flex-col gap-1 overflow-hidden rounded-xl border bg-card p-4 pl-5 transition-all",
				link &&
					"hover:-translate-y-px hover:border-primary/40 hover:shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
				isUrgent && "border-warning/40 bg-warning/[0.04] hover:border-warning/60",
				className,
			)}
		>
			<span
				aria-hidden="true"
				className={cn(
					"absolute inset-y-0 left-0 w-1 transition-colors",
					isUrgent ? "bg-warning" : toneRailClasses[tone],
				)}
			/>

			{series && series.length > 1 && (
				<div className="pointer-events-none absolute inset-x-0 bottom-0 h-12 text-primary opacity-[0.14]">
					<Sparkline data={series} />
				</div>
			)}

			<div className="relative z-10 mb-1 flex items-start justify-between gap-2">
				<span
					className={cn(
						"flex size-8 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground transition-colors",
						isUrgent
							? "bg-warning/15 text-warning group-hover:bg-warning/20 group-hover:text-warning"
							: toneIconClasses[tone],
					)}
				>
					<Icon className="size-4" />
				</span>
				{link && (
					<ArrowUpRight
						aria-hidden="true"
						className={cn(
							"size-4 shrink-0 text-muted-foreground/50 transition-all group-hover:-translate-y-px group-hover:translate-x-px",
							isUrgent ? "group-hover:text-warning" : toneTextClasses[tone],
						)}
					/>
				)}
			</div>

			<span className="relative z-10 truncate text-xl font-bold leading-none tracking-tight tabular-nums sm:text-2xl lg:text-3xl">
				{format ? format(shown) : formatNumber(shown)}
			</span>

			<span className="relative z-10 text-[11px] font-medium uppercase tracking-wide text-muted-foreground sm:text-xs">
				{label}
			</span>

			{(trend || hint) && (
				<div className="relative z-10 mt-auto flex flex-wrap items-center gap-x-2 gap-y-1 pt-2 text-xs">
					{trend && <TrendBadge trend={trend} />}
					{(trend?.label ?? hint) && (
						<span
							className={cn(
								"text-muted-foreground",
								isUrgent && "font-medium text-warning-soft-foreground",
							)}
						>
							{trend?.label ?? hint}
						</span>
					)}
				</div>
			)}
		</Wrapper>
	);
}

export function StatCardSkeleton() {
	return (
		<div className="flex flex-col gap-1 rounded-xl border bg-card p-4 pl-5">
			<Skeleton className="mb-1 size-8 rounded-lg" />
			<Skeleton className="h-8 w-20" />
			<Skeleton className="h-3.5 w-24" />
			<Skeleton className="mt-2 h-3.5 w-28" />
		</div>
	);
}

export function momTrend(
	series: { amount: string }[] | undefined,
	label = "vs last month",
): StatTrend | undefined {
	if (!series || series.length < 2) return undefined;
	const last = Number(series[series.length - 1]?.amount);
	const prev = Number(series[series.length - 2]?.amount);
	if (!Number.isFinite(last) || !Number.isFinite(prev) || prev === 0) {
		return undefined;
	}
	return { value: Math.round(((last - prev) / prev) * 100), label };
}
