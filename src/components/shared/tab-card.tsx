import type { ReactNode } from "react";
import {
	Card,
	CardAction,
	CardDescription,
	CardHeader,
	CardTitle,
} from "#/components/ui/card";
import { cn } from "#/lib/utils";

interface TabCardProps {
	icon: ReactNode;
	title: string;
	description: string;
	action?: ReactNode;
	/** Extra row under the title/description, e.g. item counts. */
	meta?: ReactNode;
	className?: string;
	children: ReactNode;
}

/**
 * Shell for a course-builder tab: fills the height its parent gives it so
 * `children` (a `CardContent`, or a `<form>` wrapping `CardContent`/`CardFooter`)
 * can flex/scroll internally instead of the tab growing past the viewport.
 */
export function TabCard({
	icon,
	title,
	description,
	action,
	meta,
	className,
	children,
}: TabCardProps) {
	return (
		<Card className={cn("flex h-full flex-col overflow-hidden", className)}>
			<CardHeader className="shrink-0 border-b bg-linear-to-b from-muted/50 to-transparent">
				<div className="flex size-10 items-center justify-center rounded-lg bg-primary/10 text-primary ring-1 ring-primary/15">
					{icon}
				</div>
				<CardTitle>{title}</CardTitle>
				<CardDescription>{description}</CardDescription>
				{action && <CardAction>{action}</CardAction>}
				{meta}
			</CardHeader>
			{children}
		</Card>
	);
}
