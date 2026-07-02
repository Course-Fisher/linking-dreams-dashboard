import { useInfiniteQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { useState } from "react";
import { DeleteDialog } from "#/components/shared/dialog/delete-dialog";
import { EmptyState } from "#/components/shared/empty-state";
import { ListCard } from "#/components/shared/list-card";
import { LoadingState } from "#/components/shared/loading-state";
import { Button } from "#/components/ui/button";
import {
	Item,
	ItemActions,
	ItemContent,
	ItemDescription,
	ItemMedia,
	ItemTitle,
} from "#/components/ui/item";
import { Spinner } from "#/components/ui/spinner";
import { InstructorsEmptyArt } from "#/features/admin/instructors/components/instructor-illustrations";
import { RejectInstructorDialog } from "#/features/admin/instructors/components/reject-dialog";
import { useReviewProfile } from "#/features/admin/instructors/mutations";
import { getAdminOnboardingProfilesOptions } from "#/features/admin/instructors/queries";
import type { IAdminInstructorProfile } from "#/features/admin/instructors/types";

function InstructorItem({ item }: { item: IAdminInstructorProfile }) {
	const [isApproveDialogOpen, setIsApproveDialogOpen] = useState(false);
	const [isRejectDialogOpen, setIsRejectDialogOpen] = useState(false);

	const reviewProfile = useReviewProfile({
		onSuccess: () => {
			setIsApproveDialogOpen(false);
			setIsRejectDialogOpen(false);
		},
	});

	return (
		<>
			<Item variant="muted" size="default">
				<ItemMedia variant="image">
					<img src={item.profileImage} alt={item.user.name} />
				</ItemMedia>
				<ItemContent>
					<ItemTitle className="line-clamp-1">
						<Link
							to="/admin/instructors/$instructorId"
							params={{ instructorId: String(item.id) }}
							className="hover:underline"
						>
							{item.user.name}
						</Link>
					</ItemTitle>
					<ItemDescription className="line-clamp-1">
						{item.user.email} <span className="mx-1">|</span> {item.phoneNumber}
					</ItemDescription>
				</ItemContent>
				<ItemActions>
					<Button size="sm" onClick={() => setIsApproveDialogOpen(true)}>
						Approve
					</Button>
					<Button
						size="sm"
						variant="destructive"
						onClick={() => setIsRejectDialogOpen(true)}
					>
						Reject
					</Button>
				</ItemActions>
			</Item>

			{isApproveDialogOpen && (
				<DeleteDialog
					isOpen={isApproveDialogOpen}
					onOpenChange={setIsApproveDialogOpen}
					isPending={reviewProfile.isPending}
					title="Approve instructor?"
					description="This will grant the instructor access to create and publish courses on the platform."
					confirmLabel="Approve"
					confirmVariant="default"
					onConfirm={() =>
						reviewProfile.mutate({
							id: item.id,
							payload: { action: "approve" },
						})
					}
				/>
			)}

			{isRejectDialogOpen && (
				<RejectInstructorDialog
					isOpen={isRejectDialogOpen}
					onOpenChange={setIsRejectDialogOpen}
					isPending={reviewProfile.isPending}
					onConfirm={(reason) =>
						reviewProfile.mutate({
							id: item.id,
							payload: { action: "reject", reason },
						})
					}
				/>
			)}
		</>
	);
}

const InstructorPendingRequestsTab = () => {
	const { data, isLoading, isFetchingNextPage, hasNextPage, fetchNextPage } =
		useInfiniteQuery(getAdminOnboardingProfilesOptions({ status: "pending" }));

	const profiles = data?.pages.flatMap((page) => page.data) ?? [];

	return (
		<ListCard
			title="Pending Requests"
			isLoading={isLoading}
			isEmpty={profiles.length === 0}
			loading={
				<LoadingState
					art={<InstructorsEmptyArt />}
					text="Loading instructors…"
				/>
			}
			empty={
				<EmptyState
					art={<InstructorsEmptyArt />}
					title="No pending requests"
					description="Pending instructor requests will appear here."
				/>
			}
			footer={
				hasNextPage && (
					<div className="flex w-full justify-center">
						<Button
							variant="outline"
							onClick={() => fetchNextPage()}
							disabled={isFetchingNextPage}
						>
							{isFetchingNextPage ? <Spinner className="mr-2" /> : null}
							Load More
						</Button>
					</div>
				)
			}
		>
			<div className="flex flex-col gap-2">
				{profiles.map((profile) => (
					<InstructorItem key={profile.id} item={profile} />
				))}
			</div>
		</ListCard>
	);
};

export default InstructorPendingRequestsTab;
