import { keepPreviousData, useQuery } from "@tanstack/react-query";
import type { ColumnDef } from "@tanstack/react-table";
import { EyeOffIcon, Trash2Icon, XCircleIcon } from "lucide-react";
import { useMemo, useState } from "react";
import { EmptyState } from "#/components/shared/empty-state";
import { ErrorState } from "#/components/shared/error-state";
import { LoadingState } from "#/components/shared/loading-state";
import { SelectFilter } from "#/components/shared/select-filter";
import { ServerDataTable } from "#/components/shared/table/server-data-table";
import { Badge } from "#/components/ui/badge";
import { Button } from "#/components/ui/button";
import { QaEmptyArt } from "#/features/shared/courses/components/course-illustrations";
import { formatRelativeTime } from "#/lib/date";
import {
	REPORT_REASON_LABELS,
	REPORT_STATUSES,
	type ReportStatus,
} from "../constants";
import { useResolveReport } from "../mutations";
import { getForumReportsOptions } from "../queries";
import type { IForumReport } from "../types";

const STATUS_VARIANT: Record<ReportStatus, "warning" | "success" | "neutral"> =
	{
		open: "warning",
		actioned: "success",
		dismissed: "neutral",
	};

export function ForumModerationQueue({ courseId }: { courseId?: number }) {
	const [page, setPage] = useState(1);
	const [status, setStatus] = useState<ReportStatus>("open");
	const resolve = useResolveReport();

	const { data, isLoading, isError, isFetching, refetch } = useQuery({
		...getForumReportsOptions({ page, limit: 10, status, courseId }),
		placeholderData: keepPreviousData,
	});

	const columns = useMemo<ColumnDef<IForumReport>[]>(
		() => [
			{
				id: "content",
				header: "Reported content",
				cell: ({ row }) => {
					const report = row.original;
					return (
						<div className="flex max-w-md flex-col gap-0.5">
							<span className="truncate font-bold text-sm">
								{report.target?.title ??
									report.target?.body ??
									"Content removed"}
							</span>
							<span className="text-muted-foreground text-xs">
								{report.targetType === "thread" ? "Thread" : "Reply"} by{" "}
								{report.target?.author?.name ?? "unknown"}
								{report.target?.isHidden && " · already hidden"}
							</span>
						</div>
					);
				},
			},
			{
				id: "reason",
				header: "Reason",
				cell: ({ row }) => (
					<div className="flex flex-col gap-0.5">
						<span className="text-sm">
							{REPORT_REASON_LABELS[row.original.reason]}
						</span>
						{row.original.details && (
							<span className="max-w-xs truncate text-muted-foreground text-xs">
								{row.original.details}
							</span>
						)}
					</div>
				),
			},
			{
				id: "reporter",
				header: "Reported by",
				cell: ({ row }) => (
					<div className="flex flex-col gap-0.5">
						<span className="text-sm">
							{row.original.reporter?.name ?? "Learner"}
						</span>
						<span className="text-muted-foreground text-xs">
							{formatRelativeTime(row.original.createdAt)}
						</span>
					</div>
				),
			},
			{
				id: "course",
				header: "Course",
				cell: ({ row }) => (
					<span className="text-sm">{row.original.course?.title ?? "-"}</span>
				),
			},
			{
				id: "status",
				header: "Status",
				cell: ({ row }) => (
					<Badge variant={STATUS_VARIANT[row.original.status]}>
						{row.original.status}
					</Badge>
				),
			},
			{
				id: "actions",
				header: "",
				cell: ({ row }) => {
					if (row.original.status !== "open") return null;
					const reportId = row.original.id;
					return (
						<div className="flex justify-end gap-1">
							<Button
								size="sm"
								variant="ghost"
								disabled={resolve.isPending}
								onClick={() => resolve.mutate({ reportId, action: "hide" })}
							>
								<EyeOffIcon />
								Hide
							</Button>
							<Button
								size="sm"
								variant="ghost"
								disabled={resolve.isPending}
								onClick={() => resolve.mutate({ reportId, action: "delete" })}
							>
								<Trash2Icon />
								Delete
							</Button>
							<Button
								size="sm"
								variant="ghost"
								disabled={resolve.isPending}
								onClick={() => resolve.mutate({ reportId, action: "dismiss" })}
							>
								<XCircleIcon />
								Dismiss
							</Button>
						</div>
					);
				},
			},
		],
		[resolve],
	);

	const reports = data?.data ?? [];

	if (isLoading) {
		return <LoadingState art={<QaEmptyArt />} text="Loading reports…" />;
	}
	if (isError) {
		return <ErrorState text="Couldn't load reports." reset={() => refetch()} />;
	}

	return (
		<div className="flex min-h-0 flex-1 flex-col gap-3">
			<SelectFilter
				value={status}
				className="w-[150px]"
				items={REPORT_STATUSES.map((value) => ({ value, label: value }))}
				onValueChange={(next) => {
					setStatus(next as ReportStatus);
					setPage(1);
				}}
			/>

			{reports.length === 0 ? (
				<EmptyState
					art={<QaEmptyArt />}
					title={status === "open" ? "Nothing to review" : "No reports here"}
				/>
			) : (
				<ServerDataTable
					columns={columns}
					data={reports}
					page={page}
					hasMore={data?.hasMore ?? false}
					isFetching={isFetching}
					onPageChange={setPage}
				/>
			)}
		</div>
	);
}
