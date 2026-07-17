"use client";

import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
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
import type { CourseSortField } from "#/features/instructor/courses/services";
import { getCategoriesOptions } from "#/features/shared/categories/queries";
import { CoursesEmptyArt } from "#/features/shared/courses/components/course-illustrations";

export function CoursesView() {
	const navigate = useNavigate();
	const [search, setSearch] = useState("");
	const [status, setStatus] = useState("all");
	const [reviewStatus, setReviewStatus] = useState("all");
	const [categoryId, setCategoryId] = useState("all");
	const [page, setPage] = useState(1);
	const [sorting, setSorting] = useState<SortingState>([
		{ id: "createdAt", desc: true },
	]);
	const [deletingId, setDeletingId] = useState<string | null>(null);

	const sort = sorting[0];
	const { data, isLoading } = useQuery(
		getInstructorCoursesPageOptions({
			page,
			search: search || undefined,
			isPublished: status === "all" ? undefined : status === "published",
			status:
				reviewStatus === "all"
					? undefined
					: (reviewStatus as "draft" | "pending" | "reviewed"),
			categoryId: categoryId === "all" ? undefined : Number(categoryId),
			sortField: sort?.id as CourseSortField | undefined,
			sortOrder: sort ? (sort.desc ? "desc" : "asc") : undefined,
		}),
	);
	const { data: categories } = useQuery(getCategoriesOptions());
	const deleteMutation = useDeleteCourse(() => setDeletingId(null));

	const courses = data?.data ?? [];
	const hasFilters =
		!!search ||
		status !== "all" ||
		reviewStatus !== "all" ||
		categoryId !== "all";
	const columns = getInstructorCourseColumns(setDeletingId);

	// Any filter change resets to the first page.
	const applyFilter = (set: (value: string) => void) => (value: string) => {
		set(value);
		setPage(1);
	};

	return (
		<>
			<ListCard
				title="My Courses"
				description="Manage your courses"
				isLoading={isLoading}
				isEmpty={!hasFilters && courses.length === 0}
				loading={
					<LoadingState art={<CoursesEmptyArt />} text="Loading courses…" />
				}
				empty={
					<EmptyState
						art={<CoursesEmptyArt />}
						title="No courses yet — create your first one to get started."
					/>
				}
			>
				<DataTable
					columns={columns}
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
								onSearch={applyFilter(setSearch)}
								className="w-full sm:max-w-sm"
							/>
							<Select value={status} onValueChange={applyFilter(setStatus)}>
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
								value={reviewStatus}
								onValueChange={applyFilter(setReviewStatus)}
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
								value={categoryId}
								onValueChange={applyFilter(setCategoryId)}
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
						onPrev: () => setPage((p) => p - 1),
						onNext: () => setPage((p) => p + 1),
					}}
					serverSorting={{
						sorting,
						onSortingChange: (updater) => {
							setSorting((prev) =>
								typeof updater === "function" ? updater(prev) : updater,
							);
							setPage(1);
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
