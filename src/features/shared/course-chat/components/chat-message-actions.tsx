import { PencilIcon, Trash2Icon } from "lucide-react";
import {
	AlertDialog,
	AlertDialogAction,
	AlertDialogCancel,
	AlertDialogContent,
	AlertDialogDescription,
	AlertDialogFooter,
	AlertDialogHeader,
	AlertDialogTitle,
	AlertDialogTrigger,
} from "#/components/ui/alert-dialog";
import { Button } from "#/components/ui/button";
import { cn } from "#/lib/utils";
import type { IChatMessageRow } from "../types";

export function ChatMessageActions({
	message,
	isOwn,
	canManage,
	onEdit,
	onDelete,
}: {
	message: IChatMessageRow;
	isOwn: boolean;
	canManage: boolean;
	onEdit: (message: IChatMessageRow) => void;
	onDelete: (messageId: number) => void;
}) {
	if (message.id < 0) return null;
	if (!isOwn && !canManage) return null;

	return (
		<div
			className={cn(
				"flex items-center gap-0.5 opacity-0 transition-opacity",
				"group-hover/row:opacity-100 group-focus-within/row:opacity-100",
			)}
		>
			{isOwn && (
				<Button
					size="icon-sm"
					variant="ghost"
					aria-label="Edit message"
					onClick={() => onEdit(message)}
				>
					<PencilIcon />
				</Button>
			)}
			{(isOwn || canManage) && (
				<AlertDialog>
					<AlertDialogTrigger asChild>
						<Button
							size="icon-sm"
							variant="ghost"
							aria-label="Delete message"
							className="hover:bg-destructive/10 hover:text-destructive"
						>
							<Trash2Icon />
						</Button>
					</AlertDialogTrigger>
					<AlertDialogContent>
						<AlertDialogHeader>
							<AlertDialogTitle>Delete this message?</AlertDialogTitle>
							<AlertDialogDescription>
								This can't be undone. The message will be removed for everyone
								in the chat.
							</AlertDialogDescription>
						</AlertDialogHeader>
						<AlertDialogFooter>
							<AlertDialogCancel>Cancel</AlertDialogCancel>
							<AlertDialogAction
								variant="destructive"
								onClick={() => onDelete(message.id)}
							>
								Delete
							</AlertDialogAction>
						</AlertDialogFooter>
					</AlertDialogContent>
				</AlertDialog>
			)}
		</div>
	);
}
