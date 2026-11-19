"use client";

import { useMutation, useQuery } from "@tanstack/react-query";
import { useNavigate, useSearch } from "@tanstack/react-router";
import type { SortingState } from "@tanstack/react-table";
import { DownloadIcon } from "lucide-react";
import { useEffect, useState } from "react";
import { ErrorState } from "#/components/shared/error-state";
import { ListCard } from "#/components/shared/list-card";
import { LoadingState } from "#/components/shared/loading-state";
import { ServerDataTable } from "#/components/shared/table/server-data-table";
import { Button } from "#/components/ui/button";
import { MatrixLegend } from "#/features/shared/course-modules/components/matrix-cell";
import { EnrollmentsEmptyArt } from "#/features/shared/courses/components/course-illustrations";
import { enrollmentColumnsFor } from "../components/columns";
import { EnrollmentDetailDialog } from "../components/enrollment-detail-dialog";
import { EnrollmentFilters } from "../components/enrollment-filters";
import {
	getAdminEnrollmentsPageOptions,
	getEnrollmentOptions,
} from "../queries";
import { downloadEnrollmentsCsv } from "../services";
import type { EnrollmentSortBy, IEnrollment } from "../types";

export function EnrollmentsView() {
	const navigate = useNavigate();
	const search = useSearch({ from: "/_protected/admin/enrollments/" });
	const { enrollmentId, courseId, status, trial, page, sortBy, sortOrder } =
		search;
	const [selected, setSelected] = useState<IEnrollment | null>(null);

	const setSearch = (next: Partial<typeof search>) => {
		navigate({
			to: "/admin/enrollments",
			search: { ...search, ...next },
			replace: true,
		});
	};

	const { data: linkedEnrollment } = useQuery({
		...getEnrollmentOptions(enrollmentId ?? ""),
		enabled: !!enrollmentId,
	});
	useEffect(() => {
		if (linkedEnrollment) setSelected(linkedEnrollment);
	}, [linkedEnrollment]);

	const { data, isLoading, isError, isFetching, refetch } = useQuery({
		...getAdminEnrollmentsPageOptions({
			status,
			courseId,
			trial,
			sortBy,
			sortOrder,
			page,
		}),
	});

	const exportCsv = useMutation({
		mutationFn: () =>
			downloadEnrollmentsCsv({ status, courseId, trial, sortBy, sortOrder }),
	});

	const enrollments = data?.data ?? [];
	const moduleColumns = courseId
		? enrollments.find((row) => row.modules?.length)?.modules
		: undefined;
	const columns = enrollmentColumnsFor(moduleColumns);
	const sorting: SortingState = [{ id: sortBy, desc: sortOrder === "desc" }];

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
				action={
					<Button
						variant="outline"
						size="sm"
						onClick={() => exportCsv.mutate()}
						disabled={exportCsv.isPending}
					>
						<DownloadIcon />
						Export
					</Button>
				}
				toolbar={<EnrollmentFilters />}
			>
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
						onPageChange={(next) => setSearch({ page: next })}
						isFetching={isFetching}
						footer={moduleColumns ? <MatrixLegend /> : undefined}
						sorting={sorting}
						onSortingChange={(updater) => {
							const next =
								typeof updater === "function" ? updater(sorting) : updater;
							const sort = next[0];
							setSearch({
								page: 1,
								sortBy: (sort?.id as EnrollmentSortBy) ?? "enrolledAt",
								sortOrder: sort ? (sort.desc ? "desc" : "asc") : "desc",
							});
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
						if (!open) {
							setSelected(null);
							if (enrollmentId) setSearch({ enrollmentId: undefined });
						}
					}}
				/>
			)}
		</>
	);
}
