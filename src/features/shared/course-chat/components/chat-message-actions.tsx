import { PencilIcon, Trash2Icon } from "lucide-react";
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
				<Button
					size="icon-sm"
					variant="ghost"
					aria-label="Delete message"
					className="hover:bg-destructive/10 hover:text-destructive"
					onClick={() => onDelete(message.id)}
				>
					<Trash2Icon />
				</Button>
			)}
		</div>
	);
}
