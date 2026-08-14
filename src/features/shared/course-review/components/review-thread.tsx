import { useQuery } from "@tanstack/react-query";
import { ChatComposer } from "#/components/shared/chat/chat-composer";
import { ChatThread } from "#/components/shared/chat/chat-thread";
import type { IChatMessage } from "#/components/shared/chat/group-messages";
import { EmptyState } from "#/components/shared/empty-state";
import { Spinner } from "#/components/ui/spinner";
import { usePostFeedback } from "#/features/shared/course-review/mutations";
import { getReviewThreadOptions } from "#/features/shared/course-review/queries";
import type { ReviewRole } from "#/features/shared/course-review/services";
import type { IReviewEvent } from "#/features/shared/course-review/types";
import { useHasPermission } from "#/features/shared/organization/use-permission";
function toChatMessage(event: IReviewEvent, role: ReviewRole): IChatMessage {
	const isOwn = event.authorRole === role;

	return {
		id: String(event.id),
		authorId: event.authorRole,
		authorName: isOwn
			? "You"
			: (event.author?.name ??
				(event.authorRole === "admin" ? "Admin" : "Instructor")),
		createdAt: event.createdAt,
		isOwn,
		body: <span className="whitespace-pre-wrap">{event.message}</span>,
	};
}

export function ReviewThread({
	role,
	courseId,
}: {
	role: ReviewRole;
	courseId: string;
}) {
	const { data: events, isLoading } = useQuery(
		getReviewThreadOptions(courseId),
	);
	const canUpdate = useHasPermission("courses", "update");
	const postFeedback = usePostFeedback(courseId, role);

	if (isLoading) {
		return (
			<div className="flex min-h-0 flex-1 items-center justify-center">
				<Spinner className="size-8" />
			</div>
		);
	}

	const thread = events ?? [];

	return (
		<div className="flex min-h-0 flex-1 flex-col gap-4">
			<ChatThread
				className="min-h-64 flex-1"
				messages={thread.map((event) => toChatMessage(event, role))}
				emptyState={
					<EmptyState title="No feedback yet, messages will appear here once the conversation starts." />
				}
			/>

			{canUpdate && (
				<ChatComposer
					placeholder="Leave feedback…"
					sendLabel="Send feedback"
					isPending={postFeedback.isPending}
					onSend={(message) => postFeedback.mutate({ message })}
				/>
			)}

		</div>
	);
}
