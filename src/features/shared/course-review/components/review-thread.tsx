import { useQuery } from "@tanstack/react-query";
import { MessagesSquareIcon } from "lucide-react";
import { useState } from "react";
import { ChatComposer } from "#/components/shared/chat/chat-composer";
import { ChatThread } from "#/components/shared/chat/chat-thread";
import type { IChatMessage } from "#/components/shared/chat/group-messages";
import { DeleteDialog } from "#/components/shared/dialog/delete-dialog";
import { Badge } from "#/components/ui/badge";
import { Button } from "#/components/ui/button";
import {
	Empty,
	EmptyDescription,
	EmptyHeader,
	EmptyMedia,
	EmptyTitle,
} from "#/components/ui/empty";
import { Spinner } from "#/components/ui/spinner";
import {
	usePostFeedback,
	useProposeSplitOffer,
	usePublishCourse,
	useRequestChanges,
	useRespondSplitOffer,
	useSubmitForReview,
} from "#/features/shared/course-review/mutations";
import { getReviewThreadOptions } from "#/features/shared/course-review/queries";
import type { ReviewRole } from "#/features/shared/course-review/services";
import type { IReviewEvent } from "#/features/shared/course-review/types";
import { useHasPermission } from "#/features/shared/organization/use-permission";
import { ProposeSplitDialog } from "./propose-split-dialog";
import { RequestChangesDialog } from "./request-changes-dialog";

const offerStatusBadge = (
	status: NonNullable<IReviewEvent["status"]>,
): {
	label: string;
	variant: React.ComponentProps<typeof Badge>["variant"];
} => {
	switch (status) {
		case "accepted":
			return { label: "Accepted", variant: "success" };
		case "rejected":
			return { label: "Rejected", variant: "danger" };
		case "countered":
			return { label: "Countered", variant: "info" };
		default:
			return { label: "Pending", variant: "warning" };
	}
};

function toChatMessage(event: IReviewEvent, role: ReviewRole): IChatMessage {
	const isOwn = event.authorRole === role;
	const isOffer = event.percentage !== null;

	return {
		id: String(event.id),
		authorId: event.authorRole,
		authorName: isOwn
			? "You"
			: (event.author?.name ??
				(event.authorRole === "admin" ? "Admin" : "Instructor")),
		createdAt: event.createdAt,
		isOwn,
		variant: isOffer ? "outline" : undefined,
		body: isOffer ? (
			<div className="flex flex-col gap-1">
				<span className="font-bold">{event.percentage}% revenue split</span>
				<span className="text-muted-foreground">
					Proposed share of every enrollment on this course.
				</span>
			</div>
		) : (
			<span className="whitespace-pre-wrap">{event.message}</span>
		),
		headerExtra:
			isOffer && event.status ? (
				<Badge variant={offerStatusBadge(event.status).variant}>
					{offerStatusBadge(event.status).label}
				</Badge>
			) : null,
	};
}

export function ReviewThread({
	role,
	courseId,
	status,
	splitPercentage,
	isPublished,
}: {
	role: ReviewRole;
	courseId: string;
	status: "draft" | "pending" | "reviewed" | "rejected";
	splitPercentage: string | null;
	isPublished: boolean;
}) {
	const { data: events, isLoading } = useQuery(
		getReviewThreadOptions(courseId),
	);
	const [isProposeOpen, setIsProposeOpen] = useState(false);
	const [isAcceptOpen, setIsAcceptOpen] = useState(false);
	const [isRejectOpen, setIsRejectOpen] = useState(false);
	const [isRequestChangesOpen, setIsRequestChangesOpen] = useState(false);
	const canUpdate = useHasPermission("courses", "update");

	const submitForReview = useSubmitForReview(courseId);
	const publishCourse = usePublishCourse(courseId);
	const requestChanges = useRequestChanges(courseId, {
		onSuccess: () => setIsRequestChangesOpen(false),
	});
	const postFeedback = usePostFeedback(courseId, role);
	const proposeOffer = useProposeSplitOffer(courseId, {
		onSuccess: () => setIsProposeOpen(false),
	});
	const respondOffer = useRespondSplitOffer(courseId, {
		onSuccess: () => {
			setIsAcceptOpen(false);
			setIsRejectOpen(false);
		},
	});

	if (isLoading) {
		return (
			<div className="flex min-h-[160px] items-center justify-center">
				<Spinner className="size-8" />
			</div>
		);
	}

	const thread = events ?? [];
	const latestOffer = thread.find((e) => e.percentage !== null) ?? null;
	const canRespond =
		latestOffer?.status === "pending" && latestOffer.authorRole !== role;

	return (
		<div className="flex flex-col gap-4">
			<div className="flex flex-wrap items-center justify-between gap-2">
				<div className="flex items-center gap-2">
					<Badge
						variant={
							status === "reviewed"
								? "default"
								: status === "rejected"
									? "destructive"
									: "secondary"
						}
					>
						{status === "draft"
							? "Draft"
							: status === "pending"
								? "Pending review"
								: status === "rejected"
									? "Rejected"
									: "Reviewed"}
					</Badge>
					{splitPercentage !== null && (
						<Badge variant="outline">{splitPercentage}% split agreed</Badge>
					)}
				</div>

				{role === "instructor" && status !== "pending" && canUpdate && (
					<Button
						size="sm"
						onClick={() => submitForReview.mutate()}
						disabled={submitForReview.isPending}
					>
						{submitForReview.isPending && <Spinner />}{" "}
						{isPublished
							? "Submit for review to unpublish"
							: "Submit for review"}
					</Button>
				)}

				{role === "instructor" && status === "pending" && (
					<span className="text-muted-foreground text-sm">
						Waiting for admin review
					</span>
				)}

				{role === "admin" && status === "pending" && canUpdate && (
					<div className="flex items-center gap-2">
						<Button
							size="sm"
							variant="outline"
							onClick={() => setIsRequestChangesOpen(true)}
						>
							Request changes
						</Button>
						<Button
							size="sm"
							onClick={() => publishCourse.mutate()}
							disabled={publishCourse.isPending || splitPercentage === null}
							title={
								splitPercentage === null
									? "Agree on a revenue split before publishing"
									: undefined
							}
						>
							{publishCourse.isPending && <Spinner />} Publish course
						</Button>
					</div>
				)}

				{role === "admin" &&
					status === "reviewed" &&
					!isPublished &&
					canUpdate && (
						<Button
							size="sm"
							onClick={() => publishCourse.mutate()}
							disabled={publishCourse.isPending || splitPercentage === null}
							title={
								splitPercentage === null
									? "Agree on a revenue split before publishing"
									: undefined
							}
						>
							{publishCourse.isPending && <Spinner />} Publish course
						</Button>
					)}
			</div>

			<ChatThread
				className="h-96"
				messages={thread.map((event) => toChatMessage(event, role))}
				emptyState={
					<Empty className="border-none">
						<EmptyHeader>
							<EmptyMedia variant="icon">
								<MessagesSquareIcon />
							</EmptyMedia>
							<EmptyTitle>No review activity yet</EmptyTitle>
							<EmptyDescription>
								Feedback and revenue-split negotiation will appear here.
							</EmptyDescription>
						</EmptyHeader>
					</Empty>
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

			{canUpdate && (
				<div className="flex flex-wrap items-center gap-2">
					{canRespond && (
						<>
							<Button size="sm" onClick={() => setIsAcceptOpen(true)}>
								Accept split
							</Button>
							<Button
								size="sm"
								variant="destructive"
								onClick={() => setIsRejectOpen(true)}
							>
								Reject split
							</Button>
						</>
					)}
					<Button
						size="sm"
						variant="outline"
						onClick={() => setIsProposeOpen(true)}
					>
						{latestOffer ? "Counter offer" : "Propose split"}
					</Button>
				</div>
			)}

			<ProposeSplitDialog
				isOpen={isProposeOpen}
				onOpenChange={setIsProposeOpen}
				isPending={proposeOffer.isPending}
				title={latestOffer ? "Counter offer" : "Propose a revenue split"}
				description="This is the percentage of every enrollment on this course the instructor keeps."
				onConfirm={(percentage) => proposeOffer.mutate({ percentage })}
			/>

			{isAcceptOpen && latestOffer && (
				<DeleteDialog
					isOpen={isAcceptOpen}
					onOpenChange={setIsAcceptOpen}
					isPending={respondOffer.isPending}
					title="Accept this split?"
					description={`${latestOffer.percentage}% will be set as this course's revenue split.`}
					confirmLabel="Accept"
					confirmVariant="default"
					onConfirm={() =>
						respondOffer.mutate({
							offerId: latestOffer.id,
							payload: { action: "accept" },
						})
					}
				/>
			)}

			{isRejectOpen && latestOffer && (
				<DeleteDialog
					isOpen={isRejectOpen}
					onOpenChange={setIsRejectOpen}
					isPending={respondOffer.isPending}
					title="Reject this offer?"
					description="You can counter with a different percentage instead."
					confirmLabel="Reject"
					confirmVariant="destructive"
					onConfirm={() =>
						respondOffer.mutate({
							offerId: latestOffer.id,
							payload: { action: "reject" },
						})
					}
				/>
			)}

			<RequestChangesDialog
				isOpen={isRequestChangesOpen}
				onOpenChange={setIsRequestChangesOpen}
				isPending={requestChanges.isPending}
				onConfirm={(message) => requestChanges.mutate({ message })}
			/>
		</div>
	);
}
