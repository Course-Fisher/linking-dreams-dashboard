"use client";

import type { ReactNode } from "react";
import { Badge } from "#/components/ui/badge";
import { Card } from "#/components/ui/card";
import { cn } from "#/lib/utils";

interface SectionBuilderLayoutProps {
	title: string;
	isPublished: boolean;
	children: ReactNode;
	variant?: "card" | "plain";
}

export function SectionBuilderLayout({
	title,
	isPublished,
	children,
	variant = "card",
}: SectionBuilderLayoutProps) {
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
			<div className="flex min-w-0 shrink-0 items-center gap-2 border-b p-4">
				<h1
					className={cn(
						"min-w-0 truncate font-bold",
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

			<div className="flex min-h-0 flex-1 flex-col p-4">{children}</div>
		</Shell>
	);
}
