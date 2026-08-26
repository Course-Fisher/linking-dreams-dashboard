import { Link, type LinkProps } from "@tanstack/react-router";
import { ArrowUpRight, type LucideIcon } from "lucide-react";
import { Skeleton } from "#/components/ui/skeleton";
import { formatNumber } from "#/lib/format";
import { cn } from "#/lib/utils";

export interface StatTrend {
	value: number;
	label?: string;
}

interface StatFigureProps {
	label: string;
	value: number;
	icon: LucideIcon;
	format?: (n: number) => string;
	hint?: string;
	trend?: StatTrend;
	urgent?: boolean;
	interactive?: boolean;
}

interface StatCardProps extends Omit<StatFigureProps, "interactive"> {
	link?: Pick<LinkProps, "to" | "search">;
	linkLabel?: string;
	className?: string;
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
				"inline-flex items-center rounded-sm px-1 py-px font-medium text-xs tabular-nums",
				dir === "up" && "badge-success",
				dir === "down" && "badge-danger",
				dir === "flat" && "badge-neutral",
				className,
			)}
		>
			{dir === "up" ? "+" : ""}
			{trend.value}%
		</span>
	);
}

export function StatFigure({
	label,
	value,
	icon: Icon,
	format,
	hint,
	trend,
	urgent,
	interactive,
}: StatFigureProps) {
	const isUrgent = urgent === true && value > 0;
	const caption = trend?.label ?? hint;

	return (
		<>
			<div className="flex items-baseline justify-between gap-3 sm:flex-col-reverse sm:items-start sm:gap-1.5">
				<span
					className={cn(
						"flex min-w-0 items-center gap-1.5 text-muted-foreground text-xs",
						interactive &&
							"transition-colors group-hover:text-accent-foreground",
					)}
				>
					<Icon className="size-3.5 shrink-0" />
					<span className="truncate">{label}</span>
					{isUrgent && interactive && (
						<ArrowUpRight
							aria-hidden="true"
							className="size-3.5 shrink-0 text-warning-soft-foreground"
						/>
					)}
				</span>
				<span
					className={cn(
						"font-bold text-xl leading-none tracking-[-0.02em] tabular-nums",
						isUrgent && "text-warning-soft-foreground",
						urgent && !isUrgent && "text-muted-foreground",
					)}
				>
					{format ? format(value) : formatNumber(value)}
				</span>
			</div>

			{(trend || caption) && (
				<p className="flex flex-wrap items-center gap-x-1.5 gap-y-1 text-muted-foreground text-xs">
					{trend && <TrendBadge trend={trend} />}
					{caption}
				</p>
			)}
		</>
	);
}

export function StatCard({ link, linkLabel, className, ...figure }: StatCardProps) {
	const Wrapper = link ? Link : "div";

	return (
		<Wrapper
			{...(link ?? {})}
			aria-label={
				link ? `${figure.label}: ${linkLabel ?? "show all"}` : undefined
			}
			className={cn(
				"group flex flex-col gap-2 rounded-lg border bg-card p-4",
				link &&
					"transition-colors hover:border-ring hover:bg-accent/40 focus-visible:border-ring focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/30",
				className,
			)}
		>
			<StatFigure {...figure} interactive={Boolean(link)} />
		</Wrapper>
	);
}

export function StatCardSkeleton() {
	return (
		<div className="flex flex-col gap-2 rounded-lg border bg-card p-4">
			<Skeleton className="h-5 w-24" />
			<Skeleton className="h-3.5 w-20" />
			<Skeleton className="h-3.5 w-28" />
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
