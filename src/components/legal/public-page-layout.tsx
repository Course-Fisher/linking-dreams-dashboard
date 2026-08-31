import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { cn } from "#/lib/utils";

export function PublicPageLayout({
	children,
	className,
}: {
	children: ReactNode;
	className?: string;
}) {
	return (
		<div className="flex min-h-svh flex-col items-center bg-background px-6 py-12 text-foreground">
			<Link to="/" className="mb-10 inline-flex items-center gap-2">
				<img src="/logo.svg" alt="Coursefisher" className="h-8 w-auto" />
			</Link>
			<div className={cn("w-full max-w-2xl", className)}>{children}</div>
		</div>
	);
}
