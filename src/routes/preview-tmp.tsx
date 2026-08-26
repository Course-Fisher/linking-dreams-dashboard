import { createFileRoute } from "@tanstack/react-router";
import type { LucideIcon } from "lucide-react";
import {
	BookOpen,
	DollarSign,
	GraduationCap,
	ReceiptText,
	Undo2,
	Users,
} from "lucide-react";
import { TrendBadge } from "#/components/shared/stat-card";
import { cn } from "#/lib/utils";

export const Route = createFileRoute("/preview-tmp")({ component: Preview });

interface M {
	label: string;
	value: string;
	hint: string;
	icon: LucideIcon;
	trend?: { value: number; label?: string };
	count?: number;
}

const METRICS: M[] = [
	{
		label: "Total courses",
		value: "48",
		hint: "41 published · 7 draft",
		icon: BookOpen,
	},
	{
		label: "Total students",
		value: "1,284",
		hint: "Active learners",
		icon: Users,
	},
	{
		label: "Total enrollments",
		value: "3,176",
		hint: "2,210 active · 966 completed",
		icon: GraduationCap,
	},
	{
		label: "Total revenue",
		value: "1,284,500",
		hint: "All time",
		icon: DollarSign,
		trend: { value: 22, label: "vs last month" },
	},
];

const ATTENTION: M[] = [
	{
		label: "Payments to verify",
		value: "3",
		hint: "Proof submitted, awaiting review",
		icon: ReceiptText,
		count: 3,
	},
	{
		label: "Refund requests",
		value: "12",
		hint: "Awaiting decision",
		icon: Undo2,
		count: 12,
	},
	{
		label: "Course reviews",
		value: "0",
		hint: "No courses awaiting review",
		icon: BookOpen,
		count: 0,
	},
];

function Head({ children }: { children: string }) {
	return (
		<h2 className="font-medium text-muted-foreground text-sm">{children}</h2>
	);
}

function VariantA() {
	return (
		<div className="flex flex-col gap-3">
			<Head>Totals</Head>
			<div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
				{METRICS.map((m) => (
					<div
						key={m.label}
						className="group flex flex-col gap-1.5 rounded-lg border bg-card p-4 transition-colors hover:border-ring hover:bg-accent/30"
					>
						<span className="flex items-center justify-between gap-2 text-muted-foreground text-xs">
							<span className="truncate">{m.label}</span>
							<m.icon className="size-3.5 shrink-0 opacity-70" />
						</span>
						<span className="font-bold text-2xl leading-none tracking-[-0.02em] tabular-nums">
							{m.value}
						</span>
						<span className="flex flex-wrap items-center gap-x-1.5 text-muted-foreground text-xs">
							{m.trend && <TrendBadge trend={m.trend} />}
							{m.trend?.label ?? m.hint}
						</span>
					</div>
				))}
			</div>
		</div>
	);
}

function VariantB() {
	return (
		<div className="flex flex-col gap-3">
			<Head>Totals</Head>
			<div className="grid grid-cols-1 gap-px overflow-hidden rounded-lg border bg-border sm:grid-cols-2 xl:grid-cols-4">
				{METRICS.map((m) => (
					<div key={m.label} className="flex flex-col gap-1.5 bg-card p-4">
						<span className="truncate text-muted-foreground text-xs">
							{m.label}
						</span>
						<span className="font-bold text-2xl leading-none tracking-[-0.02em] tabular-nums">
							{m.value}
						</span>
						<span className="flex flex-wrap items-center gap-x-1.5 text-muted-foreground text-xs">
							{m.trend && <TrendBadge trend={m.trend} />}
							{m.trend?.label ?? m.hint}
						</span>
					</div>
				))}
			</div>
		</div>
	);
}

function VariantC() {
	const [lead, ...rest] = [
		METRICS[3],
		METRICS[0],
		METRICS[1],
		METRICS[2],
	] as M[];
	return (
		<div className="flex flex-col gap-3">
			<Head>Totals</Head>
			<div className="grid grid-cols-1 gap-3 lg:grid-cols-[minmax(260px,1fr)_2fr]">
				<div className="flex flex-col justify-between gap-3 rounded-lg border bg-accent/40 p-4">
					<span className="text-accent-foreground text-xs">{lead.label}</span>
					<span className="font-bold text-4xl leading-none tracking-[-0.03em] tabular-nums">
						{lead.value}
					</span>
					<span className="flex items-center gap-1.5 text-muted-foreground text-xs">
						{lead.trend && <TrendBadge trend={lead.trend} />}
						{lead.trend?.label}
					</span>
				</div>
				<div className="grid grid-cols-1 gap-px overflow-hidden rounded-lg border bg-border sm:grid-cols-3">
					{rest.map((m) => (
						<div key={m.label} className="flex flex-col gap-1.5 bg-card p-4">
							<span className="truncate text-muted-foreground text-xs">
								{m.label}
							</span>
							<span className="font-bold text-xl leading-none tracking-[-0.02em] tabular-nums">
								{m.value}
							</span>
							<span className="text-muted-foreground text-xs">{m.hint}</span>
						</div>
					))}
				</div>
			</div>
		</div>
	);
}

function AttentionTiles() {
	return (
		<div className="flex flex-col gap-3">
			<Head>Needs attention</Head>
			<div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
				{ATTENTION.map((m) => {
					const live = (m.count ?? 0) > 0;
					return (
						<div
							key={m.label}
							className={cn(
								"flex items-center gap-3 rounded-lg border bg-card p-3 transition-colors hover:border-ring hover:bg-accent/30",
								live && "border-warning/40 bg-warning-soft/40",
							)}
						>
							<span
								className={cn(
									"flex size-9 shrink-0 items-center justify-center rounded-md font-bold text-base tabular-nums",
									live
										? "bg-warning-soft text-warning-soft-foreground"
										: "bg-muted text-muted-foreground",
								)}
							>
								{m.value}
							</span>
							<span className="flex min-w-0 flex-col">
								<span className="truncate font-medium text-xs">{m.label}</span>
								<span className="truncate text-muted-foreground text-xs">
									{m.hint}
								</span>
							</span>
						</div>
					);
				})}
			</div>
		</div>
	);
}

function Preview() {
	return (
		<div className="mx-auto flex max-w-[1240px] flex-col gap-10 bg-background p-6">
			<section className="flex flex-col gap-4 rounded-lg border p-4">
				<p className="font-bold text-sm">A, tiles, refined</p>
				<AttentionTiles />
				<VariantA />
			</section>
			<section className="flex flex-col gap-4 rounded-lg border p-4">
				<p className="font-bold text-sm">B, one ruled panel</p>
				<AttentionTiles />
				<VariantB />
			</section>
			<section className="flex flex-col gap-4 rounded-lg border p-4">
				<p className="font-bold text-sm">C, lead figure + support</p>
				<AttentionTiles />
				<VariantC />
			</section>
		</div>
	);
}
