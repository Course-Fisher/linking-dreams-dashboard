import { useQuery } from "@tanstack/react-query";
import { useNavigate, useSearch } from "@tanstack/react-router";
import { useState } from "react";
import { DeleteDialog } from "#/components/shared/dialog/delete-dialog";
import { EmptyState } from "#/components/shared/empty-state";
import { ListCard } from "#/components/shared/list-card";
import { LoadingState } from "#/components/shared/loading-state";
import { SearchInput } from "#/components/shared/search-input";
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
import { useDeleteCourse } from "#/features/admin/courses/mutations";
import { getCoursesPageOptions } from "#/features/admin/courses/queries";
import { getAdminOnboardingProfilesPageOptions } from "#/features/admin/instructors/queries";
import { getCategoriesOptions } from "#/features/shared/categories/queries";
import { CoursesEmptyArt } from "#/features/shared/courses/components/course-illustrations";
import { CourseItemList } from "#/features/shared/courses/components/course-item-list";
import { useHasPermission } from "#/features/shared/organization/use-permission";

export function CoursesView() {
	const navigate = useNavigate();
	const { reviewStatus: reviewStatusParam } = useSearch({ strict: false }) as {
		reviewStatus?: "draft" | "pending" | "reviewed" | "rejected";
	};
	const [search, setSearch] = useState("");
	const [status, setStatus] = useState("all");
	const reviewStatus = reviewStatusParam ?? "all";
	const setReviewStatus = (value: string) => {
		navigate({
			to: "/admin/courses",
			search: {
				reviewStatus:
					value === "all"
						? undefined
						: (value as "draft" | "pending" | "reviewed" | "rejected"),
			},
			replace: true,
		});
	};
	const [categoryId, setCategoryId] = useState("all");
	const [teacherId, setTeacherId] = useState("all");
	const [page, setPage] = useState(1);
	const [deletingId, setDeletingId] = useState<string | null>(null);

	const { data, isLoading } = useQuery(
		getCoursesPageOptions({
			page,
			search: search || undefined,
			isPublished: status === "all" ? undefined : status === "published",
			status:
				reviewStatus === "all"
					? undefined
					: (reviewStatus as "draft" | "pending" | "reviewed" | "rejected"),
			categoryId: categoryId === "all" ? undefined : Number(categoryId),
			teacherId: teacherId === "all" ? undefined : teacherId,
			sortField: "createdAt",
			sortOrder: "desc",
		}),
	);
	const { data: categories } = useQuery(getCategoriesOptions());
	const canListInstructors = useHasPermission("instructors", "read");
	const { data: instructorsPage } = useQuery({
		...getAdminOnboardingProfilesPageOptions({ limit: 100 }, 1),
		enabled: canListInstructors,
	});
	const instructors = instructorsPage?.data ?? [];
	const deleteMutation = useDeleteCourse(() => setDeletingId(null));
	const canUpdate = useHasPermission("courses", "update");
	const canDelete = useHasPermission("courses", "delete");

	const courses = data?.data ?? [];
	const hasFilters =
		!!search ||
		status !== "all" ||
		reviewStatus !== "all" ||
		categoryId !== "all" ||
		teacherId !== "all";

	const applyFilter = (set: (value: string) => void) => (value: string) => {
		set(value);
		setPage(1);
	};

	return (
		<>
			<ListCard
				title="Course Management"
				description="Manage all courses"
				isLoading={isLoading}
				loading={
					<LoadingState art={<CoursesEmptyArt />} text="Loading courses…" />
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
								<SelectValue placeholder="Visibility" />
							</SelectTrigger>
							<SelectContent>
								<SelectItem value="all">Any visibility</SelectItem>
								<SelectItem value="published">Published</SelectItem>
								<SelectItem value="draft">Unpublished</SelectItem>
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
								<SelectItem value="all">Any review status</SelectItem>
								<SelectItem value="draft">Draft</SelectItem>
								<SelectItem value="pending">Pending review</SelectItem>
								<SelectItem value="reviewed">Reviewed</SelectItem>
								<SelectItem value="rejected">Rejected</SelectItem>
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
						{canListInstructors && (
							<Select
								value={teacherId}
								onValueChange={applyFilter(setTeacherId)}
							>
								<SelectTrigger className="w-full sm:w-48">
									<SelectValue placeholder="Instructor" />
								</SelectTrigger>
								<SelectContent>
									<SelectItem value="all">All instructors</SelectItem>
									{instructors.map((instructor) => (
										<SelectItem
											key={instructor.userId}
											value={instructor.userId}
										>
											{instructor.user.name}
										</SelectItem>
									))}
								</SelectContent>
							</Select>
						)}
					</>
				}
			>
				{courses.length === 0 ? (
					<EmptyState
						art={<CoursesEmptyArt />}
						title={
							hasFilters
								? "No courses match these filters."
								: "No courses yet, they'll appear here once instructors create them."
						}
					/>
				) : (
					<>
						<CourseItemList
							courses={courses}
							detailsRoute="/admin/courses/$courseId"
							editRoute="/admin/courses/$courseId/edit"
							onDelete={setDeletingId}
							canUpdate={canUpdate}
							canDelete={canDelete}
						/>
						<div className="mt-6">
							<Pagination>
								<PaginationContent>
									<PaginationItem>
										<PaginationPrevious
											onClick={() => setPage((p) => Math.max(1, p - 1))}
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
											onClick={() => setPage((p) => p + 1)}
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
