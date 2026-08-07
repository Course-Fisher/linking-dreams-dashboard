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
	meta?: ReactNode;
	action?: ReactNode;
	isLoading?: boolean;
	isError?: boolean;
	isEmpty?: boolean;
	loading?: ReactNode;
	error?: ReactNode;
	empty?: ReactNode;
	footer?: ReactNode;
	className?: string;
	contentClassName?: string;
	fill?: boolean;
	scrollBody?: boolean;
	children: ReactNode;
}

export function ListCard({
	title,
	description,
	meta,
	action,
	isLoading,
	isError,
	isEmpty,
	loading,
	error,
	empty,
	footer,
	className,
	contentClassName,
	fill = true,
	scrollBody = true,
	children,
}: ListCardProps) {
	return (
		<div
			className={cn(
				"flex flex-col py-4",
				fill && "md:h-full md:min-h-0 md:flex-1",
				className,
			)}
		>
			<Card
				className={cn(
					"flex flex-col overflow-hidden",
					fill && "md:min-h-0 md:flex-1",
				)}
			>
				<CardHeader>
					<CardTitle>{title}</CardTitle>
					{description && <CardDescription>{description}</CardDescription>}
					{action && <CardAction>{action}</CardAction>}
					{meta}
				</CardHeader>
				<CardContent
					className={cn(
						"flex flex-col p-0",
						fill && "md:min-h-0 md:flex-1",
						contentClassName,
					)}
				>
					{isLoading || isError || isEmpty ? (
						<div className={cn("flex flex-1 flex-col px-4", !fill && "py-4")}>
							{isLoading ? loading : isError ? error : empty}
						</div>
					) : fill && scrollBody ? (
						<ScrollArea className="min-h-0 flex-1">
							<div className="flex min-h-full flex-1 flex-col px-4">
								{children}
							</div>
						</ScrollArea>
					) : fill ? (
						<div className="flex min-h-0 flex-1 flex-col px-4">{children}</div>
					) : (
						<div className="px-4 py-4">{children}</div>
					)}
				</CardContent>
				{footer && <CardFooter>{footer}</CardFooter>}
			</Card>
		</div>
	);
}
