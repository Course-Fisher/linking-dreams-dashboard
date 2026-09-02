import { useQuery } from "@tanstack/react-query";
import { EmptyState } from "#/components/shared/empty-state";
import { ErrorState } from "#/components/shared/error-state";
import { ListCard } from "#/components/shared/list-card";
import { LoadingState } from "#/components/shared/loading-state";
import { SelectFilter } from "#/components/shared/select-filter";
import { Button } from "#/components/ui/button";
import { ClassCard } from "#/features/instructor/dashboard/components/class-card";
import { AnalyticsEmptyArt } from "#/features/instructor/dashboard/components/dashboard-illustrations";
import { getInstructorClassesOptions } from "#/features/instructor/dashboard/queries";
import { MODULE_STATUSES } from "#/features/shared/course-modules/types";

const STATUS_ITEMS = [
	{ value: "all", label: "All statuses" },
	...MODULE_STATUSES.map((status) => ({
		value: status,
		label: status.charAt(0).toUpperCase() + status.slice(1),
	})),
];

interface ClassesViewProps {
	status: string;
	page: number;
	onStatusChange: (status: string) => void;
	onPageChange: (page: number) => void;
}

export function InstructorClassesView({
	status,
	page,
	onStatusChange,
	onPageChange,
}: ClassesViewProps) {
	const { data, isLoading, isError, refetch } = useQuery(
		getInstructorClassesOptions({ status, page, limit: 20 }),
	);

	const classes = data?.data ?? [];
	const totalPages = data?.meta?.totalPages ?? 1;

	return (
		<ListCard
			title="Classes"
			description="Every live class across your courses, join, start, or open one directly."
			isLoading={isLoading}
			loading={
				<LoadingState art={<AnalyticsEmptyArt />} text="Loading classes…" />
			}
			action={
				<SelectFilter
					value={status}
					onValueChange={(next) => {
						onStatusChange(next);
						onPageChange(1);
					}}
					items={STATUS_ITEMS}
					placeholder="Status"
				/>
			}
			footer={
				totalPages > 1 ? (
					<div className="flex items-center justify-between gap-2">
						<span className="text-muted-foreground text-xs">
							Page {page} of {totalPages}
						</span>
						<div className="flex gap-2">
							<Button
								size="sm"
								variant="outline"
								disabled={page <= 1}
								onClick={() => onPageChange(page - 1)}
							>
								Previous
							</Button>
							<Button
								size="sm"
								variant="outline"
								disabled={page >= totalPages}
								onClick={() => onPageChange(page + 1)}
							>
								Next
							</Button>
						</div>
					</div>
				) : undefined
			}
		>
			{isError ? (
				<ErrorState
					text="We couldn't load your classes. Please try again."
					reset={() => refetch()}
				/>
			) : classes.length === 0 ? (
				<EmptyState
					art={<AnalyticsEmptyArt />}
					title="No classes here, schedule one from a course to see it listed."
				/>
			) : (
				<div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
					{classes.map((item) => (
						<ClassCard
							key={item.id}
							item={item}
							emphasis={item.status === "live"}
						/>
					))}
				</div>
			)}
		</ListCard>
	);
}
