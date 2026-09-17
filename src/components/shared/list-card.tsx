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
	cardClassName?: string;
	fill?: boolean;
	scrollBody?: boolean;
	bare?: boolean;
	toolbar?: ReactNode;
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
	cardClassName,
	fill = true,
	scrollBody = true,
	bare = false,
	toolbar,
	children,
}: ListCardProps) {
	const body =
		isLoading || isError || isEmpty ? (
			<div
				className={cn(
					"flex flex-1 flex-col",
					!bare && "px-(--card-spacing)",
					!fill && !bare && "py-(--card-spacing)",
				)}
			>
				{isLoading ? loading : isError ? error : empty}
			</div>
		) : null;

	if (bare) {
		return (
			<div className={cn("flex flex-col", fill && "flex-1", className)}>
				{meta}
				{body ?? children}
				{footer}
			</div>
		);
	}

	return (
		<div
			className={cn(
				"flex flex-col py-3 sm:py-4",
				fill && "h-full min-h-0 flex-1",
				className,
			)}
		>
			<Card
				className={cn(
					"flex flex-col overflow-hidden [--card-spacing:--spacing(3)] sm:[--card-spacing:--spacing(4)]",
					fill && "min-h-0 flex-1",
					cardClassName,
				)}
			>
				<CardHeader className="shrink-0 has-data-[slot=card-action]:grid-cols-1">
					<div className="flex flex-col gap-2 @md/card-header:flex-row @md/card-header:items-start @md/card-header:justify-between @md/card-header:gap-4">
						<div className="flex min-w-0 flex-col gap-1">
							<CardTitle className="text-pretty">{title}</CardTitle>
							{description && (
								<CardDescription className="text-pretty">
									{description}
								</CardDescription>
							)}
						</div>
						{action && (
							<CardAction className="flex w-full shrink-0 gap-2 *:flex-1 [&_button]:flex-1 @md/card-header:w-auto @md/card-header:*:flex-initial @md/card-header:[&_button]:flex-initial">
								{action}
							</CardAction>
						)}
					</div>
					{meta}
					{toolbar && (
						<div className="flex flex-col gap-2 py-2 sm:flex-row sm:items-center sm:justify-between">
							<div className="flex flex-1 flex-col gap-2 sm:flex-row sm:items-center [&>*]:w-full sm:[&>*]:w-auto">
								{toolbar}
							</div>
						</div>
					)}
				</CardHeader>
				<CardContent
					className={cn(
						"flex flex-col p-0",
						fill && "min-h-0 flex-1",
						contentClassName,
					)}
				>
					{isLoading || isError || isEmpty ? (
						<div
							className={cn(
								"flex flex-1 flex-col px-(--card-spacing)",
								!fill && "py-(--card-spacing)",
							)}
						>
							{isLoading ? loading : isError ? error : empty}
						</div>
					) : fill && scrollBody ? (
						<ScrollArea className="min-h-0 flex-1 [&_[data-slot=scroll-area-viewport]]:overscroll-contain">
							<div className="flex min-h-full flex-1 flex-col px-(--card-spacing)">
								{children}
							</div>
						</ScrollArea>
					) : fill ? (
						<div className="flex min-h-0 flex-1 flex-col px-(--card-spacing)">
							{children}
						</div>
					) : (
						<div className="px-(--card-spacing) py-(--card-spacing)">
							{children}
						</div>
					)}
				</CardContent>
				{footer && (
					<CardFooter className="shrink-0 flex-wrap gap-2">{footer}</CardFooter>
				)}
			</Card>
		</div>
	);
}
