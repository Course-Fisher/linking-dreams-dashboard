import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { DeleteDialog } from "#/components/shared/dialog/delete-dialog";
import { Badge } from "#/components/ui/badge";
import { Button } from "#/components/ui/button";
import { Empty, EmptyDescription, EmptyTitle } from "#/components/ui/empty";
import { Spinner } from "#/components/ui/spinner";
import {
	useProposeSplitOffer,
	useRespondSplitOffer,
} from "#/features/admin/instructors/mutations";
import { getSplitOffersOptions } from "#/features/admin/instructors/queries";
import type { ISplitOffer } from "#/features/admin/instructors/types";
import { CounterOfferDialog } from "./counter-offer-dialog";

const statusBadge = (
	status: ISplitOffer["status"],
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

export function SplitNegotiationTab({ profileId }: { profileId: number }) {
	const { data: offers, isLoading } = useQuery(
		getSplitOffersOptions(profileId),
	);
	const [isCounterOpen, setIsCounterOpen] = useState(false);
	const [isAcceptOpen, setIsAcceptOpen] = useState(false);
	const [isRejectOpen, setIsRejectOpen] = useState(false);

	const proposeOffer = useProposeSplitOffer(profileId, {
		onSuccess: () => setIsCounterOpen(false),
	});
	const respondOffer = useRespondSplitOffer(profileId, {
		onSuccess: () => {
			setIsAcceptOpen(false);
			setIsRejectOpen(false);
		},
	});

	if (isLoading) {
		return (
			<div className="flex min-h-[200px] items-center justify-center">
				<Spinner className="size-8" />
			</div>
		);
	}

	const thread = offers ?? [];
	const latest = thread[0];
	const canRespond =
		latest?.proposedBy === "instructor" && latest.status === "pending";

	return (
		<div className="flex flex-col gap-4">
			{thread.length === 0 ? (
				<Empty>
					<EmptyTitle>No split proposed yet</EmptyTitle>
					<EmptyDescription>
						Propose a revenue split percentage to start the negotiation.
					</EmptyDescription>
				</Empty>
			) : (
				<div className="flex flex-col gap-2">
					{thread.map((offer) => {
						const badge = statusBadge(offer.status);
						return (
							<div
								key={offer.id}
								className="flex items-center justify-between p-3 rounded-lg border"
							>
								<div>
									<p className="text-sm font-medium">
										{offer.proposedBy === "admin" ? "You" : "Instructor"}{" "}
										proposed {offer.percentage}%
									</p>
									<p className="text-xs text-muted-foreground">
										{new Date(offer.createdAt).toLocaleString()}
									</p>
								</div>
								<Badge variant={badge.variant}>{badge.label}</Badge>
							</div>
						);
					})}
				</div>
			)}

			<div className="flex gap-2">
				{canRespond && (
					<>
						<Button size="sm" onClick={() => setIsAcceptOpen(true)}>
							Accept
						</Button>
						<Button
							size="sm"
							variant="destructive"
							onClick={() => setIsRejectOpen(true)}
						>
							Reject
						</Button>
					</>
				)}
				<Button
					size="sm"
					variant="outline"
					onClick={() => setIsCounterOpen(true)}
				>
					{thread.length === 0 ? "Propose split" : "Counter offer"}
				</Button>
			</div>

			<CounterOfferDialog
				isOpen={isCounterOpen}
				onOpenChange={setIsCounterOpen}
				isPending={proposeOffer.isPending}
				title={
					thread.length === 0 ? "Propose a revenue split" : "Counter offer"
				}
				description="This percentage is the share the instructor keeps of every enrollment on their courses."
				onConfirm={(percentage) =>
					proposeOffer.mutate({ profileId, payload: { percentage } })
				}
			/>

			{isAcceptOpen && latest && (
				<DeleteDialog
					isOpen={isAcceptOpen}
					onOpenChange={setIsAcceptOpen}
					isPending={respondOffer.isPending}
					title="Accept this split?"
					description={`The instructor will keep ${latest.percentage}% of every enrollment on their courses. This is one of the two requirements to unlock course creation.`}
					confirmLabel="Accept"
					confirmVariant="default"
					onConfirm={() =>
						respondOffer.mutate({
							profileId,
							offerId: latest.id,
							payload: { action: "accept" },
						})
					}
				/>
			)}

			{isRejectOpen && latest && (
				<DeleteDialog
					isOpen={isRejectOpen}
					onOpenChange={setIsRejectOpen}
					isPending={respondOffer.isPending}
					title="Reject this offer?"
					description="The instructor's proposed split will be rejected. You can counter with your own percentage instead."
					confirmLabel="Reject"
					confirmVariant="destructive"
					onConfirm={() =>
						respondOffer.mutate({
							profileId,
							offerId: latest.id,
							payload: { action: "reject" },
						})
					}
				/>
			)}
		</div>
	);
}
