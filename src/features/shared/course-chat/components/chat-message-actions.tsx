import { PencilIcon, Trash2Icon } from "lucide-react";
import { Button } from "#/components/ui/button";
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

	return (
		<div className="flex items-center gap-0.5">
			{isOwn && (
				<Button size="sm" variant="ghost" onClick={() => onEdit(message)}>
					<PencilIcon />
					Edit
				</Button>
			)}
			{(isOwn || canManage) && (
				<Button size="sm" variant="ghost" onClick={() => onDelete(message.id)}>
					<Trash2Icon />
					Delete
				</Button>
			)}
		</div>
	);
}
