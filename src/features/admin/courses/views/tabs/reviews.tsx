"use client";

import { useQuery } from "@tanstack/react-query";
import { GripVerticalIcon, StarIcon, TrashIcon } from "lucide-react";
import { useState } from "react";
import { AsyncListContent } from "#/components/shared/async-list-content";
import { DeleteDialog } from "#/components/shared/dialog/delete-dialog";
import { TabCard } from "#/components/shared/tab-card";
import { Button } from "#/components/ui/button";
import { CardContent } from "#/components/ui/card";
import {
	Item,
	ItemActions,
	ItemContent,
	ItemDescription,
	ItemMedia,
	ItemTitle,
} from "#/components/ui/item";
import {
	useDeleteReview,
	useUpdateReview,
} from "#/features/admin/courses/mutations";
import { getCourseReviewsOptions } from "#/features/admin/courses/queries";
import type { IReview } from "#/features/admin/courses/types";
import { ReviewsEmptyArt } from "#/features/shared/courses/components/course-illustrations";

function CourseReviewItem({ item }: { item: IReview }) {
	const [isDeleteOpen, setIsDeleteOpen] = useState(false);

	const updateMutation = useUpdateReview(item.courseId);
	const deleteMutation = useDeleteReview(item.courseId, () =>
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
							onClick={() =>
								updateMutation.mutate({
									id: item.id,
									data: { isPublished: true },
								})
							}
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

export function CourseReviewsTab({ courseId }: { courseId: string }) {
	const { data, isLoading } = useQuery(getCourseReviewsOptions(courseId));

	const reviews = data?.data ?? [];

	return (
		<TabCard
			icon={<StarIcon className="size-5" />}
			title="Reviews"
			description="Student feedback for this course."
		>
			<CardContent className="flex min-h-0 flex-1 flex-col overflow-y-auto pt-5">
				<AsyncListContent
					isLoading={isLoading}
					isEmpty={reviews.length === 0}
					emptyArt={<ReviewsEmptyArt />}
					emptyTitle="No reviews yet"
					emptyDescription="Reviews left by students will show up here."
				>
					<div className="grid grid-cols-1 gap-2 md:grid-cols-2">
						{reviews.map((item) => (
							<CourseReviewItem key={item.id} item={item} />
						))}
					</div>
				</AsyncListContent>
			</CardContent>
		</TabCard>
	);
}
