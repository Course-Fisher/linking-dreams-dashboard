"use client";

import { useInfiniteQuery } from "@tanstack/react-query";
import { useState } from "react";
import { featureGlyphs } from "#/components/shared/empty-state-art";
import { LoadingState } from "#/components/shared/loading-state";
import { SelectFilter } from "#/components/shared/select-filter";
import { Badge } from "#/components/ui/badge";
import { Button } from "#/components/ui/button";
import {
	Card,
	CardAction,
	CardContent,
	CardDescription,
	CardFooter,
	CardHeader,
	CardTitle,
} from "#/components/ui/card";
import { Spinner } from "#/components/ui/spinner";
import {
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow,
} from "#/components/ui/table";
import { EnrollmentDetailDialog } from "../components/enrollment-detail-dialog";
import { getEnrollmentsInfiniteOptions } from "../queries";
import type { IEnrollment } from "../types";
import {
	enrollmentStatusVariant,
	formatMoney,
	transactionStatusVariant,
} from "../utils";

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
			<div className="py-4">
				<Card>
					<CardHeader>
						<CardTitle>Enrollments</CardTitle>
						<CardDescription>
							Student enrollments and their payment details
						</CardDescription>
						<CardAction>
							<SelectFilter
								value={statusFilter}
								onValueChange={setStatusFilter}
								placeholder="Filter by status"
								items={STATUS_ITEMS}
							/>
						</CardAction>
					</CardHeader>
					<CardContent>
						{isLoading ? (
							<LoadingState
								className="min-h-[200px]"
								glyph={featureGlyphs.enrollment}
								label="Loading enrollments"
							/>
						) : enrollments.length === 0 ? (
							<div className="rounded-lg border border-dashed py-12 text-center text-muted-foreground">
								No enrollments found.
							</div>
						) : (
							<div className="overflow-x-auto rounded-md border">
								<Table>
									<TableHeader>
										<TableRow>
											<TableHead>Student</TableHead>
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
												className="cursor-pointer"
												onClick={() => setSelected(enrollment)}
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
												<TableCell>{enrollment.course?.title ?? "-"}</TableCell>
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
														<span className="text-xs text-muted-foreground">
															-
														</span>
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
						)}
					</CardContent>

					{hasNextPage && (
						<CardFooter>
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
						</CardFooter>
					)}
				</Card>
			</div>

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
