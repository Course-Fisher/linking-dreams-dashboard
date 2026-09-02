"use client";

import { useQuery } from "@tanstack/react-query";
import { useNavigate, useSearch } from "@tanstack/react-router";
import type { SortingState } from "@tanstack/react-table";
import { useEffect, useMemo, useState } from "react";
import { Combobox } from "#/components/shared/combobox";
import { EmptyState } from "#/components/shared/empty-state";
import { ErrorState } from "#/components/shared/error-state";
import { ListCard } from "#/components/shared/list-card";
import { LoadingState } from "#/components/shared/loading-state";
import { SelectFilter } from "#/components/shared/select-filter";
import { ServerDataTable } from "#/components/shared/table/server-data-table";
import {
	ALL,
	type IEnrollmentsListSearch,
} from "#/features/instructor/enrollments/schema";
import { MatrixLegend } from "#/features/shared/course-modules/components/matrix-cell";
import { EnrollmentsEmptyArt } from "#/features/shared/courses/components/course-illustrations";
import { enrollmentColumnsFor } from "../components/columns";
import { EnrollmentDetailDialog } from "../components/enrollment-detail-dialog";
import {
	getInstructorEnrollmentCourseOptions,
	getInstructorEnrollmentOptions,
	getInstructorEnrollmentsPageOptions,
} from "../queries";
import type { EnrollmentSortBy, IEnrollment } from "../types";

const STATUS_ITEMS = [
	{ value: ALL, label: "All Status" },
	{ value: "active", label: "Active" },
	{ value: "completed", label: "Completed" },
	{ value: "cancelled", label: "Cancelled" },
	{ value: "refunded", label: "Refunded" },
];

export function EnrollmentsView() {
	const navigate = useNavigate({ from: "/instructor/enrollments/" });
	const { enrollmentId, status, courseId, page, sortBy, sortOrder } = useSearch(
		{ from: "/_protected/instructor/enrollments/" },
	);
	const [selected, setSelected] = useState<IEnrollment | null>(null);

	const sorting: SortingState = [{ id: sortBy, desc: sortOrder === "desc" }];

	const patch = (next: Partial<IEnrollmentsListSearch>) =>
		navigate({
			search: (prev) => ({ ...prev, page: 1, ...next }),
			replace: true,
		});

	const { data: linkedEnrollment } = useQuery({
		...getInstructorEnrollmentOptions(enrollmentId ?? ""),
		enabled: !!enrollmentId,
	});
	useEffect(() => {
		if (linkedEnrollment) setSelected(linkedEnrollment);
	}, [linkedEnrollment]);

	const { data: courseOptions = [], isLoading: courseOptionsLoading } =
		useQuery(getInstructorEnrollmentCourseOptions());

	const { data, isLoading, isError, isFetching, refetch } = useQuery(
		getInstructorEnrollmentsPageOptions({
			status: status === ALL ? undefined : status,
			courseId: courseId || undefined,
			sortBy: sortBy as EnrollmentSortBy,
			sortOrder,
			page,
		}),
	);

	const enrollments = data?.data ?? [];

	const moduleColumns = useMemo(
		() =>
			courseId
				? enrollments.find((row) => row.modules?.length)?.modules
				: undefined,
		[courseId, enrollments],
	);
	const columns = useMemo(
		() => enrollmentColumnsFor(moduleColumns),
		[moduleColumns],
	);

	return (
		<>
			<ListCard
				title="Enrollments"
				description="Student enrollments and their payment details"
				isLoading={isLoading}
				loading={
					<LoadingState
						art={<EnrollmentsEmptyArt />}
						text="Loading enrollments…"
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
						columns={columns}
						footer={moduleColumns ? <MatrixLegend /> : undefined}
						data={enrollments}
						page={page}
						hasMore={data?.hasMore ?? false}
						onPageChange={(next) =>
							navigate({
								search: (prev) => ({ ...prev, page: next }),
								replace: true,
							})
						}
						isFetching={isFetching}
						sorting={sorting}
						onSortingChange={(updater) => {
							const next =
								typeof updater === "function" ? updater(sorting) : updater;
							const first = next[0];
							if (!first) return;
							patch({
								sortBy: first.id as IEnrollmentsListSearch["sortBy"],
								sortOrder: first.desc ? "desc" : "asc",
							});
						}}
						onRowClick={setSelected}
						emptyMessage={
							<EmptyState
								art={<EnrollmentsEmptyArt />}
								title="No enrollments found, they'll show up here once students join."
							/>
						}
						toolbar={
							<>
								<Combobox
									items={courseOptions}
									value={courseId}
									onSelect={(value) => patch({ courseId: value })}
									placeholder="Filter by course"
									emptyText="No courses found"
									isLoading={courseOptionsLoading}
									className="w-full sm:w-64"
								/>
								<SelectFilter
									value={status}
									onValueChange={(value) =>
										patch({ status: value as IEnrollmentsListSearch["status"] })
									}
									placeholder="Filter by status"
									items={STATUS_ITEMS}
								/>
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
									to: "/instructor/enrollments",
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
