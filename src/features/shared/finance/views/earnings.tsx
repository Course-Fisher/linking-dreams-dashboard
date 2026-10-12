import { useQuery } from "@tanstack/react-query";
import { EmptyState } from "#/components/shared/empty-state";
import { ListCard } from "#/components/shared/list-card";
import { LoadingState } from "#/components/shared/loading-state";
import {
	Table,
	TableBody,
	TableCell,
	TableFooter,
	TableHead,
	TableHeader,
	TableRow,
} from "#/components/ui/table";
import { FinanceEmptyArt } from "#/features/admin/finance/components/finance-illustrations";
import { formatDate } from "#/lib/date";
import { formatMoney } from "#/lib/format";
import {
	FinanceFilters,
	type FinanceFilterValue,
} from "../components/finance-filters";
import { getInstructorEarningsOptions } from "../queries";
import type { IEarningCourse } from "../types";

interface EarningsViewProps {
	filters: FinanceFilterValue;
	onFiltersChange: (next: FinanceFilterValue) => void;
	viewerRole?: "admin" | "instructor";
}

function courseDates(course: IEarningCourse) {
	if (!course.startsAt && !course.endsAt) return null;
	return `${formatDate(course.startsAt)} - ${formatDate(course.endsAt)}`;
}

function CourseEarnings({ course }: { course: IEarningCourse }) {
	const dates = courseDates(course);
	return (
		<section className="overflow-hidden rounded-lg border">
			<header className="flex flex-wrap items-baseline justify-between gap-2 border-b bg-muted/30 px-4 py-3">
				<div className="flex flex-col">
					<h3 className="font-medium text-sm">{course.title}</h3>
					{dates && (
						<span className="text-muted-foreground text-xs">{dates}</span>
					)}
				</div>
				<span className="text-muted-foreground text-xs">
					Full course fee: {formatMoney(course.fullFee)}
				</span>
			</header>
			<Table>
				<TableHeader>
					<TableRow>
						<TableHead>Student</TableHead>
						<TableHead>Date</TableHead>
						<TableHead>Coupon</TableHead>
						<TableHead className="text-right">Discount</TableHead>
						<TableHead className="text-right">Paid</TableHead>
						<TableHead className="text-right">Share</TableHead>
						<TableHead className="text-right">Earning</TableHead>
					</TableRow>
				</TableHeader>
				<TableBody>
					{course.rows.map((row) => (
						<TableRow key={`${row.transactionId}-${row.type}`}>
							<TableCell>
								{row.studentName ?? "Unknown student"}
								{row.type === "refund" && (
									<span className="ml-2 text-muted-foreground text-xs">
										Refund
									</span>
								)}
							</TableCell>
							<TableCell>{formatDate(row.date)}</TableCell>
							<TableCell>{row.couponCode ?? "-"}</TableCell>
							<TableCell className="text-right tabular-nums">
								{Number(row.discountPercent ?? 0) > 0
									? `${Number(row.discountPercent)}% (${formatMoney(row.discountAmount)})`
									: "-"}
							</TableCell>
							<TableCell className="text-right tabular-nums">
								{formatMoney(row.paidAmount)}
							</TableCell>
							<TableCell className="text-right tabular-nums">
								{Number(row.splitPercentage)}%
							</TableCell>
							<TableCell className="text-right font-medium tabular-nums">
								{formatMoney(row.amount)}
							</TableCell>
						</TableRow>
					))}
				</TableBody>
				<TableFooter>
					<TableRow>
						<TableCell colSpan={6}>Total</TableCell>
						<TableCell className="text-right font-semibold tabular-nums">
							{formatMoney(course.total)}
						</TableCell>
					</TableRow>
				</TableFooter>
			</Table>
		</section>
	);
}

export function EarningsView({
	filters,
	onFiltersChange,
	viewerRole = "admin",
}: EarningsViewProps) {
	const isAdmin = viewerRole === "admin";
	const needsInstructor = isAdmin && !filters.instructorId;

	const { data, isLoading } = useQuery(
		getInstructorEarningsOptions(viewerRole, {
			instructorId: isAdmin ? filters.instructorId : undefined,
			from: filters.from,
			to: filters.to,
		}),
	);

	const courses = data?.courses ?? [];

	return (
		<ListCard
			title="Student transaction history"
			description={
				isAdmin
					? "What an instructor earned from each student payment, course by course."
					: "What you earned from each student payment, course by course."
			}
			meta={
				data &&
				!needsInstructor && (
					<span className="text-muted-foreground text-xs">
						{isAdmin && data.instructor.name
							? `${data.instructor.name} · `
							: ""}
						Grand total earning: {formatMoney(data.grandTotal)}
					</span>
				)
			}
		>
			<div className="flex min-h-full flex-1 flex-col gap-4">
				<FinanceFilters
					value={filters}
					onChange={onFiltersChange}
					showInstructorPicker={isAdmin}
					instructorName={data?.instructor.name}
				/>

				{needsInstructor ? (
					<EmptyState
						art={<FinanceEmptyArt />}
						title="Choose an instructor to see their student transactions."
					/>
				) : isLoading ? (
					<LoadingState art={<FinanceEmptyArt />} text="Loading earnings…" />
				) : courses.length === 0 ? (
					<EmptyState
						art={<FinanceEmptyArt />}
						title={
							filters.from || filters.to
								? "No payments in this date range."
								: "No student payments yet."
						}
					/>
				) : (
					<>
						{courses.map((course) => (
							<CourseEarnings
								key={course.courseId ?? "deleted"}
								course={course}
							/>
						))}
						<div className="flex items-baseline justify-between rounded-lg border bg-muted/30 px-4 py-3">
							<span className="font-medium text-sm">Grand total earning</span>
							<span className="font-bold text-base tabular-nums">
								{formatMoney(data?.grandTotal)}
							</span>
						</div>
					</>
				)}
			</div>
		</ListCard>
	);
}
