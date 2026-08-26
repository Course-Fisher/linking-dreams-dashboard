import { useQuery } from "@tanstack/react-query";
import { useNavigate, useSearch } from "@tanstack/react-router";
import type { SortingState } from "@tanstack/react-table";
import { useState } from "react";
import { EmptyState } from "#/components/shared/empty-state";
import { ListCard } from "#/components/shared/list-card";
import { LoadingState } from "#/components/shared/loading-state";
import { SearchInput } from "#/components/shared/search-input";
import { ServerDataTable } from "#/components/shared/table/server-data-table";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "#/components/ui/select";
import { getTeacherColumns, type TeacherStatus } from "../components/columns";
import { InstructorsEmptyArt } from "../components/instructor-illustrations";
import { getAdminOnboardingProfilesPageOptions } from "../queries";
import type { TeacherSortField } from "../services";

const EMPTY_TITLES: Record<TeacherStatus, string> = {
	all: "No teachers yet",
	approved: "No approved teachers yet",
	pending: "No pending applications",
	rejected: "No rejected applications",
};

const AdminInstructorsView = () => {
	const navigate = useNavigate();
	const urlSearch = useSearch({ strict: false }) as { status?: TeacherStatus };
	const status = urlSearch.status ?? "approved";
	const [search, setSearch] = useState("");
	const [page, setPage] = useState(1);
	const [sorting, setSorting] = useState<SortingState>([
		{ id: "createdAt", desc: true },
	]);

	const sort = sorting[0];
	const { data, isLoading, isFetching } = useQuery(
		getAdminOnboardingProfilesPageOptions(
			{
				...(status !== "all" ? { status } : {}),
				...(search ? { search } : {}),
				sortBy: sort?.id as TeacherSortField | undefined,
				sortOrder: sort ? (sort.desc ? "desc" : "asc") : undefined,
			},
			page,
		),
	);

	const teachers = data?.data ?? [];
	const columns = getTeacherColumns();
	const hasFilters = !!search || (status !== "approved" && status !== "all");

	return (
		<ListCard
			title="Teachers"
			description="Approved teachers and onboarding applications, filtered by status."
			isLoading={isLoading}
			loading={
				<LoadingState art={<InstructorsEmptyArt />} text="Loading teachers…" />
			}
		>
			<ServerDataTable
				columns={columns}
				emptyMessage={
					hasFilters ? undefined : (
						<EmptyState
							art={<InstructorsEmptyArt />}
							title={EMPTY_TITLES[status]}
						/>
					)
				}
				data={teachers}
				page={page}
				hasMore={data?.hasMore ?? false}
				onPageChange={setPage}
				isFetching={isFetching}
				sorting={sorting}
				onSortingChange={(updater) => {
					setSorting((prev) =>
						typeof updater === "function" ? updater(prev) : updater,
					);
					setPage(1);
				}}
				toolbar={
					<>
						<SearchInput
							placeholder="Search teachers..."
							onSearch={(value) => {
								setSearch(value);
								setPage(1);
							}}
							className="w-full sm:w-64"
						/>
						<Select
							value={status}
							onValueChange={(value) => {
								navigate({
									to: "/admin/instructors",
									search: { status: value as TeacherStatus },
									replace: true,
								});
								setPage(1);
							}}
						>
							<SelectTrigger className="w-full sm:w-36">
								<SelectValue placeholder="Status" />
							</SelectTrigger>
							<SelectContent>
								<SelectItem value="all">All</SelectItem>
								<SelectItem value="pending">Pending</SelectItem>
								<SelectItem value="approved">Approved</SelectItem>
								<SelectItem value="rejected">Rejected</SelectItem>
							</SelectContent>
						</Select>
					</>
				}
			/>
		</ListCard>
	);
};

export default AdminInstructorsView;
