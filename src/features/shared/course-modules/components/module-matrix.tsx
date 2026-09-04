"use client";

import { useQuery } from "@tanstack/react-query";
import { GridIcon } from "lucide-react";
import { EmptyState } from "#/components/shared/empty-state";
import { ErrorState } from "#/components/shared/error-state";
import { ListCard } from "#/components/shared/list-card";
import { LoadingState } from "#/components/shared/loading-state";
import { Avatar, AvatarFallback, AvatarImage } from "#/components/ui/avatar";
import { ScrollArea, ScrollBar } from "#/components/ui/scroll-area";
import {
	Tooltip,
	TooltipContent,
	TooltipProvider,
	TooltipTrigger,
} from "#/components/ui/tooltip";
import {
	MatrixCell,
	MatrixLegend,
} from "#/features/shared/course-modules/components/matrix-cell";
import { getModuleMatrixOptions } from "#/features/shared/course-modules/queries";
import { usePersona } from "#/features/shared/organization/current-access-context";

export function ModuleMatrix({
	courseId,
	bare = false,
}: {
	courseId: string;
	bare?: boolean;
}) {
	const persona = usePersona();
	const { data, isLoading, isError, refetch } = useQuery(
		getModuleMatrixOptions(persona, courseId),
	);

	const modules = data?.modules ?? [];
	const students = data?.students ?? [];

	return (
		<ListCard
			bare={bare}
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
				<MatrixLegend />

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
											className="sticky left-0 z-10 max-w-64 bg-card py-0.5 pr-3 pl-2 text-left font-normal group-hover:bg-muted/50"
										>
											<div className="flex items-center gap-2">
												<Avatar className="size-7 shrink-0">
													{student.image && (
														<AvatarImage src={student.image} alt="" />
													)}
													<AvatarFallback className="text-[10px] font-semibold uppercase">
														{student.name.charAt(0)}
													</AvatarFallback>
												</Avatar>
												<div className="min-w-0">
													<span className="block truncate text-sm font-medium">
														{student.name}
													</span>
													<span className="block truncate text-xs text-muted-foreground">
														{student.email}
													</span>
												</div>
											</div>
										</th>

										{student.cells.map((cell, index) => (
											<td key={cell.moduleId} className="p-0.5">
												<MatrixCell
													cell={cell}
													module={modules[index]}
													labelPrefix={student.name}
												/>
											</td>
										))}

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
