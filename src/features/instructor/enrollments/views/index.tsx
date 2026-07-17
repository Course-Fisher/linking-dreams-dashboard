"use client";

import { useQuery } from "@tanstack/react-query";
import type { SortingState } from "@tanstack/react-table";
import { useState } from "react";
import { Combobox } from "#/components/shared/combobox";
import { EmptyState } from "#/components/shared/empty-state";
import { ErrorState } from "#/components/shared/error-state";
import { ListCard } from "#/components/shared/list-card";
import { LoadingState } from "#/components/shared/loading-state";
import { SelectFilter } from "#/components/shared/select-filter";
import { ServerDataTable } from "#/components/shared/table/server-data-table";
import { EnrollmentsEmptyArt } from "#/features/shared/courses/components/course-illustrations";
import { enrollmentColumns } from "../components/columns";
import { EnrollmentDetailDialog } from "../components/enrollment-detail-dialog";
import {
	getInstructorEnrollmentCourseOptions,
	getInstructorEnrollmentsPageOptions,
} from "../queries";
import type { EnrollmentSortBy, IEnrollment } from "../types";

const STATUS_ITEMS = [
	{ value: "all", label: "All Status" },
	{ value: "active", label: "Active" },
	{ value: "completed", label: "Completed" },
	{ value: "cancelled", label: "Cancelled" },
	{ value: "refunded", label: "Refunded" },
];

const DEFAULT_SORTING: SortingState = [{ id: "enrolledAt", desc: true }];

export function EnrollmentsView() {
	const [statusFilter, setStatusFilter] = useState("");
	const [courseId, setCourseId] = useState("");
	const [page, setPage] = useState(1);
	const [sorting, setSorting] = useState<SortingState>(DEFAULT_SORTING);
	const [selected, setSelected] = useState<IEnrollment | null>(null);

	const status =
		statusFilter && statusFilter !== "all" ? statusFilter : undefined;
	const sort = sorting[0];

	const { data: courseOptions = [], isLoading: courseOptionsLoading } =
		useQuery(getInstructorEnrollmentCourseOptions());

	const { data, isLoading, isError, isFetching, refetch } = useQuery(
		getInstructorEnrollmentsPageOptions({
			status,
			courseId: courseId || undefined,
			sortBy: sort?.id as EnrollmentSortBy | undefined,
			sortOrder: sort ? (sort.desc ? "desc" : "asc") : undefined,
			page,
		}),
	);

	const enrollments = data?.data ?? [];
	const hasFilters = !!status || !!courseId;

	// A filter/sort change resets to page 1 — otherwise a narrower result set
	// could strand you on a now-empty page.
	const resetPage = () => setPage(1);

	return (
		<>
			<ListCard
				title="Enrollments"
				description="Student enrollments and their payment details"
				action={
					<div className="flex flex-col gap-2 sm:flex-row sm:items-center">
						<Combobox
							items={courseOptions}
							value={courseId}
							onSelect={(value) => {
								setCourseId(value);
								resetPage();
							}}
							placeholder="Filter by course"
							emptyText="No courses found"
							isLoading={courseOptionsLoading}
							className="w-full sm:w-64"
						/>
						<SelectFilter
							value={statusFilter}
							onValueChange={(value) => {
								setStatusFilter(value);
								resetPage();
							}}
							placeholder="Filter by status"
							items={STATUS_ITEMS}
						/>
					</div>
				}
				isLoading={isLoading}
				isEmpty={!isError && !hasFilters && enrollments.length === 0}
				loading={
					<LoadingState
						art={<EnrollmentsEmptyArt />}
						text="Loading enrollments…"
					/>
				}
				empty={
					<EmptyState
						art={<EnrollmentsEmptyArt />}
						title="No enrollments found — they'll show up here once students join."
					/>
				}
			>
				{isError ? (
					<ErrorState
						text="We couldn't load enrollments. Please try again."
						reset={() => refetch()}
					/>
				) : (
					<ServerDataTable
						columns={enrollmentColumns}
						data={enrollments}
						page={page}
						hasMore={data?.hasMore ?? false}
						onPageChange={setPage}
						isFetching={isFetching}
						sorting={sorting}
						onSortingChange={(updater) => {
							setSorting((prev) =>
								typeof updater === "function" ? updater(prev) : updater,
							);
							resetPage();
						}}
						onRowClick={setSelected}
					/>
				)}
			</ListCard>

			{selected && (
				<EnrollmentDetailDialog
					key={selected.id}
					enrollment={selected}
					isOpen={!!selected}
					onOpenChange={(open) => {
						if (!open) setSelected(null);
					}}
				/>
			)}
		</>
	);
}
