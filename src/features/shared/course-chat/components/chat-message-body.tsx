import { AttachmentList } from "#/features/shared/forums/components/attachment-list";
import type { IChatMessageRow } from "../types";

export function ChatMessageBody({ message }: { message: IChatMessageRow }) {
	return (
		<div className="flex flex-col gap-1">
			{message.parent && (
				<div className="border-current/30 border-l-2 pl-2 opacity-80">
					<p className="font-bold text-xs">
						{message.parent.author?.name ?? "Someone"}
					</p>
					<p className="line-clamp-2 text-xs">{message.parent.body}</p>
				</div>
			)}

			<p className="whitespace-pre-wrap break-words">{message.body}</p>

			<AttachmentList files={message.files} size="xs" />
		</div>
	);
}
