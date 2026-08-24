"use client";

import { MenuIcon } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { type ReactNode, useEffect, useState } from "react";
import { Badge } from "#/components/ui/badge";
import { Button } from "#/components/ui/button";
import { Card } from "#/components/ui/card";
import {
	Drawer,
	DrawerContent,
	DrawerDescription,
	DrawerHeader,
	DrawerTitle,
	DrawerTrigger,
} from "#/components/ui/drawer";
import {
	Popover,
	PopoverContent,
	PopoverDescription,
	PopoverHeader,
	PopoverTitle,
	PopoverTrigger,
} from "#/components/ui/popover";
import { Progress } from "#/components/ui/progress";
import { ScrollArea } from "#/components/ui/scroll-area";
import { cn } from "#/lib/utils";

export interface CourseBuilderNavItem<NavKey extends string> {
	key: NavKey;
	label: string;
	// biome-ignore lint/suspicious/noExplicitAny: icon components are structurally compatible regardless of exact lucide-react type param.
	icon: any;
}

export interface CourseBuilderNavGroup<NavKey extends string> {
	label: string;
	items: readonly CourseBuilderNavItem<NavKey>[];
}

export interface CourseBuilderCheck<NavKey extends string> {
	label: string;
	done: boolean;
	navKey?: NavKey;
}

function NavButton<NavKey extends string>({
	item,
	active,
	onSelect,
	animated,
	reduce,
	completion,
}: {
	item: CourseBuilderNavItem<NavKey>;
	active: boolean;
	onSelect: (key: NavKey) => void;
	animated: boolean;
	reduce: boolean;
	completion: boolean | undefined;
}) {
	const Icon = item.icon;
	return (
		<button
			type="button"
			onClick={() => onSelect(item.key)}
			aria-current={active ? "page" : undefined}
			className={cn(
				"relative flex w-full items-center gap-2.5 rounded-md px-3 py-2 text-sm outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 focus-visible:ring-offset-background",
				active
					? animated
						? "font-medium text-primary-foreground"
						: "bg-primary font-medium text-primary-foreground"
					: "text-muted-foreground hover:bg-muted hover:text-foreground",
			)}
		>
			{active && animated && (
				<motion.span
					layoutId="builder-nav-active"
					className="absolute inset-0 rounded-md bg-primary"
					transition={
						reduce
							? { duration: 0 }
							: { type: "spring", stiffness: 500, damping: 38 }
					}
				/>
			)}
			<Icon className="relative z-10 size-4 shrink-0" />
			<span className="relative z-10 truncate">{item.label}</span>
			{completion === true && (
				<span
					aria-hidden
					className={cn(
						"relative z-10 ml-auto size-2 shrink-0 rounded-full",
						active ? "bg-primary-foreground/90" : "bg-primary",
					)}
				/>
			)}
			{completion === false && (
				<span
					aria-hidden
					className={cn(
						"relative z-10 ml-auto size-2 shrink-0 rounded-full",
						active ? "bg-primary-foreground/70" : "bg-warning",
					)}
				/>
			)}
		</button>
	);
}

interface CourseBuilderLayoutProps<NavKey extends string> {
	title: string;
	isPublished: boolean;
	status?: "draft" | "pending" | "reviewed" | "rejected";
	navGroups: readonly CourseBuilderNavGroup<NavKey>[];
	activeNav: NavKey;
	onNavChange: (key: NavKey) => void;
	allNavKeys: readonly NavKey[];
	checks: readonly CourseBuilderCheck<NavKey>[];
	renderContent: (key: NavKey) => ReactNode;
	headerActions: ReactNode;
	overlay?: ReactNode;
	variant?: "card" | "plain";
	animated?: boolean;
}

export function CourseBuilderLayout<NavKey extends string>({
	title,
	isPublished,
	status,
	navGroups,
	activeNav,
	onNavChange,
	allNavKeys,
	checks,
	renderContent,
	headerActions,
	overlay,
	variant = "card",
	animated = false,
}: CourseBuilderLayoutProps<NavKey>) {
	const [mobileNavOpen, setMobileNavOpen] = useState(false);
	const [checklistOpen, setChecklistOpen] = useState(false);
	const reduce = useReducedMotion() ?? false;

	const completedCount = checks.filter((c) => c.done).length;
	const totalChecks = checks.length;
	const completionPercent = Math.round((completedCount / totalChecks) * 100);
	const isComplete = completedCount === totalChecks;

	const navCompletion = (key: NavKey): boolean | undefined => {
		const steps = checks.filter((c) => c.navKey === key);
		if (steps.length === 0) return undefined;
		return steps.every((c) => c.done);
	};

	const goToStep = (key: NavKey) => {
		onNavChange(key);
		setChecklistOpen(false);
		setMobileNavOpen(false);
	};

	const stepBy = (delta: number) => {
		const currentIndex = allNavKeys.indexOf(activeNav);
		const nextIndex = currentIndex + delta;
		if (nextIndex < 0 || nextIndex >= allNavKeys.length) return;
		goToStep(allNavKeys[nextIndex] as NavKey);
	};

	useEffect(() => {
		function handleKeyDown(e: KeyboardEvent) {
			if (
				e.target instanceof HTMLInputElement ||
				e.target instanceof HTMLTextAreaElement ||
				(e.target instanceof HTMLElement && e.target.isContentEditable)
			)
				return;
			if (e.altKey && e.key === "ArrowRight") {
				e.preventDefault();
				stepBy(1);
			}
			if (e.altKey && e.key === "ArrowLeft") {
				e.preventDefault();
				stepBy(-1);
			}
		}
		window.addEventListener("keydown", handleKeyDown);
		return () => window.removeEventListener("keydown", handleKeyDown);
	});

	const navLabel =
		navGroups.flatMap((g) => g.items).find((i) => i.key === activeNav)?.label ??
		"Navigate";

	const sidebar = (
		<nav aria-label="Course sections">
			{navGroups.map((group, i) => (
				<div
					key={group.label}
					className={cn("flex flex-col gap-1", i > 0 && "mt-4 border-t pt-4")}
				>
					<p className="px-3 pb-1 text-xs font-bold text-muted-foreground">
						{group.label}
					</p>
					{group.items.map((item) => (
						<NavButton
							key={item.key}
							item={item}
							active={activeNav === item.key}
							onSelect={goToStep}
							animated={animated}
							reduce={reduce}
							completion={navCompletion(item.key)}
						/>
					))}
				</div>
			))}
		</nav>
	);

	const Shell = variant === "card" ? Card : "div";

	const content = (
		<div className="flex min-h-0 flex-1 flex-col">
			{renderContent(activeNav)}
		</div>
	);

	return (
		<>
			<Shell
				className={cn(
					"flex h-full min-h-0 flex-1 flex-col overflow-hidden",
					variant === "card"
						? "gap-0 py-0"
						: "rounded-lg border bg-card text-xs/relaxed text-card-foreground",
				)}
			>
				<div className="flex shrink-0 flex-col gap-4 border-b p-4 sm:flex-row sm:items-center sm:justify-between">
					<div className="flex min-w-0 flex-col gap-2">
						<div className="flex min-w-0 items-center gap-2">
							<h1
								className={cn(
									"min-w-0 truncate font-bold",
									variant === "card" ? "text-lg" : "text-2xl tracking-tight",
								)}
							>
								{title}
							</h1>
							<Badge
								variant={
									status === "rejected"
										? "destructive"
										: status === "pending"
											? "secondary"
											: isPublished
												? "default"
												: "outline"
								}
								className="shrink-0"
							>
								{status === "rejected"
									? "Rejected"
									: status === "pending"
										? "Pending review"
										: isPublished
											? "Published"
											: "Draft"}
							</Badge>
						</div>

						<Popover open={checklistOpen} onOpenChange={setChecklistOpen}>
							<PopoverTrigger asChild>
								<button
									type="button"
									className="group flex w-fit items-center gap-2 rounded-md py-0.5 text-left outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
									aria-label={`Setup checklist: ${completedCount} of ${totalChecks} steps complete`}
								>
									<Progress
										value={completionPercent}
										className="w-40 max-w-[50vw]"
									/>
									<span className="whitespace-nowrap text-xs tabular-nums text-muted-foreground transition-colors group-hover:text-foreground">
										{isComplete
											? "Ready to publish"
											: `${completionPercent}% complete`}
									</span>
								</button>
							</PopoverTrigger>
							<PopoverContent align="start" className="w-64">
								<PopoverHeader>
									<PopoverTitle>Setup checklist</PopoverTitle>
									<PopoverDescription>
										{isComplete
											? "All set, ready to publish."
											: `${completedCount} of ${totalChecks} steps complete`}
									</PopoverDescription>
								</PopoverHeader>
								<ul className="mt-1 flex flex-col gap-1.5">
									{checks.map(({ label, done, navKey }) => {
										const row = (
											<>
												<span
													aria-hidden
													className={cn(
														"size-2 shrink-0 rounded-full",
														done ? "bg-primary" : "bg-muted-foreground/40",
													)}
												/>
												<span
													className={
														done ? "text-foreground" : "text-muted-foreground"
													}
												>
													{label}
												</span>
											</>
										);
										return (
											<li key={label}>
												{navKey ? (
													<button
														type="button"
														onClick={() => goToStep(navKey)}
														className="flex w-full items-center gap-2 rounded-md px-1.5 py-1 text-left text-sm outline-none transition-colors hover:bg-muted focus-visible:bg-muted"
													>
														{row}
													</button>
												) : (
													<div className="flex items-center gap-2 text-sm">
														{row}
													</div>
												)}
											</li>
										);
									})}
								</ul>
							</PopoverContent>
						</Popover>
					</div>

					<div className="flex w-full shrink-0 flex-col gap-2 sm:w-auto sm:flex-row sm:items-center">
						<Drawer open={mobileNavOpen} onOpenChange={setMobileNavOpen}>
							<DrawerTrigger asChild>
								<Button variant="outline" size="sm" className="gap-2 lg:hidden">
									<MenuIcon className="size-4" />
									{navLabel}
								</Button>
							</DrawerTrigger>
							<DrawerContent className="p-4">
								<DrawerHeader className="pb-2">
									<DrawerTitle className="text-left text-sm">
										Course sections
									</DrawerTitle>
									<DrawerDescription className="text-left text-xs">
										Select a section to edit
									</DrawerDescription>
								</DrawerHeader>
								<div className="max-h-80 overflow-y-auto px-1">{sidebar}</div>
							</DrawerContent>
						</Drawer>

						{headerActions}
					</div>
				</div>

				<div className="flex min-h-0 flex-1 flex-col gap-4 p-4 lg:flex-row lg:gap-6">
					<div className="hidden w-56 shrink-0 lg:block">
						<ScrollArea className="h-full pr-2">{sidebar}</ScrollArea>
					</div>

					{animated ? (
						<AnimatePresence mode="wait" initial={false}>
							<motion.div
								key={activeNav}
								className="flex min-h-0 flex-1 flex-col"
								initial={reduce ? false : { opacity: 0, y: 8 }}
								animate={{ opacity: 1, y: 0 }}
								exit={reduce ? { opacity: 0 } : { opacity: 0, y: -8 }}
								transition={{ duration: reduce ? 0 : 0.18, ease: "easeOut" }}
							>
								{renderContent(activeNav)}
							</motion.div>
						</AnimatePresence>
					) : (
						content
					)}
				</div>
			</Shell>
			{overlay}
		</>
	);
}
