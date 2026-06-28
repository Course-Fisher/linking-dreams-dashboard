"use client";

import { useInfiniteQuery } from "@tanstack/react-query";
import { Link, useNavigate } from "@tanstack/react-router";
import { EditIcon, TrashIcon } from "lucide-react";
import { useState } from "react";
import { DeleteDialog } from "#/components/shared/dialog/delete-dialog";
import { Badge } from "#/components/ui/badge";
import { Button } from "#/components/ui/button";
import {
	Card,
	CardContent,
	CardDescription,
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
	ItemGroup,
	ItemMedia,
	ItemTitle,
} from "#/components/ui/item";
import { Spinner } from "#/components/ui/spinner";
import { useDeleteCourse } from "#/features/admin/courses/mutations";
import { getCoursesOptions } from "#/features/admin/courses/queries";
import type { ICourse } from "#/features/admin/courses/types";

function CourseItem({ item }: { item: ICourse }) {
	const navigate = useNavigate();
	const [isDeleteOpen, setIsDeleteOpen] = useState(false);
	const deleteMutation = useDeleteCourse(() => setIsDeleteOpen(false));

	return (
		<>
			<Item variant={item.isPublished ? "primary" : "muted"}>
				<ItemMedia variant="image">
					<img src={item.thumbnail || "/logo192.png"} alt={item.title} />
				</ItemMedia>
				<ItemContent>
					<ItemTitle>
						<Link
							to="/admin/courses/$courseId/edit"
							params={{ courseId: item.id }}
							className="hover:underline"
						>
							{item.title}
						</Link>
						{item.sectionsCount !== undefined && (
							<Badge variant="outline" className="ml-2">
								{item.sectionsCount}{" "}
								{item.sectionsCount === 1 ? "section" : "sections"}
							</Badge>
						)}
					</ItemTitle>
					<ItemDescription>
						{(item.description ?? "").replace(/<[^>]*>/g, "").trim()}
					</ItemDescription>
				</ItemContent>
				<ItemActions>
					<Button
						variant="ghost"
						size="icon-sm"
						onClick={() =>
							navigate({
								to: "/admin/courses/$courseId/edit",
								params: { courseId: item.id },
							})
						}
					>
						<EditIcon />
					</Button>
					<Button
						variant="ghost"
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

export function CoursesView() {
	const { data, isLoading, isFetchingNextPage, hasNextPage, fetchNextPage } =
		useInfiniteQuery(getCoursesOptions());

	const courses = data?.pages.flatMap((page) => page.data) ?? [];

	return (
		<Card>
			<CardHeader>
				<CardTitle>Course Management</CardTitle>
				<CardDescription>Manage your courses</CardDescription>
			</CardHeader>
			<CardContent>
				{isLoading ? (
					<div className="flex min-h-[200px] items-center justify-center">
						<Spinner className="size-8" />
					</div>
				) : courses.length === 0 ? (
					<Empty>
						<EmptyTitle>No courses yet</EmptyTitle>
						<EmptyDescription>
							Courses will appear here once instructors create them.
						</EmptyDescription>
					</Empty>
				) : (
					<ItemGroup>
						{courses.map((course) => (
							<CourseItem key={course.id} item={course} />
						))}
					</ItemGroup>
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
}
