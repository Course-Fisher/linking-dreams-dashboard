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
	title: string;
	description: ReactNode;
	open: boolean;
	onOpenChange: (open: boolean) => void;
	children: ReactNode;
	trigger?: ReactNode;
	contentClassName?: string;
}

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
