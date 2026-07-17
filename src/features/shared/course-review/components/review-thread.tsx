import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { DeleteDialog } from "#/components/shared/dialog/delete-dialog";
import { Badge } from "#/components/ui/badge";
import { Bubble, BubbleContent } from "#/components/ui/bubble";
import { Button } from "#/components/ui/button";
import { Empty, EmptyDescription, EmptyTitle } from "#/components/ui/empty";
import {
	Message,
	MessageContent,
	MessageHeader,
} from "#/components/ui/message";
import {
	MessageScroller,
	MessageScrollerButton,
	MessageScrollerContent,
	MessageScrollerProvider,
	MessageScrollerViewport,
} from "#/components/ui/message-scroller";
import { Spinner } from "#/components/ui/spinner";
import { Textarea } from "#/components/ui/textarea";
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
import { formatDateTime } from "#/lib/date";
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
			return { label: "Accepted", variant: "default" };
		case "rejected":
			return { label: "Rejected", variant: "destructive" };
		case "countered":
			return { label: "Countered", variant: "secondary" };
		default:
			return { label: "Pending", variant: "secondary" };
	}
};

function EventItem({ event, role }: { event: IReviewEvent; role: ReviewRole }) {
	const isOwn = event.authorRole === role;
	const authorLabel = isOwn
		? "You"
		: (event.author?.name ??
			(event.authorRole === "admin" ? "Admin" : "Instructor"));

	return (
		<Message align={isOwn ? "end" : "start"}>
			<MessageContent>
				<MessageHeader>
					<span>{authorLabel}</span>
					<span className="ml-auto font-normal">
						{formatDateTime(event.createdAt)}
					</span>
				</MessageHeader>
				<Bubble variant={isOwn ? "default" : "muted"}>
					<BubbleContent>
						{event.percentage !== null ? (
							<div className="flex items-center gap-2">
								<span>
									Proposed{" "}
									<span className="font-medium">{event.percentage}%</span>{" "}
									revenue split
								</span>
								{event.status && (
									<Badge variant={offerStatusBadge(event.status).variant}>
										{offerStatusBadge(event.status).label}
									</Badge>
								)}
							</div>
						) : (
							event.message
						)}
					</BubbleContent>
				</Bubble>
			</MessageContent>
		</Message>
	);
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
	status: "draft" | "pending" | "reviewed";
	splitPercentage: string | null;
	isPublished: boolean;
}) {
	const { data: events, isLoading } = useQuery(
		getReviewThreadOptions(courseId),
	);
	const [feedback, setFeedback] = useState("");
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
	const postFeedback = usePostFeedback(courseId);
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
					<Badge variant={status === "reviewed" ? "default" : "secondary"}>
						{status === "draft"
							? "Draft"
							: status === "pending"
								? "Pending review"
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

			{thread.length === 0 ? (
				<Empty>
					<EmptyTitle>No review activity yet</EmptyTitle>
					<EmptyDescription>
						Feedback and revenue-split negotiation will appear here.
					</EmptyDescription>
				</Empty>
			) : (
				<MessageScrollerProvider>
					<MessageScroller className="h-96 rounded-lg border">
						<MessageScrollerViewport>
							<MessageScrollerContent className="p-3">
								{thread.map((event) => (
									<EventItem key={event.id} event={event} role={role} />
								))}
							</MessageScrollerContent>
						</MessageScrollerViewport>
						<MessageScrollerButton />
					</MessageScroller>
				</MessageScrollerProvider>
			)}

			{canUpdate && (
				<div className="flex flex-col items-stretch gap-2 sm:flex-row sm:items-end">
					<Textarea
						placeholder="Leave feedback…"
						value={feedback}
						onChange={(e) => setFeedback(e.target.value)}
						className="sm:flex-1"
					/>
					<Button
						variant="outline"
						className="shrink-0"
						disabled={!feedback.trim() || postFeedback.isPending}
						onClick={() =>
							postFeedback.mutate(
								{ message: feedback.trim() },
								{ onSuccess: () => setFeedback("") },
							)
						}
					>
						{postFeedback.isPending && <Spinner />} Send feedback
					</Button>
				</div>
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
