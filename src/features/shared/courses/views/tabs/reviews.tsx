"use client";

import { useQuery } from "@tanstack/react-query";
import { GripVerticalIcon, TrashIcon } from "lucide-react";
import { useState } from "react";
import { DeleteDialog } from "#/components/shared/dialog/delete-dialog";
import { LoadingState } from "#/components/shared/loading-state";
import { Button } from "#/components/ui/button";
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "#/components/ui/card";
import {
	useDeleteReview,
	useUpdateReview,
} from "#/features/shared/reviews/mutations";
import { getCourseReviewsOptions } from "#/features/shared/reviews/queries";
import type { IReview } from "#/features/shared/reviews/types";
import {
	Item,
	ItemActions,
	ItemContent,
	ItemDescription,
	ItemMedia,
	ItemTitle,
} from "@/components/ui/item";

function CourseReviewItem({
	item,
	isAdmin,
}: {
	item: IReview;
	isAdmin?: boolean;
}) {
	const [isDeleteOpen, setIsDeleteOpen] = useState(false);

	const updateMutation = useUpdateReview(!!isAdmin, item.courseId, () => {});
	const deleteMutation = useDeleteReview(!!isAdmin, item.courseId, () =>
		setIsDeleteOpen(false),
	);

	return (
		<>
			<Item variant={item.isPublished ? "primary" : "muted"}>
				<ItemMedia variant="icon">
					<GripVerticalIcon />
				</ItemMedia>
				<ItemContent>
					<ItemTitle>{item.student?.name}</ItemTitle>
					<ItemDescription>{item.comment}</ItemDescription>
				</ItemContent>
				<ItemActions>
					{!item.isPublished && (
						<Button
							size="sm"
							onClick={() => {
								updateMutation.mutate({
									id: item.id,
									data: { isPublished: true },
								});
							}}
						>
							Publish
						</Button>
					)}
					<Button
						variant="destructive"
						size="icon-sm"
						onClick={() => setIsDeleteOpen(true)}
					>
						<TrashIcon />
					</Button>
				</ItemActions>
			</Item>

			{isDeleteOpen && (
				<DeleteDialog
					isOpen={isDeleteOpen}
					onOpenChange={setIsDeleteOpen}
					isPending={deleteMutation.isPending}
					onConfirm={() => deleteMutation.mutate(item.id)}
				/>
			)}
		</>
	);
}

export function CourseReviewsTab({
	courseId,
	isAdmin,
}: {
	courseId: string;
	isAdmin?: boolean;
}) {
	const { data, isLoading } = useQuery(
		getCourseReviewsOptions(!!isAdmin, courseId),
	);

	return (
		<Card>
			<CardHeader>
				<CardTitle>Course Reviews</CardTitle>
				<CardDescription>Manage reviews</CardDescription>
			</CardHeader>
			<CardContent>
				{isLoading ? (
					<LoadingState />
				) : (
					<div className="grid grid-cols-1 md:grid-cols-2 gap-2">
						{data?.data.map((item) => (
							<CourseReviewItem key={item.id} item={item} isAdmin={isAdmin} />
						))}
					</div>
				)}
			</CardContent>
		</Card>
	);
}
