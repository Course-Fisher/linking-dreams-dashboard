import type { ReactNode } from "react";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
	DialogTrigger,
} from "#/components/ui/dialog";
import { ScrollArea } from "#/components/ui/scroll-area";

interface ViewDialogProps {
	title: string;
	description?: ReactNode;
	open: boolean;
	onOpenChange: (open: boolean) => void;
	children: ReactNode;
	trigger?: ReactNode;
	/** Hide the title/description visually (still announced to screen readers) when the content supplies its own heading. */
	hideHeader?: boolean;
	/** Optional action row below the scrollable body, e.g. a Save button for an editable view (mark attendance, review a submission). */
	footer?: ReactNode;
}

/**
 * Shared read-only preview dialog shell — visible header, scrollable body.
 * Fixed size across every use so preview dialogs (course, student,
 * instructor, enrollment, section, lesson, resource, category, …) don't jump
 * around as their content loads or varies. Counterpart to `FormDialog`
 * (edge-to-edge, hidden header, for forms/steppers).
 */
export function ViewDialog({
	title,
	description,
	open,
	onOpenChange,
	children,
	trigger,
	hideHeader,
	footer,
}: ViewDialogProps) {
	return (
		<Dialog open={open} onOpenChange={onOpenChange}>
			{trigger && <DialogTrigger asChild>{trigger}</DialogTrigger>}
			<DialogContent className="overflow-hidden sm:max-w-3xl">
				<DialogHeader className={hideHeader ? "sr-only" : undefined}>
					<DialogTitle>{title}</DialogTitle>
					{description && <DialogDescription>{description}</DialogDescription>}
				</DialogHeader>
				<ScrollArea className="h-[65vh] -mx-6 px-6">{children}</ScrollArea>
				{footer && <DialogFooter>{footer}</DialogFooter>}
			</DialogContent>
		</Dialog>
	);
}
