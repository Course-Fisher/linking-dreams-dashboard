import { ArrowDownRight, ArrowUpRight, type LucideIcon } from "lucide-react";
import { useEffect, useId, useState } from "react";
import { Skeleton } from "#/components/ui/skeleton";
import { usePrefersReducedMotion } from "#/hooks/use-prefers-reduced-motion";
import { formatNumber } from "#/lib/format";
import { cn } from "#/lib/utils";

export interface StatTrend {
	/** Signed percentage change (e.g. 12 = +12%, -4 = −4%). */
	value: number;
	/** Context shown next to the delta chip, e.g. "vs last month". */
	label?: string;
}

interface StatCardProps {
	label: string;
	/** Raw numeric value; animated with a count-up on mount. */
	value: number;
	icon: LucideIcon;
	/** Formats the (animated) numeric value, e.g. `(n) => \`$${n.toLocaleString()}\``. */
	format?: (n: number) => string;
	/** Secondary line under the value (breakdown / context). */
	hint?: string;
	/** Optional month-over-month style delta. Rendered with an arrow + sign so
	 * meaning never relies on color alone. */
	trend?: StatTrend;
	/** Optional numeric series → faint sparkline watermark behind the tile. */
	series?: number[];
	className?: string;
	style?: React.CSSProperties;
}

/** easeOutCubic count-up. Falls back to the final value under reduced motion. */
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

/** Colored delta chip: arrow + sign + percent (never color-only). */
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

/** Tiny area sparkline that draws on. Inherits color via `currentColor`. */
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

/**
 * Modern, restrained KPI tile. Neutral icon chip with a single primary accent
 * on hover; color is reserved for the trend delta (emerald up / red down) and
 * always paired with an arrow. Values count up on mount (reduced-motion aware)
 * and use tabular figures to avoid width jitter. An optional series renders a
 * faint sparkline watermark behind the content.
 */
export function StatCard({
	label,
	value,
	icon: Icon,
	format,
	hint,
	trend,
	series,
	className,
	style,
}: StatCardProps) {
	const animated = useCountUp(value);
	const shown = Math.round(animated);

	return (
		<div
			style={style}
			className={cn(
				"group relative flex flex-col gap-3 overflow-hidden rounded-xl border bg-card p-5 transition-[color,box-shadow,border-color] hover:border-primary/30 hover:shadow-sm",
				className,
			)}
		>
			{series && series.length > 1 && (
				<div className="pointer-events-none absolute inset-x-0 bottom-0 h-14 text-primary opacity-[0.16]">
					<Sparkline data={series} />
				</div>
			)}

			<div className="relative z-10 flex items-center justify-between gap-2">
				<span className="text-sm font-medium text-muted-foreground">
					{label}
				</span>
				<span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground transition-colors group-hover:bg-primary/10 group-hover:text-primary">
					<Icon className="size-4" />
				</span>
			</div>

			<span className="relative z-10 text-2xl font-bold tracking-tight tabular-nums sm:text-3xl">
				{format ? format(shown) : formatNumber(shown)}
			</span>

			{(trend || hint) && (
				<div className="relative z-10 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs">
					{trend && <TrendBadge trend={trend} />}
					{(trend?.label ?? hint) && (
						<span className="text-muted-foreground">{trend?.label ?? hint}</span>
					)}
				</div>
			)}
		</div>
	);
}

export function StatCardSkeleton() {
	return (
		<div className="flex flex-col gap-3 rounded-xl border bg-card p-5">
			<div className="flex items-center justify-between">
				<Skeleton className="h-4 w-24" />
				<Skeleton className="size-9 rounded-lg" />
			</div>
			<Skeleton className="h-8 w-20" />
			<Skeleton className="h-4 w-28" />
		</div>
	);
}

/**
 * Computes a month-over-month percentage delta from a monetary time series
 * (last vs previous point). Returns undefined when there isn't enough data or
 * the previous value is zero (avoids divide-by-zero / infinite growth).
 */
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
