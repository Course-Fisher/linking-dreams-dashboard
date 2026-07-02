import type { ReactNode } from "react";
import {
	Card,
	CardAction,
	CardContent,
	CardDescription,
	CardFooter,
	CardHeader,
	CardTitle,
} from "#/components/ui/card";
import { ScrollArea } from "#/components/ui/scroll-area";
import { cn } from "#/lib/utils";

interface ListCardProps {
	title: ReactNode;
	description?: ReactNode;
	action?: ReactNode;
	isLoading?: boolean;
	isEmpty?: boolean;
	loading?: ReactNode;
	empty?: ReactNode;
	footer?: ReactNode;
	className?: string;
	contentClassName?: string;
	fill?: boolean;
	children: ReactNode;
}

export function ListCard({
	title,
	description,
	action,
	isLoading,
	isEmpty,
	loading,
	empty,
	footer,
	className,
	contentClassName,
	fill = true,
	children,
}: ListCardProps) {
	return (
		<div
			className={cn(
				"flex flex-col py-4",
				fill && "h-full min-h-0 flex-1",
				className,
			)}
		>
			<Card
				className={cn(
					"flex flex-col overflow-hidden",
					fill && "min-h-0 flex-1",
				)}
			>
				<CardHeader>
					<CardTitle>{title}</CardTitle>
					{description && <CardDescription>{description}</CardDescription>}
					{action && <CardAction>{action}</CardAction>}
				</CardHeader>
				<CardContent
					className={cn(
						"flex flex-col overflow-hidden p-0",
						fill && "min-h-0 flex-1",
						contentClassName,
					)}
				>
					{isLoading || isEmpty ? (
						<div className={cn("flex flex-1 flex-col px-4", !fill && "py-4")}>
							{isLoading ? loading : empty}
						</div>
					) : fill ? (
						<ScrollArea className="min-h-0 flex-1">
							<div className="px-4">{children}</div>
						</ScrollArea>
					) : (
						<div className="px-4 py-4">{children}</div>
					)}
				</CardContent>
				{footer && <CardFooter>{footer}</CardFooter>}
			</Card>
		</div>
	);
}
