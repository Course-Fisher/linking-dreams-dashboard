import { useInfiniteQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { useState } from "react";
import { DeleteDialog } from "#/components/shared/dialog/delete-dialog";
import { Button } from "#/components/ui/button";
import {
	Card,
	CardContent,
	CardFooter,
	CardHeader,
	CardTitle,
} from "#/components/ui/card";
import { Empty, EmptyDescription, EmptyTitle } from "#/components/ui/empty";
import {
	Item,
	ItemActions,
	ItemContent,
	ItemDescription,
	ItemMedia,
	ItemTitle,
} from "#/components/ui/item";
import { Spinner } from "#/components/ui/spinner";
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
				<DeleteDialog
					isOpen={isRejectDialogOpen}
					onOpenChange={setIsRejectDialogOpen}
					isPending={reviewProfile.isPending}
					title="Reject this application?"
					description="The instructor's onboarding application will be marked as rejected. They can re-apply later."
					confirmLabel="Reject"
					confirmVariant="destructive"
					onConfirm={() =>
						reviewProfile.mutate({
							id: item.id,
							payload: { action: "reject" },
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
		<Card>
			<CardHeader>
				<CardTitle>Pending Requests</CardTitle>
			</CardHeader>
			<CardContent>
				{isLoading ? (
					<div className="flex min-h-[200px] items-center justify-center">
						<Spinner className="size-8" />
					</div>
				) : profiles.length === 0 ? (
					<Empty>
						<EmptyTitle>No pending requests</EmptyTitle>
						<EmptyDescription>
							Pending instructor requests will appear here.
						</EmptyDescription>
					</Empty>
				) : (
					<div className="flex flex-col gap-2">
						{profiles.map((profile) => (
							<InstructorItem key={profile.id} item={profile} />
						))}
					</div>
				)}
			</CardContent>

			{hasNextPage && (
				<CardFooter>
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
				</CardFooter>
			)}
		</Card>
	);
};

export default InstructorPendingRequestsTab;
