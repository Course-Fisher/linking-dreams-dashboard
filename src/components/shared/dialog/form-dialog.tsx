import type { ReactNode } from "react";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogHeader,
	DialogTitle,
	DialogTrigger,
} from "#/components/ui/dialog";
import { cn } from "#/lib/utils";

interface FormDialogProps {
	/** Accessible title/description — hidden visually, the form supplies its own heading. */
	title: string;
	description: ReactNode;
	open: boolean;
	onOpenChange: (open: boolean) => void;
	/** A stepper, plain form, or read-only view — anything can fill this shell. */
	children: ReactNode;
	trigger?: ReactNode;
	/** Extra classes merged onto the base wide, edge-to-edge content (e.g. a taller max-h). */
	contentClassName?: string;
}

/**
 * Shared wide, edge-to-edge dialog shell used by section/lesson/resource/etc.
 * forms across the courses feature — the form itself renders its own heading,
 * so the Dialog's title/description stay screen-reader only.
 */
export function FormDialog({
	title,
	description,
	open,
	onOpenChange,
	children,
	trigger,
	contentClassName,
}: FormDialogProps) {
	return (
		<Dialog open={open} onOpenChange={onOpenChange}>
			{trigger && <DialogTrigger asChild>{trigger}</DialogTrigger>}
			<DialogContent
				className={cn(
					"gap-0 overflow-hidden p-4 sm:max-w-3xl lg:max-w-4xl",
					contentClassName,
				)}
			>
				<DialogHeader className="sr-only">
					<DialogTitle>{title}</DialogTitle>
					<DialogDescription>{description}</DialogDescription>
				</DialogHeader>
				{children}
			</DialogContent>
		</Dialog>
	);
}
