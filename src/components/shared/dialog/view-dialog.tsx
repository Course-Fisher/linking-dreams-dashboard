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
	hideHeader?: boolean;
	footer?: ReactNode;
}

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
