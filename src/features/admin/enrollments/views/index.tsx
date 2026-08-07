"use client";

import { useQuery } from "@tanstack/react-query";
import { useNavigate, useSearch } from "@tanstack/react-router";
import type { SortingState } from "@tanstack/react-table";
import { useEffect, useState } from "react";
import { Combobox } from "#/components/shared/combobox";
import { ErrorState } from "#/components/shared/error-state";
import { SelectFilter } from "#/components/shared/select-filter";
import { ServerDataTable } from "#/components/shared/table/server-data-table";
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "#/components/ui/card";
import { MatrixLegend } from "#/features/shared/course-modules/components/matrix-cell";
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

	const { data, isError, isFetching, refetch } = useQuery({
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
			<Card className="flex min-h-0 flex-1 flex-col [--card-spacing:--spacing(3)] sm:[--card-spacing:--spacing(4)]">
				<CardHeader className="shrink-0">
					<CardTitle>Enrollments</CardTitle>
					<CardDescription>
						Student enrollments and their payment details
					</CardDescription>
				</CardHeader>
				<CardContent className="flex min-h-0 flex-1 flex-col">
					{isError ? (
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
									<SelectFilter
										value={statusFilter}
										onValueChange={(value) => {
											setStatusFilter(value);
											resetPage();
										}}
										placeholder="Filter by status"
										items={STATUS_ITEMS}
									/>
								</>
							}
						/>
					)}
				</CardContent>
			</Card>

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
