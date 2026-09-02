"use client";

import { useQuery } from "@tanstack/react-query";
import { useNavigate, useSearch } from "@tanstack/react-router";
import type { SortingState } from "@tanstack/react-table";
import { PlusIcon } from "lucide-react";
import { useState } from "react";
import { DeleteDialog } from "#/components/shared/dialog/delete-dialog";
import { EmptyState } from "#/components/shared/empty-state";
import { ListCard } from "#/components/shared/list-card";
import { LoadingState } from "#/components/shared/loading-state";
import { SearchInput } from "#/components/shared/search-input";
import { DataTable } from "#/components/shared/table/data-table";
import { Button } from "#/components/ui/button";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "#/components/ui/select";
import { getInstructorCourseColumns } from "#/features/instructor/courses/components/course-columns";
import { useDeleteCourse } from "#/features/instructor/courses/mutations";
import { getInstructorCoursesPageOptions } from "#/features/instructor/courses/queries";
import {
	ALL,
	type ICoursesListSearch,
} from "#/features/instructor/courses/schema";
import type { CourseSortField } from "#/features/instructor/courses/services";
import { getCategoriesOptions } from "#/features/shared/categories/queries";
import { CoursesEmptyArt } from "#/features/shared/courses/components/course-illustrations";

export function CoursesView() {
	const navigate = useNavigate({ from: "/instructor/courses/" });
	const { search, status, review, category, page, sortBy, sortOrder } =
		useSearch({ from: "/_protected/instructor/courses/" });
	const [deletingId, setDeletingId] = useState<string | null>(null);

	const { data, isLoading } = useQuery(
		getInstructorCoursesPageOptions({
			page,
			search: search || undefined,
			isPublished: status === ALL ? undefined : status === "published",
			status:
				review === ALL
					? undefined
					: (review as "draft" | "pending" | "reviewed"),
			categoryId: category === ALL ? undefined : Number(category),
			sortField: sortBy as CourseSortField,
			sortOrder,
		}),
	);
	const { data: categories } = useQuery(getCategoriesOptions());
	const deleteMutation = useDeleteCourse(() => setDeletingId(null));

	const courses = data?.data ?? [];
	const hasFilters =
		!!search || status !== ALL || review !== ALL || category !== ALL;
	const columns = getInstructorCourseColumns(setDeletingId);

	const sorting: SortingState = [{ id: sortBy, desc: sortOrder === "desc" }];

	const patch = (next: Partial<ICoursesListSearch>) =>
		navigate({
			search: (prev) => ({ ...prev, page: 1, ...next }),
			replace: true,
		});

	const clearFilters = () =>
		navigate({
			search: (prev) => ({
				...prev,
				search: "",
				status: ALL,
				review: ALL,
				category: ALL,
				page: 1,
			}),
			replace: true,
		});

	return (
		<>
			<ListCard
				title="My Courses"
				description="Manage your courses"
				isLoading={isLoading}
				loading={
					<LoadingState art={<CoursesEmptyArt />} text="Loading courses…" />
				}
			>
				<DataTable
					columns={columns}
					emptyMessage={
						hasFilters ? (
							<EmptyState
								art={<CoursesEmptyArt />}
								title="No courses match these filters."
								action={
									<Button variant="outline" onClick={clearFilters}>
										Clear filters
									</Button>
								}
							/>
						) : (
							<EmptyState
								art={<CoursesEmptyArt />}
								title="No courses yet, create your first one to get started."
							/>
						)
					}
					data={courses}
					actions={
						<Button
							onClick={() => navigate({ to: "/instructor/courses/create" })}
						>
							<PlusIcon />
							Create
						</Button>
					}
					toolbar={
						<>
							<SearchInput
								placeholder="Search courses..."
								defaultValue={search}
								onSearch={(value) => patch({ search: value })}
								className="w-full sm:max-w-sm"
							/>
							<Select
								value={status}
								onValueChange={(value) =>
									patch({ status: value as ICoursesListSearch["status"] })
								}
							>
								<SelectTrigger className="w-full sm:w-36">
									<SelectValue placeholder="Status" />
								</SelectTrigger>
								<SelectContent>
									<SelectItem value="all">All statuses</SelectItem>
									<SelectItem value="published">Published</SelectItem>
									<SelectItem value="draft">Draft</SelectItem>
								</SelectContent>
							</Select>
							<Select
								value={review}
								onValueChange={(value) =>
									patch({ review: value as ICoursesListSearch["review"] })
								}
							>
								<SelectTrigger className="w-full sm:w-40">
									<SelectValue placeholder="Review status" />
								</SelectTrigger>
								<SelectContent>
									<SelectItem value="all">All review statuses</SelectItem>
									<SelectItem value="draft">Draft</SelectItem>
									<SelectItem value="pending">Pending review</SelectItem>
									<SelectItem value="reviewed">Reviewed</SelectItem>
								</SelectContent>
							</Select>
							<Select
								value={category}
								onValueChange={(value) => patch({ category: value })}
							>
								<SelectTrigger className="w-full sm:w-44">
									<SelectValue placeholder="Category" />
								</SelectTrigger>
								<SelectContent>
									<SelectItem value="all">All categories</SelectItem>
									{categories?.map((category) => (
										<SelectItem key={category.id} value={String(category.id)}>
											{category.title}
										</SelectItem>
									))}
								</SelectContent>
							</Select>
						</>
					}
					serverPagination={{
						page,
						canPrev: page > 1,
						canNext: !!data?.hasMore,
						onPrev: () =>
							navigate({
								search: (prev) => ({ ...prev, page: page - 1 }),
								replace: true,
							}),
						onNext: () =>
							navigate({
								search: (prev) => ({ ...prev, page: page + 1 }),
								replace: true,
							}),
					}}
					serverSorting={{
						sorting,
						onSortingChange: (updater) => {
							const next =
								typeof updater === "function" ? updater(sorting) : updater;
							const first = next[0];
							if (!first) return;
							patch({
								sortBy: first.id as ICoursesListSearch["sortBy"],
								sortOrder: first.desc ? "desc" : "asc",
							});
						},
					}}
				/>
			</ListCard>

			<DeleteDialog
				isOpen={!!deletingId}
				onOpenChange={(open) => {
					if (!open) setDeletingId(null);
				}}
				isPending={deleteMutation.isPending}
				onConfirm={() => {
					if (deletingId) deleteMutation.mutate(deletingId);
				}}
			/>
		</>
	);
}
