"use client";

import { useInfiniteQuery } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { PlusIcon } from "lucide-react";
import { EmptyState } from "#/components/shared/empty-state";
import { ListCard } from "#/components/shared/list-card";
import { LoadingState } from "#/components/shared/loading-state";
import { Button } from "#/components/ui/button";
import { Spinner } from "#/components/ui/spinner";
import { useDeleteCourse } from "#/features/instructor/courses/mutations";
import { getCoursesOptions } from "#/features/instructor/courses/queries";
import { CoursePreviewDialog } from "#/features/instructor/courses/views/details";
import { CoursesEmptyArt } from "#/features/shared/courses/components/course-illustrations";
import { CourseList } from "#/features/shared/courses/components/course-list";

export function CoursesView() {
	const navigate = useNavigate();
	const { data, isLoading, isFetchingNextPage, hasNextPage, fetchNextPage } =
		useInfiniteQuery(getCoursesOptions());
	const deleteMutation = useDeleteCourse();
	const courses = data?.pages.flatMap((page) => page.data) ?? [];

	return (
		<ListCard
			title="My Courses"
			description="Manage your courses"
			action={
				<Button onClick={() => navigate({ to: "/instructor/courses/create" })}>
					<PlusIcon />
					Create
				</Button>
			}
			isLoading={isLoading}
			isEmpty={courses.length === 0}
			loading={
				<LoadingState art={<CoursesEmptyArt />} text="Loading courses…" />
			}
			empty={
				<EmptyState
					art={<CoursesEmptyArt />}
					title="No courses yet — create your first one to get started."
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
							{isFetchingNextPage ? (
								<>
									<Spinner />
									Loading...
								</>
							) : (
								"Load More"
							)}
						</Button>
					</div>
				)
			}
		>
			<CourseList
				courses={courses}
				editRoute="/instructor/courses/$courseId/edit"
				deleteMutation={deleteMutation}
				renderPreview={(course, open, onOpenChange) => (
					<CoursePreviewDialog
						courseId={course.id}
						title={course.title}
						open={open}
						onOpenChange={onOpenChange}
					/>
				)}
			/>
		</ListCard>
	);
}
