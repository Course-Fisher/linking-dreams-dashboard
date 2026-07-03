import { useInfiniteQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { useState } from "react";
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
	const [isRejectDialogOpen, setIsRejectDialogOpen] = useState(false);

	const reviewProfile = useReviewProfile({
		onSuccess: () => {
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
					<Button
						size="sm"
						variant="destructive"
						onClick={() => setIsRejectDialogOpen(true)}
					>
						Reject
					</Button>
				</ItemActions>
			</Item>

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

const InstructorApprovedRequestsTab = () => {
	const { data, isLoading, isFetchingNextPage, hasNextPage, fetchNextPage } =
		useInfiniteQuery(getAdminOnboardingProfilesOptions({ status: "approved" }));

	const profiles = data?.pages.flatMap((page) => page.data) ?? [];

	return (
		<ListCard
			title="Approved"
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
					title="No approved instructors"
					description="Approved instructors will appear here."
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

export default InstructorApprovedRequestsTab;
