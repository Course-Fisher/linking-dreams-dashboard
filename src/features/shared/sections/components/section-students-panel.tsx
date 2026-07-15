"use client";

import { useQuery } from "@tanstack/react-query";
import type { ColumnDef } from "@tanstack/react-table";
import { SearchXIcon, UsersIcon } from "lucide-react";
import { useState } from "react";
import { EmptyState } from "#/components/shared/empty-state";
import { ErrorState } from "#/components/shared/error-state";
import { ListCard } from "#/components/shared/list-card";
import { LoadingState } from "#/components/shared/loading-state";
import { SearchInput } from "#/components/shared/search-input";
import { ServerDataTable } from "#/components/shared/table/server-data-table";
import { Avatar, AvatarFallback, AvatarImage } from "#/components/ui/avatar";
import { Badge } from "#/components/ui/badge";
import { getCourseStudentsOptions } from "#/features/shared/courses/queries";
import type { ICourseStudent } from "#/features/shared/courses/types";
import { formatDate } from "#/lib/date";

function statusVariant(
	status: string,
): "default" | "secondary" | "destructive" | "outline" {
	switch (status) {
		case "completed":
			return "default";
		case "active":
			return "secondary";
		case "cancelled":
		case "refunded":
		case "failed":
			return "destructive";
		default:
			return "outline";
	}
}

const ACCESS_LABELS: Record<ICourseStudent["accessType"], string> = {
	full: "Full course",
	partial: "This section only",
	free: "Free tier",
};

const columns: ColumnDef<ICourseStudent>[] = [
	{
		accessorKey: "name",
		header: "Name",
		cell: ({ row }) => {
			const student = row.original;
			return (
				<div className="flex items-center gap-2">
					<Avatar className="size-8">
						<AvatarImage src={student.image ?? undefined} alt={student.name} />
						<AvatarFallback className="text-xs font-semibold uppercase">
							{student.name.charAt(0)}
						</AvatarFallback>
					</Avatar>
					<span className="font-medium">{student.name}</span>
				</div>
			);
		},
	},
	{
		accessorKey: "email",
		header: "Email",
		cell: ({ row }) => (
			<span className="text-muted-foreground">{row.original.email}</span>
		),
	},
	{
		accessorKey: "accessType",
		header: "Access",
		cell: ({ row }) => {
			const { accessType } = row.original;
			return (
				<Badge
					variant={accessType === "full" ? "secondary" : "outline"}
					className="font-normal whitespace-nowrap"
				>
					{ACCESS_LABELS[accessType] ?? accessType}
				</Badge>
			);
		},
	},
	{
		accessorKey: "enrolledAt",
		header: "Enrolled",
		cell: ({ row }) => (
			<span className="tabular-nums text-muted-foreground">
				{formatDate(row.original.enrolledAt)}
			</span>
		),
	},
	{
		accessorKey: "status",
		header: "Status",
		cell: ({ row }) => (
			<Badge
				variant={statusVariant(row.original.status)}
				className="capitalize"
			>
				{row.original.status}
			</Badge>
		),
	},
];

export function SectionStudentsPanel({
	courseId,
	sectionId,
}: {
	courseId: string;
	sectionId: string;
}) {
	const [search, setSearch] = useState("");
	const [page, setPage] = useState(1);

	const { data, isLoading, isError, refetch, isFetching } = useQuery(
		getCourseStudentsOptions(courseId, {
			sectionId,
			page,
			...(search ? { search } : {}),
		}),
	);

	const students = data?.data ?? [];
	const hasNoMatches = !isError && !!search && students.length === 0;

	return (
		<ListCard
			fill
			icon={<UsersIcon className="size-5" />}
			title="Students"
			description="Students enrolled in this section."
			action={
				<SearchInput
					placeholder="Search students..."
					onSearch={(value) => {
						setSearch(value);
						setPage(1);
					}}
					className="w-full sm:w-64"
				/>
			}
			isLoading={isLoading}
			isEmpty={!isError && !search && students.length === 0}
			loading={<LoadingState text="Loading students…" />}
			empty={
				<EmptyState
					icon={<UsersIcon className="size-5" />}
					title="No students enrolled in this section yet."
				/>
			}
		>
			{isError ? (
				<ErrorState
					text="We couldn't load students. Please try again."
					reset={() => refetch()}
				/>
			) : hasNoMatches ? (
				<EmptyState
					icon={<SearchXIcon className="size-5" />}
					title={`No students match “${search}”.`}
				/>
			) : (
				<ServerDataTable
					columns={columns}
					data={students}
					page={page}
					hasMore={data?.hasMore ?? false}
					onPageChange={setPage}
					isFetching={isFetching}
				/>
			)}
		</ListCard>
	);
}
