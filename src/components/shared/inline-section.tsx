import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { Skeleton } from "#/components/ui/skeleton";
import { cn } from "#/lib/utils";

interface InlineSectionProps {
	icon: LucideIcon;
	title: ReactNode;
	description?: ReactNode;
	action?: ReactNode;
	isLoading?: boolean;
	isEmpty?: boolean;
	className?: string;
	children: ReactNode;
}

export function InlineSection({
	icon: Icon,
	title,
	description,
	action,
	isLoading,
	isEmpty,
	className,
	children,
}: InlineSectionProps) {
	return (
		<div className={cn("flex flex-col gap-3", className)}>
			<div className="flex items-center justify-between gap-3">
				<div className="flex items-center gap-3">
					<div className="flex size-8 shrink-0 items-center justify-center rounded-md bg-primary/10 text-primary">
						<Icon className="size-4" />
					</div>
					<div>
						<h3 className="text-sm font-bold leading-none">{title}</h3>
						{description && (
							<p className="mt-1 text-xs text-muted-foreground">
								{description}
							</p>
						)}
					</div>
				</div>
				{action}
			</div>
			{isLoading ? (
				<div className="flex flex-col gap-2 pl-11">
					<Skeleton className="h-10 w-full" />
					<Skeleton className="h-10 w-2/3" />
				</div>
			) : isEmpty ? null : (
				<div className="pl-11">{children}</div>
			)}
		</div>
	);
}
