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
	/** Rendered in the header's CardAction slot (e.g. a "+ Create" button). */
	action?: ReactNode;
	isLoading?: boolean;
	isEmpty?: boolean;
	/** Shown while `isLoading`. Pass a `LoadingState` with a feature glyph. */
	loading?: ReactNode;
	/** Shown when `isEmpty`. Pass an `EmptyState` with feature art — skip its
	 * `action` prop when this card already has a header `action`, so there's
	 * no duplicate create button. */
	empty?: ReactNode;
	footer?: ReactNode;
	className?: string;
	contentClassName?: string;
	/** Default true: stretches to fill the route (single full-page list/card).
	 * Set false when stacking several ListCards in one scrolling page (e.g.
	 * Profile) — the card then sizes to its own content instead of forcing
	 * full height, but keeps the same header/scroll-content contract. */
	fill?: boolean;
	children: ReactNode;
}

/**
 * Standard card shell reused by every admin/instructor page: a Card with a
 * title/description/action header and its body scrolling inside CardContent
 * (via shadcn `ScrollArea`) rather than the whole page. In `fill` mode (the
 * default) it also stretches to occupy the full height/width of its route
 * instead of shrinking to content and leaving blank page below it.
 *
 * `isLoading`/`isEmpty` render outside `ScrollArea`, and the `children`
 * wrapper inside it is itself a flex column with `flex-1` — see the global
 * `[data-radix-scroll-area-viewport] > div` override in styles.css, which
 * turns Radix's internal `display:table` wrapper back into a flex column so
 * nested full-height centering (e.g. a tab's own `LoadingState`/`EmptyState`
 * rendered as `children`, like Team/Instructors) works correctly.
 */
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
						"flex flex-col p-0",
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
							<div className="flex min-h-full flex-1 flex-col px-4">
								{children}
							</div>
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
