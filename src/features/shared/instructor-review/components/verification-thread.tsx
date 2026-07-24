import { useQuery } from "@tanstack/react-query";
import { CheckCircle2Icon, SendHorizonalIcon, XCircleIcon } from "lucide-react";
import { ChatComposer } from "#/components/shared/chat/chat-composer";
import { ChatThread } from "#/components/shared/chat/chat-thread";
import type { IChatMessage } from "#/components/shared/chat/group-messages";
import { EmptyState } from "#/components/shared/empty-state";
import { LoadingState } from "#/components/shared/loading-state";
import { Badge } from "#/components/ui/badge";
import {
	usePostMyReviewMessage,
	usePostReviewMessage,
} from "#/features/shared/instructor-review/mutations";
import {
	getMyReviewThreadOptions,
	getReviewThreadOptions,
} from "#/features/shared/instructor-review/queries";
import type {
	IInstructorReviewEvent,
	ReviewEventKind,
} from "#/features/shared/instructor-review/types";

const SYSTEM_KINDS: Record<
	Exclude<ReviewEventKind, "message">,
	{ label: string; variant: "success" | "danger" | "info" | "warning" }
> = {
	submitted: { label: "Application submitted", variant: "info" },
	resubmitted: { label: "Re-applied", variant: "warning" },
	approved: { label: "Approved", variant: "success" },
	rejected: { label: "Changes requested", variant: "danger" },
};

function toChatMessage(
	event: IInstructorReviewEvent,
	viewerRole: "admin" | "instructor",
): IChatMessage {
	const isOwn = event.authorRole === viewerRole;
	const system = event.kind === "message" ? null : SYSTEM_KINDS[event.kind];

	return {
		id: String(event.id),
		authorId: event.authorRole,
		authorName: isOwn
			? "You"
			: (event.author?.name ??
				(event.authorRole === "admin" ? "Reviewer" : "Applicant")),
		authorImage: event.author?.image,
		createdAt: event.createdAt,
		isOwn,
		variant: system ? "outline" : undefined,
		headerExtra: system ? (
			<Badge variant={system.variant}>{system.label}</Badge>
		) : event.scope === "kyc" ? (
			<Badge variant="neutral">Identity</Badge>
		) : null,
		body: event.message ? (
			<span className="whitespace-pre-wrap">{event.message}</span>
		) : (
			<span className="flex items-center gap-1.5 text-muted-foreground">
				{event.kind === "approved" ? (
					<CheckCircle2Icon className="size-3.5" />
				) : event.kind === "rejected" ? (
					<XCircleIcon className="size-3.5" />
				) : (
					<SendHorizonalIcon className="size-3.5" />
				)}
				{system?.label ?? "Update"}
			</span>
		),
	};
}

export function VerificationThread({
	viewerRole,
	profileId,
	readOnly = false,
}: {
	viewerRole: "admin" | "instructor";
	profileId?: string;
	readOnly?: boolean;
}) {
	const isAdmin = viewerRole === "admin";

	const adminThread = useQuery({
		...getReviewThreadOptions(profileId ?? ""),
		enabled: isAdmin && !!profileId,
	});
	const ownThread = useQuery({
		...getMyReviewThreadOptions(),
		enabled: !isAdmin,
	});
	const { data: events, isLoading } = isAdmin ? adminThread : ownThread;

	const adminPost = usePostReviewMessage(profileId ?? "");
	const instructorPost = usePostMyReviewMessage();
	const post = isAdmin ? adminPost : instructorPost;

	if (isLoading) return <LoadingState text="Loading conversation…" />;

	const messages = (events ?? []).map((event) =>
		toChatMessage(event, viewerRole),
	);

	return (
		<div className="flex min-h-0 flex-1 flex-col gap-3">
			<ChatThread
				messages={messages}
				className="min-h-64 flex-1"
				emptyState={
					<EmptyState
						title={
							isAdmin
								? "No conversation yet, leave a note when you request changes."
								: "No messages yet. Anything a reviewer asks for will appear here."
						}
					/>
				}
			/>

			{!readOnly && (
				<ChatComposer
					placeholder={
						isAdmin ? "Explain what needs changing…" : "Reply to the reviewer…"
					}
					isPending={post.isPending}
					onSend={(message) => post.mutate(message)}
				/>
			)}
		</div>
	);
}
