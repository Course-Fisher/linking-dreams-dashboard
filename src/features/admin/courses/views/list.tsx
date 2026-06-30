"use client";

import { useInfiniteQuery } from "@tanstack/react-query";
import { Button } from "#/components/ui/button";
import {
	Card,
	CardContent,
	CardDescription,
	CardFooter,
	CardHeader,
	CardTitle,
} from "#/components/ui/card";
import { Spinner } from "#/components/ui/spinner";
import { useDeleteCourse } from "#/features/admin/courses/mutations";
import { getCoursesOptions } from "#/features/admin/courses/queries";
import { CourseList } from "#/features/shared/courses/components/course-list";

export function CoursesView() {
	const { data, isLoading, isFetchingNextPage, hasNextPage, fetchNextPage } =
		useInfiniteQuery(getCoursesOptions());
	const deleteMutation = useDeleteCourse();
	const courses = data?.pages.flatMap((page) => page.data) ?? [];

	return (
		<Card>
			<CardHeader>
				<CardTitle>Course Management</CardTitle>
				<CardDescription>Manage all courses</CardDescription>
			</CardHeader>
			<CardContent>
				<CourseList
					courses={courses}
					isLoading={isLoading}
					editRoute="/admin/courses/$courseId/edit"
					deleteMutation={deleteMutation}
					emptyDescription="Courses will appear here once instructors create them."
				/>
			</CardContent>
			{hasNextPage && (
				<CardFooter>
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
				</CardFooter>
			)}
		</Card>
	);
}
