"use client";

import { useInfiniteQuery } from "@tanstack/react-query";
import { useState } from "react";
import { EmptyState } from "#/components/shared/empty-state";
import { ListCard } from "#/components/shared/list-card";
import { LoadingState } from "#/components/shared/loading-state";
import { SelectFilter } from "#/components/shared/select-filter";
import { Badge } from "#/components/ui/badge";
import { Button } from "#/components/ui/button";
import { Spinner } from "#/components/ui/spinner";
import {
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow,
} from "#/components/ui/table";
import { EnrollmentsEmptyArt } from "#/features/shared/courses/components/course-illustrations";
import { formatMoney } from "#/lib/format";
import { EnrollmentDetailDialog } from "../components/enrollment-detail-dialog";
import { getEnrollmentsInfiniteOptions } from "../queries";
import type { IEnrollment } from "../types";
import { enrollmentStatusVariant, transactionStatusVariant } from "../utils";

const STATUS_ITEMS = [
	{ value: "all", label: "All Status" },
	{ value: "active", label: "Active" },
	{ value: "completed", label: "Completed" },
	{ value: "cancelled", label: "Cancelled" },
	{ value: "refunded", label: "Refunded" },
];

export function EnrollmentsView() {
	const [statusFilter, setStatusFilter] = useState<string>("");
	const [selected, setSelected] = useState<IEnrollment | null>(null);

	const status =
		statusFilter && statusFilter !== "all" ? statusFilter : undefined;
	const { data, isLoading, isFetchingNextPage, hasNextPage, fetchNextPage } =
		useInfiniteQuery(getEnrollmentsInfiniteOptions({ status }));

	const enrollments = data?.pages.flatMap((page) => page.data) ?? [];

	return (
		<>
			<ListCard
				title="Enrollments"
				description="Student enrollments and their payment details"
				action={
					<SelectFilter
						value={statusFilter}
						onValueChange={setStatusFilter}
						placeholder="Filter by status"
						items={STATUS_ITEMS}
					/>
				}
				isLoading={isLoading}
				isEmpty={enrollments.length === 0}
				loading={
					<LoadingState
						art={<EnrollmentsEmptyArt />}
						text="Loading enrollments…"
					/>
				}
				empty={
					<EmptyState
						art={<EnrollmentsEmptyArt />}
						title="No enrollments found — they'll show up here once students join."
					/>
				}
				footer={
					hasNextPage && (
						<div className="flex w-full justify-center">
							<Button
								variant="outline"
								onClick={() => fetchNextPage()}
								disabled={isFetchingNextPage}
							>
								{isFetchingNextPage ? <Spinner /> : null}
								Load More
							</Button>
						</div>
					)
				}
			>
				<div className="overflow-x-auto rounded-md border">
					<Table>
						<TableHeader>
							<TableRow>
								<TableHead>Student</TableHead>
								<TableHead>CRN</TableHead>
								<TableHead>Course</TableHead>
								<TableHead>Status</TableHead>
								<TableHead>Payment</TableHead>
								<TableHead className="text-right">Price</TableHead>
							</TableRow>
						</TableHeader>
						<TableBody>
							{enrollments.map((enrollment) => (
								<TableRow
									key={enrollment.id}
									role="button"
									tabIndex={0}
									aria-label={`View enrollment for ${enrollment.student.name}`}
									className="cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset"
									onClick={() => setSelected(enrollment)}
									onKeyDown={(e) => {
										if (e.key === "Enter" || e.key === " ") {
											e.preventDefault();
											setSelected(enrollment);
										}
									}}
								>
									<TableCell>
										<div className="flex flex-col">
											<span className="font-medium">
												{enrollment.student.name}
											</span>
											<span className="text-xs text-muted-foreground">
												{enrollment.student.email}
											</span>
										</div>
									</TableCell>
									<TableCell>
										{enrollment.crn !== undefined ? (
											<span className="font-mono text-xs">
												#{enrollment.crn}
											</span>
										) : (
											"—"
										)}
									</TableCell>
									<TableCell>{enrollment.course?.title ?? "—"}</TableCell>
									<TableCell>
										<Badge
											variant={enrollmentStatusVariant(enrollment.status)}
											className="capitalize"
										>
											{enrollment.status}
										</Badge>
									</TableCell>
									<TableCell>
										{enrollment.transaction ? (
											<Badge
												variant={transactionStatusVariant(
													enrollment.transaction.status,
												)}
												className="capitalize"
											>
												{enrollment.transaction.status}
											</Badge>
										) : (
											<span className="text-xs text-muted-foreground">—</span>
										)}
									</TableCell>
									<TableCell className="text-right">
										{formatMoney(enrollment.pricePaid)}
									</TableCell>
								</TableRow>
							))}
						</TableBody>
					</Table>
				</div>
			</ListCard>

			{selected && (
				<EnrollmentDetailDialog
					key={selected.id}
					enrollment={selected}
					isOpen={!!selected}
					onOpenChange={(open) => {
						if (!open) setSelected(null);
					}}
				/>
			)}
		</>
	);
}
