"use client";

import { useQuery } from "@tanstack/react-query";
import { useNavigate, useSearch } from "@tanstack/react-router";
import type { SortingState } from "@tanstack/react-table";
import { useEffect, useState } from "react";
import { Combobox } from "#/components/shared/combobox";
import { EmptyState } from "#/components/shared/empty-state";
import { ErrorState } from "#/components/shared/error-state";
import { ListCard } from "#/components/shared/list-card";
import { LoadingState } from "#/components/shared/loading-state";
import { SelectFilter } from "#/components/shared/select-filter";
import { ServerDataTable } from "#/components/shared/table/server-data-table";
import { MatrixLegend } from "#/features/shared/course-modules/components/matrix-cell";
import { EnrollmentsEmptyArt } from "#/features/shared/courses/components/course-illustrations";
import { enrollmentColumnsFor } from "../components/columns";
import { EnrollmentDetailDialog } from "../components/enrollment-detail-dialog";
import {
	getAdminEnrollmentsPageOptions,
	getEnrollmentCourseOptions,
	getEnrollmentOptions,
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
	const navigate = useNavigate();
	const { enrollmentId } = useSearch({ strict: false }) as {
		enrollmentId?: string;
	};
	const [statusFilter, setStatusFilter] = useState("");
	const [courseId, setCourseId] = useState("");
	const [page, setPage] = useState(1);
	const [sorting, setSorting] = useState<SortingState>(DEFAULT_SORTING);
	const [selected, setSelected] = useState<IEnrollment | null>(null);

	const { data: linkedEnrollment } = useQuery({
		...getEnrollmentOptions(enrollmentId ?? ""),
		enabled: !!enrollmentId,
	});
	useEffect(() => {
		if (linkedEnrollment) setSelected(linkedEnrollment);
	}, [linkedEnrollment]);

	const status =
		statusFilter && statusFilter !== "all" ? statusFilter : undefined;
	const sort = sorting[0];

	const { data: courseOptions = [], isLoading: courseOptionsLoading } =
		useQuery(getEnrollmentCourseOptions());

	const { data, isLoading, isError, isFetching, refetch } = useQuery({
		...getAdminEnrollmentsPageOptions({
			status,
			courseId,
			sortBy: sort?.id as EnrollmentSortBy | undefined,
			sortOrder: sort ? (sort.desc ? "desc" : "asc") : undefined,
			page,
		}),
		enabled: !!courseId,
	});

	const enrollments = data?.data ?? [];

	const moduleColumns = courseId
		? enrollments.find((row) => row.modules?.length)?.modules
		: undefined;
	const columns = enrollmentColumnsFor(moduleColumns);

	const resetPage = () => setPage(1);

	return (
		<>
			<ListCard
				title="Enrollments"
				description="Student enrollments and their payment details"
				isLoading={isLoading && !!courseId}
				isEmpty={!isError && !!courseId && enrollments.length === 0}
				loading={
					<LoadingState
						art={<EnrollmentsEmptyArt />}
						text="Loading enrollments…"
					/>
				}
				empty={
					<EmptyState
						art={<EnrollmentsEmptyArt />}
						title="No enrollments found for this course."
					/>
				}
			>
				{!courseId ? (
					<EmptyState
						art={<EnrollmentsEmptyArt />}
						title="Select a course to view its enrollments"
						className="flex-1"
					/>
				) : isError ? (
					<ErrorState
						text="We couldn't load enrollments. Please try again."
						reset={() => refetch()}
					/>
				) : (
					<ServerDataTable
						columns={columns}
						data={enrollments}
						page={page}
						hasMore={data?.hasMore ?? false}
						onPageChange={setPage}
						isFetching={isFetching}
						footer={moduleColumns ? <MatrixLegend /> : undefined}
						sorting={sorting}
						onSortingChange={(updater) => {
							setSorting((prev) =>
								typeof updater === "function" ? updater(prev) : updater,
							);
							resetPage();
						}}
						onRowClick={setSelected}
						toolbar={
							<>
								<Combobox
									items={courseOptions}
									value={courseId}
									onSelect={(value) => {
										setCourseId(value);
										resetPage();
									}}
									placeholder="Select a course"
									emptyText="No courses found"
									isLoading={courseOptionsLoading}
									className="w-full sm:w-56"
								/>
								{!!courseId && (
									<SelectFilter
										value={statusFilter}
										onValueChange={(value) => {
											setStatusFilter(value);
											resetPage();
										}}
										placeholder="Filter by status"
										items={STATUS_ITEMS}
									/>
								)}
							</>
						}
					/>
				)}
			</ListCard>

			{selected && (
				<EnrollmentDetailDialog
					key={selected.id}
					enrollment={selected}
					isOpen={!!selected}
					onOpenChange={(open) => {
						if (!open) {
							setSelected(null);
							if (enrollmentId) {
								navigate({
									to: "/admin/enrollments",
									search: (prev) => ({ ...prev, enrollmentId: undefined }),
									replace: true,
								});
							}
						}
					}}
				/>
			)}
		</>
	);
}
