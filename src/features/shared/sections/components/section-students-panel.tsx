"use client";

import { useQuery } from "@tanstack/react-query";
import type { ColumnDef } from "@tanstack/react-table";
import { UsersIcon } from "lucide-react";
import { useState } from "react";
import { EmptyState } from "#/components/shared/empty-state";
import { ErrorState } from "#/components/shared/error-state";
import { ListCard } from "#/components/shared/list-card";
import { LoadingState } from "#/components/shared/loading-state";
import { SearchInput } from "#/components/shared/search-input";
import { ServerDataTable } from "#/components/shared/table/server-data-table";
import { Avatar, AvatarFallback, AvatarImage } from "#/components/ui/avatar";
import { Badge } from "#/components/ui/badge";
import { formatDate } from "#/lib/date";
import { getSectionStudentsOptions } from "../queries";
import type { ISectionStudent } from "../types";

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

const columns: ColumnDef<ISectionStudent>[] = [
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
			<Badge variant={statusVariant(row.original.status)}>
				{row.original.status}
			</Badge>
		),
	},
];

/**
 * Roster table for a section's enrolled students, reused by the admin and
 * instructor section builders. Simple server-side search + page pagination.
 */
export function SectionStudentsPanel({ sectionId }: { sectionId: string }) {
	const [search, setSearch] = useState("");
	const [page, setPage] = useState(1);

	const { data, isLoading, isError, refetch, isFetching } = useQuery(
		getSectionStudentsOptions(sectionId, {
			page,
			...(search ? { search } : {}),
		}),
	);

	const students = data?.data ?? [];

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
