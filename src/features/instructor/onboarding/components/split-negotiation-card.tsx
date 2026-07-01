import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { z } from "zod";
import { useAppForm } from "#/components/form";
import { DeleteDialog } from "#/components/shared/dialog/delete-dialog";
import { Badge } from "#/components/ui/badge";
import { Button } from "#/components/ui/button";
import { FieldGroup } from "#/components/ui/field";
import { Spinner } from "#/components/ui/spinner";
import {
	useProposeSplitOffer,
	useRespondSplitOffer,
} from "#/features/instructor/onboarding/mutations";
import { getSplitOffersOptions } from "#/features/instructor/onboarding/queries";
import type { ISplitOffer } from "#/features/instructor/onboarding/types";

const offerSchema = z.object({ percentage: z.number().min(0).max(100) });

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

function ProposeDialog({
	isOpen,
	onOpenChange,
	isPending,
	title,
	onConfirm,
}: {
	isOpen: boolean;
	onOpenChange: (open: boolean) => void;
	isPending: boolean;
	title: string;
	onConfirm: (percentage: number) => void;
}) {
	const form = useAppForm({
		defaultValues: { percentage: 0 },
		validators: { onSubmit: offerSchema },
		onSubmit: ({ value }) => onConfirm(value.percentage),
	});

	return (
		<DeleteDialog
			isOpen={isOpen}
			onOpenChange={(open) => {
				if (!open) form.reset();
				onOpenChange(open);
			}}
			isPending={isPending}
			title={title}
			description="This is the percentage of every enrollment on your courses that you'll keep."
			confirmLabel="Submit"
			confirmVariant="default"
			onConfirm={() => form.handleSubmit()}
		>
			<FieldGroup>
				<form.AppField name="percentage">
					{(field) => (
						<field.NumberField
							label="Split percentage"
							suffix="%"
							min={0}
							max={100}
						/>
					)}
				</form.AppField>
			</FieldGroup>
		</DeleteDialog>
	);
}

export function SplitNegotiationCard() {
	const { data: offers, isLoading } = useQuery(getSplitOffersOptions());
	const [isProposeOpen, setIsProposeOpen] = useState(false);
	const [isAcceptOpen, setIsAcceptOpen] = useState(false);
	const [isRejectOpen, setIsRejectOpen] = useState(false);

	const proposeOffer = useProposeSplitOffer({
		onSuccess: () => setIsProposeOpen(false),
	});
	const respondOffer = useRespondSplitOffer({
		onSuccess: () => {
			setIsAcceptOpen(false);
			setIsRejectOpen(false);
		},
	});

	if (isLoading) {
		return (
			<div className="flex justify-center py-4">
				<Spinner className="size-5" />
			</div>
		);
	}

	const thread = offers ?? [];
	const latest = thread[0];
	const canRespond =
		latest?.proposedBy === "admin" && latest.status === "pending";

	return (
		<div className="w-full rounded-xl border bg-muted/30 p-5 text-left text-sm">
			<div className="mb-3 flex items-center justify-between">
				<p className="font-medium text-sm">Revenue split</p>
				{latest && (
					<Badge variant={statusBadge(latest.status).variant}>
						{statusBadge(latest.status).label}
					</Badge>
				)}
			</div>

			{thread.length === 0 ? (
				<p className="text-muted-foreground mb-3">
					Propose the percentage of each sale you'd like to keep. The admin will
					review and can accept or counter it.
				</p>
			) : (
				<div className="mb-3 flex flex-col gap-1.5">
					{thread.map((offer) => (
						<p key={offer.id} className="text-muted-foreground">
							{offer.proposedBy === "instructor" ? "You" : "Admin"} proposed{" "}
							<span className="font-medium text-foreground">
								{offer.percentage}%
							</span>
						</p>
					))}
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
					onClick={() => setIsProposeOpen(true)}
				>
					{thread.length === 0 ? "Propose split" : "Counter offer"}
				</Button>
			</div>

			<ProposeDialog
				isOpen={isProposeOpen}
				onOpenChange={setIsProposeOpen}
				isPending={proposeOffer.isPending}
				title={
					thread.length === 0 ? "Propose a revenue split" : "Counter offer"
				}
				onConfirm={(percentage) => proposeOffer.mutate({ percentage })}
			/>

			{isAcceptOpen && latest && (
				<DeleteDialog
					isOpen={isAcceptOpen}
					onOpenChange={setIsAcceptOpen}
					isPending={respondOffer.isPending}
					title="Accept this split?"
					description={`You'll keep ${latest.percentage}% of every enrollment on your courses. This is one of the two requirements to unlock course creation.`}
					confirmLabel="Accept"
					confirmVariant="default"
					onConfirm={() =>
						respondOffer.mutate({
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
					description="The admin's proposed split will be rejected. You can counter with your own percentage instead."
					confirmLabel="Reject"
					confirmVariant="destructive"
					onConfirm={() =>
						respondOffer.mutate({
							offerId: latest.id,
							payload: { action: "reject" },
						})
					}
				/>
			)}
		</div>
	);
}
