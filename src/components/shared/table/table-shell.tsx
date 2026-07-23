import type { ReactNode } from "react";
import { cn } from "#/lib/utils";

export function TableShell({
	className,
	children,
}: {
	className?: string;
	children: ReactNode;
}) {
	return (
		<div className={cn("overflow-hidden rounded-md border", className)}>
			{children}
		</div>
	);
}
