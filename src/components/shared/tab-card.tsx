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
	meta?: ReactNode;
	className?: string;
	children: ReactNode;
}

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
