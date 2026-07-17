"use client";

import { type LucideIcon, MenuIcon, PlayIcon, UsersIcon } from "lucide-react";
import { type ReactNode, useState } from "react";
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
import { ScrollArea } from "#/components/ui/scroll-area";
import { cn } from "#/lib/utils";

type NavItem = { key: string; label: string; icon: LucideIcon };

export const SECTION_BUILDER_TABS = ["lessons", "students"] as const;

export type SectionNavKey = (typeof SECTION_BUILDER_TABS)[number];
export const DEFAULT_SECTION_BUILDER_TAB: SectionNavKey = "lessons";

export const SECTION_NAV_ITEMS = [
	{ key: "lessons", label: "Lessons", icon: PlayIcon },
	{ key: "students", label: "Students", icon: UsersIcon },
] as const satisfies readonly NavItem[] as readonly {
	key: SectionNavKey;
	label: string;
	icon: LucideIcon;
}[];

function NavButton({
	item,
	active,
	onSelect,
}: {
	item: NavItem;
	active: boolean;
	onSelect: (key: string) => void;
}) {
	const Icon = item.icon;
	return (
		<button
			type="button"
			onClick={() => onSelect(item.key)}
			aria-current={active ? "page" : undefined}
			className={cn(
				"flex w-full items-center gap-2.5 rounded-md px-3 py-2 text-sm outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 focus-visible:ring-offset-background",
				active
					? "bg-primary font-medium text-primary-foreground shadow-sm"
					: "text-muted-foreground hover:bg-muted hover:text-foreground",
			)}
		>
			<Icon className="size-4 shrink-0" />
			<span className="truncate">{item.label}</span>
		</button>
	);
}

interface SectionBuilderLayoutProps {
	title: string;
	isPublished: boolean;
	activeNav: SectionNavKey;
	onNavChange: (key: SectionNavKey) => void;
	renderContent: (key: SectionNavKey) => ReactNode;
	variant?: "card" | "plain";
}

export function SectionBuilderLayout({
	title,
	isPublished,
	activeNav,
	onNavChange,
	renderContent,
	variant = "card",
}: SectionBuilderLayoutProps) {
	const [mobileNavOpen, setMobileNavOpen] = useState(false);
	const navLabels = new Map(
		SECTION_NAV_ITEMS.map((item) => [item.key, item.label]),
	);

	const goToStep = (key: SectionNavKey) => {
		onNavChange(key);
		setMobileNavOpen(false);
	};

	const sidebar = (
		<nav aria-label="Section content" className="flex flex-col gap-1">
			{SECTION_NAV_ITEMS.map((item) => (
				<NavButton
					key={item.key}
					item={item}
					active={activeNav === item.key}
					onSelect={(key) => goToStep(key as SectionNavKey)}
				/>
			))}
		</nav>
	);

	const Shell = variant === "card" ? Card : "div";

	return (
		<Shell
			className={cn(
				"flex h-full min-h-0 flex-1 flex-col overflow-hidden",
				variant === "card"
					? "gap-0 py-0"
					: "rounded-lg border bg-card text-xs/relaxed text-card-foreground",
			)}
		>
			<div className="flex shrink-0 flex-col gap-4 border-b p-4 sm:flex-row sm:items-center sm:justify-between">
				<div className="flex min-w-0 items-center gap-2">
					<h1
						className={cn(
							"truncate font-bold",
							variant === "card" ? "text-lg" : "text-2xl tracking-tight",
						)}
					>
						{title}
					</h1>
					<Badge
						variant={isPublished ? "default" : "outline"}
						className="shrink-0"
					>
						{isPublished ? "Published" : "Draft"}
					</Badge>
				</div>

				<Drawer open={mobileNavOpen} onOpenChange={setMobileNavOpen}>
					<DrawerTrigger asChild>
						<Button variant="outline" size="sm" className="gap-2 lg:hidden">
							<MenuIcon className="size-4" />
							{navLabels.get(activeNav) ?? "Navigate"}
						</Button>
					</DrawerTrigger>
					<DrawerContent className="p-4">
						<DrawerHeader className="pb-2">
							<DrawerTitle className="text-left text-sm">
								Section content
							</DrawerTitle>
							<DrawerDescription className="text-left text-xs">
								Select an area to edit
							</DrawerDescription>
						</DrawerHeader>
						<div className="max-h-80 overflow-y-auto px-1">{sidebar}</div>
					</DrawerContent>
				</Drawer>
			</div>

			<div className="flex min-h-0 flex-1 flex-col gap-4 p-4 lg:flex-row lg:gap-6">
				<div className="hidden w-56 shrink-0 lg:block">
					<ScrollArea className="h-full pr-2">{sidebar}</ScrollArea>
				</div>

				<div className="flex min-h-0 flex-1 flex-col">
					{renderContent(activeNav)}
				</div>
			</div>
		</Shell>
	);
}
