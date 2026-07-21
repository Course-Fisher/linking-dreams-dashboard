"use client";

import { useQuery } from "@tanstack/react-query";
import { GridIcon } from "lucide-react";
import { EmptyState } from "#/components/shared/empty-state";
import { ErrorState } from "#/components/shared/error-state";
import { ListCard } from "#/components/shared/list-card";
import { LoadingState } from "#/components/shared/loading-state";
import { ScrollArea, ScrollBar } from "#/components/ui/scroll-area";
import {
	Tooltip,
	TooltipContent,
	TooltipProvider,
	TooltipTrigger,
} from "#/components/ui/tooltip";
import { getModuleMatrixOptions } from "#/features/shared/course-modules/queries";
import type {
	IModuleMatrixCell,
	IModuleMatrixModule,
} from "#/features/shared/course-modules/types";
import { formatDateTime } from "#/lib/date";
import { cn } from "#/lib/utils";

const ATTENDANCE_STYLE: Record<string, { className: string; label: string }> = {
	present: { className: "bg-success", label: "Present" },
	late: { className: "bg-warning", label: "Late" },
	absent: { className: "bg-destructive", label: "Absent" },
};

const NOT_MARKED = {
	className: "bg-muted-foreground/25",
	label: "Not marked",
};

const NO_ACCESS = {
	className: "border border-dashed border-border bg-transparent",
	label: "No access",
};

function cellStyle(cell: IModuleMatrixCell) {
	if (cell.access === "none") return NO_ACCESS;
	if (!cell.attendance) return NOT_MARKED;
	return ATTENDANCE_STYLE[cell.attendance] ?? NOT_MARKED;
}

function cellDescription(cell: IModuleMatrixCell, module: IModuleMatrixModule) {
	const { label } = cellStyle(cell);
	const payment =
		cell.access === "none"
			? "not purchased"
			: cell.access === "course"
				? "included in full course"
				: `bought separately${cell.pricePaid ? ` for ${cell.pricePaid}` : ""}`;

	return `${module.title}, ${label}, ${payment}${
		cell.isRefunded ? ", refunded" : ""
	}`;
}

function LegendSwatch({
	className,
	label,
}: {
	className: string;
	label: string;
}) {
	return (
		<span className="flex items-center gap-1.5 text-xs text-muted-foreground">
			<span className={cn("size-3 shrink-0 rounded-xs", className)} />
			{label}
		</span>
	);
}

export function ModuleMatrix({ courseId }: { courseId: string }) {
	const { data, isLoading, isError, refetch } = useQuery(
		getModuleMatrixOptions(courseId),
	);

	const modules = data?.modules ?? [];
	const students = data?.students ?? [];

	return (
		<ListCard
			title="Attendance & payments"
			description="Every enrolled student against every live class, who paid for what, and who showed up."
			isLoading={isLoading}
			isError={isError}
			isEmpty={!isError && (modules.length === 0 || students.length === 0)}
			loading={<LoadingState text="Building the grid…" />}
			error={
				<ErrorState
					text="We couldn't load the attendance grid. Please try again."
					reset={() => refetch()}
				/>
			}
			empty={
				<EmptyState
					icon={<GridIcon className="size-5" />}
					title={
						modules.length === 0
							? "Add a live class to see the attendance grid."
							: "No students have enrolled in this course yet."
					}
				/>
			}
		>
			<div className="flex flex-col gap-3">
				<div className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
					<LegendSwatch className="bg-success" label="Present" />
					<LegendSwatch className="bg-warning" label="Late" />
					<LegendSwatch className="bg-destructive" label="Absent" />
					<LegendSwatch className="bg-muted-foreground/25" label="Not marked" />
					<LegendSwatch
						className="border border-dashed border-border"
						label="Not purchased"
					/>
					<span className="flex items-center gap-1.5 text-xs text-muted-foreground">
						<span className="relative size-3 shrink-0 rounded-xs bg-muted-foreground/25">
							<span className="absolute -top-px -right-px size-1.5 rounded-full bg-foreground ring-1 ring-card" />
						</span>
						Bought separately
					</span>
				</div>

				<TooltipProvider delayDuration={150}>
					<ScrollArea className="max-w-full">
						<table className="w-max border-separate border-spacing-0 text-sm">
							<caption className="sr-only">
								Students by live class. Each cell gives the student's payment
								and attendance for that class.
							</caption>
							<thead>
								<tr>
									<th
										scope="col"
										className="sticky left-0 z-10 bg-card px-2 pb-2 text-left text-xs font-bold"
									>
										Student
									</th>
									{modules.map((module) => (
										<th
											key={module.id}
											scope="col"
											className="px-0.5 pb-2 text-center text-xs font-medium text-muted-foreground"
										>
											<Tooltip>
												<TooltipTrigger className="w-8 tabular-nums">
													{module.order + 1}
												</TooltipTrigger>
												<TooltipContent>
													<p className="font-medium">{module.title}</p>
													<p className="text-xs">
														{module.startTime
															? formatDateTime(module.startTime)
															: "No schedule set"}
													</p>
												</TooltipContent>
											</Tooltip>
										</th>
									))}
									<th
										scope="col"
										className="px-2 pb-2 text-right text-xs font-bold"
									>
										Attended
									</th>
									<th
										scope="col"
										className="px-2 pb-2 text-right text-xs font-bold"
									>
										Paid
									</th>
								</tr>
							</thead>
							<tbody>
								{students.map((student) => (
									<tr key={student.studentId} className="group">
										<th
											scope="row"
											className="sticky left-0 z-10 max-w-56 bg-card py-0.5 pr-3 pl-2 text-left font-normal group-hover:bg-muted/50"
										>
											<span className="block truncate text-sm font-medium">
												{student.name}
											</span>
											<span className="block truncate text-xs text-muted-foreground">
												{student.email}
											</span>
										</th>

										{student.cells.map((cell, index) => {
											const { className } = cellStyle(cell);
											const description = cellDescription(cell, modules[index]);
											return (
												<td key={cell.moduleId} className="p-0.5">
													<Tooltip>
														<TooltipTrigger
															className={cn(
																"relative block size-7 rounded-xs transition-opacity hover:opacity-80 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
																className,
															)}
															aria-label={`${student.name}: ${description}`}
														>
															{cell.access === "module" && (
																<span
																	aria-hidden
																	className="absolute -top-px -right-px size-1.5 rounded-full bg-foreground ring-1 ring-card"
																/>
															)}
															{cell.isRefunded && (
																<span
																	aria-hidden
																	className="absolute inset-0 rounded-xs bg-[repeating-linear-gradient(45deg,transparent,transparent_2px,var(--color-card)_2px,var(--color-card)_4px)]"
																/>
															)}
														</TooltipTrigger>
														<TooltipContent>{description}</TooltipContent>
													</Tooltip>
												</td>
											);
										})}

										<td className="px-2 text-right text-xs tabular-nums">
											{student.attendanceRate}%
										</td>
										<td className="px-2 text-right text-xs tabular-nums">
											{student.totalPaid}
										</td>
									</tr>
								))}
							</tbody>
							<tfoot>
								<tr>
									<th
										scope="row"
										className="sticky left-0 z-10 bg-card px-2 pt-2 text-left text-xs font-bold"
									>
										Present
									</th>
									{modules.map((module, index) => {
										const cells = students
											.map((s) => s.cells[index])
											.filter((c) => c?.access !== "none");
										const present = cells.filter(
											(c) => c?.attendance === "present",
										).length;
										return (
											<td
												key={module.id}
												className="px-0.5 pt-2 text-center text-xs text-muted-foreground tabular-nums"
											>
												{cells.length ? present : "-"}
											</td>
										);
									})}
									<td colSpan={2} />
								</tr>
							</tfoot>
						</table>
						<ScrollBar orientation="horizontal" />
					</ScrollArea>
				</TooltipProvider>
			</div>
		</ListCard>
	);
}
