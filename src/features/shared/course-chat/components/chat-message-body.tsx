import { AttachmentList } from "#/components/shared/attachment-list";
import type { IChatMessageRow } from "../types";

export function ChatMessageBody({ message }: { message: IChatMessageRow }) {
	return (
		<div className="flex flex-col gap-1">
			<p className="whitespace-pre-wrap break-words">{message.body}</p>

			{message.files.length > 0 && (
				<AttachmentList files={message.files} size="xs" />
			)}
		</div>
	);
}
