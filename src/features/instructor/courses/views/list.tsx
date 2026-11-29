"use client";

import { useQuery } from "@tanstack/react-query";
import { useNavigate, useSearch } from "@tanstack/react-router";
import { PlusIcon } from "lucide-react";
import { useState } from "react";
import { DeleteDialog } from "#/components/shared/dialog/delete-dialog";
import { EmptyState } from "#/components/shared/empty-state";
import { ListCard } from "#/components/shared/list-card";
import { LoadingState } from "#/components/shared/loading-state";
import { SearchInput } from "#/components/shared/search-input";
import { Button } from "#/components/ui/button";
import {
	Pagination,
	PaginationContent,
	PaginationItem,
	PaginationNext,
	PaginationPrevious,
} from "#/components/ui/pagination";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "#/components/ui/select";
import { Tabs, TabsList, TabsTrigger } from "#/components/ui/tabs";
import { useDeleteCourse } from "#/features/instructor/courses/mutations";
import { getInstructorCoursesPageOptions } from "#/features/instructor/courses/queries";
import {
	ALL,
	type ICoursesListSearch,
} from "#/features/instructor/courses/schema";
import type { CourseSortField } from "#/features/instructor/courses/services";
import { getCategoriesOptions } from "#/features/shared/categories/queries";
import { CoursesEmptyArt } from "#/features/shared/courses/components/course-illustrations";
import { CourseItemList } from "#/features/shared/courses/components/course-item-list";

export function CoursesView() {
	const navigate = useNavigate({ from: "/instructor/courses/" });
	const { search, status, review, run, category, page, sortBy, sortOrder } =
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
			runStatus: run === ALL ? undefined : run,
			categoryId: category === ALL ? undefined : Number(category),
			sortField: sortBy as CourseSortField,
			sortOrder,
		}),
	);
	const { data: categories } = useQuery(getCategoriesOptions());
	const deleteMutation = useDeleteCourse(() => setDeletingId(null));

	const courses = data?.data ?? [];
	const hasFilters =
		!!search ||
		status !== ALL ||
		review !== ALL ||
		run !== ALL ||
		category !== ALL;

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
				run: ALL,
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
				toolbar={
					<>
						<SearchInput
							placeholder="Search courses..."
							defaultValue={search}
							onSearch={(value) => patch({ search: value })}
							className="w-full sm:max-w-sm"
						/>
						<Tabs
							value={run}
							onValueChange={(value) =>
								patch({ run: value as ICoursesListSearch["run"] })
							}
						>
							<TabsList>
								<TabsTrigger value="all">All</TabsTrigger>
								<TabsTrigger value="upcoming">Upcoming</TabsTrigger>
								<TabsTrigger value="live">Live</TabsTrigger>
								<TabsTrigger value="completed">Completed</TabsTrigger>
							</TabsList>
						</Tabs>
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
			>
				{courses.length === 0 ? (
					<EmptyState
						art={<CoursesEmptyArt />}
						title={
							hasFilters
								? "No courses match these filters."
								: "No courses yet, create your first one to get started."
						}
						action={
							hasFilters ? (
								<Button variant="outline" onClick={clearFilters}>
									Clear filters
								</Button>
							) : (
								<Button
									onClick={() => navigate({ to: "/instructor/courses/create" })}
								>
									<PlusIcon />
									Create course
								</Button>
							)
						}
					/>
				) : (
					<>
						<CourseItemList
							courses={courses}
							detailsRoute="/instructor/courses/$courseId"
							editRoute="/instructor/courses/$courseId/edit"
							onDelete={setDeletingId}
							showReadiness
							colorByRun
						/>
						<div className="mt-6 flex items-center justify-between">
							<Button
								onClick={() => navigate({ to: "/instructor/courses/create" })}
							>
								<PlusIcon />
								Create
							</Button>
							<Pagination className="w-auto">
								<PaginationContent>
									<PaginationItem>
										<PaginationPrevious
											onClick={() =>
												navigate({
													search: (prev) => ({ ...prev, page: page - 1 }),
													replace: true,
												})
											}
											aria-disabled={page <= 1}
											className={
												page <= 1 ? "pointer-events-none opacity-50" : undefined
											}
										/>
									</PaginationItem>
									<PaginationItem>
										<span className="text-sm text-muted-foreground">
											Page {page}
										</span>
									</PaginationItem>
									<PaginationItem>
										<PaginationNext
											onClick={() =>
												navigate({
													search: (prev) => ({ ...prev, page: page + 1 }),
													replace: true,
												})
											}
											aria-disabled={!data?.hasMore}
											className={
												!data?.hasMore
													? "pointer-events-none opacity-50"
													: undefined
											}
										/>
									</PaginationItem>
								</PaginationContent>
							</Pagination>
						</div>
					</>
				)}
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
