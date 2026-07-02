"use client";

import { useInfiniteQuery } from "@tanstack/react-query";
import { EmptyState } from "#/components/shared/empty-state";
import { ListCard } from "#/components/shared/list-card";
import { LoadingState } from "#/components/shared/loading-state";
import { Button } from "#/components/ui/button";
import { Spinner } from "#/components/ui/spinner";
import { useDeleteCourse } from "#/features/admin/courses/mutations";
import { getCoursesOptions } from "#/features/admin/courses/queries";
import { CoursesEmptyArt } from "#/features/shared/courses/components/course-illustrations";
import { CourseList } from "#/features/shared/courses/components/course-list";

export function CoursesView() {
	const { data, isLoading, isFetchingNextPage, hasNextPage, fetchNextPage } =
		useInfiniteQuery(getCoursesOptions());
	const deleteMutation = useDeleteCourse();
	const courses = data?.pages.flatMap((page) => page.data) ?? [];

	return (
		<ListCard
			title="Course Management"
			description="Manage all courses"
			isLoading={isLoading}
			isEmpty={courses.length === 0}
			loading={
				<LoadingState art={<CoursesEmptyArt />} text="Loading courses…" />
			}
			empty={
				<EmptyState
					art={<CoursesEmptyArt />}
					title="No courses yet"
					description="Courses will appear here once instructors create them."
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
				editRoute="/admin/courses/$courseId/edit"
				deleteMutation={deleteMutation}
			/>
		</ListCard>
	);
}
