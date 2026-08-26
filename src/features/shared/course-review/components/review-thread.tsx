import { useQuery } from "@tanstack/react-query";
import { SendIcon } from "lucide-react";
import { useState } from "react";
import { ChatThread } from "#/components/shared/chat/chat-thread";
import type { IChatMessage } from "#/components/shared/chat/group-messages";
import { EmptyState } from "#/components/shared/empty-state";
import { Button } from "#/components/ui/button";
import {
	InputGroup,
	InputGroupAddon,
	InputGroupTextarea,
} from "#/components/ui/input-group";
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
		getReviewThreadOptions(role, courseId),
	);
	const canUpdate = useHasPermission("courses", "update");
	const postFeedback = usePostFeedback(courseId, role);
	const [value, setValue] = useState("");

	const send = () => {
		const trimmed = value.trim();
		if (!trimmed || postFeedback.isPending) return;
		postFeedback.mutate({ message: trimmed });
		setValue("");
	};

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
				<InputGroup>
					<InputGroupTextarea
						value={value}
						placeholder="Leave feedback…"
						aria-label="Leave feedback"
						className="min-h-16"
						onChange={(e) => setValue(e.target.value)}
						onKeyDown={(e) => {
							if (e.key === "Enter" && !e.shiftKey) {
								e.preventDefault();
								send();
							}
						}}
					/>
					<InputGroupAddon align="block-end" className="justify-end">
						<Button
							size="sm"
							disabled={value.trim().length === 0 || postFeedback.isPending}
							onClick={send}
						>
							{postFeedback.isPending ? <Spinner /> : <SendIcon />}
							Send feedback
						</Button>
					</InputGroupAddon>
				</InputGroup>
			)}
		</div>
	);
}
