import { useMemo } from "react";
import {
	Tooltip,
	TooltipContent,
	TooltipTrigger,
} from "#/components/ui/tooltip";
import { ATTENDANCE_STYLE } from "#/features/shared/course-modules/components/matrix-cell";
import { formatDate } from "#/lib/date";
import { cn } from "#/lib/utils";
import type { IEnrollmentTimelineModule } from "../types";

const DAY_MS = 24 * 60 * 60 * 1000;

const CELL_CLASS: Record<"present" | "late" | "absent" | "unmarked", string> = {
	present: ATTENDANCE_STYLE.present.className,
	late: ATTENDANCE_STYLE.late.className,
	absent: ATTENDANCE_STYLE.absent.className,
	unmarked: "bg-muted",
};

export function AttendanceHeatmap({
	modules,
}: {
	modules: IEnrollmentTimelineModule[];
}) {
	const dated = useMemo(
		() =>
			modules
				.filter((m): m is IEnrollmentTimelineModule & { date: string } =>
					Boolean(m.date),
				)
				.sort((a, b) => a.date.localeCompare(b.date)),
		[modules],
	);

	const weeks = useMemo(() => {
		if (dated.length === 0) return [];

		const first = new Date(dated[0].date);
		const start = new Date(first);
		start.setHours(0, 0, 0, 0);
		start.setDate(start.getDate() - start.getDay());

		const last = new Date(dated[dated.length - 1].date);
		const totalDays =
			Math.ceil((last.getTime() - start.getTime()) / DAY_MS) + 7;
		const totalWeeks = Math.ceil(totalDays / 7);

		const byDay = new Map(
			dated.map((m) => [new Date(m.date).toDateString(), m]),
		);

		return Array.from({ length: totalWeeks }, (_, week) =>
			Array.from({ length: 7 }, (_, day) => {
				const date = new Date(start.getTime() + (week * 7 + day) * DAY_MS);
				return { date, module: byDay.get(date.toDateString()) ?? null };
			}),
		);
	}, [dated]);

	if (dated.length === 0) {
		return (
			<p className="rounded-md border border-dashed p-4 text-center text-xs text-muted-foreground">
				No scheduled live classes to show attendance for.
			</p>
		);
	}

	return (
		<div className="flex flex-col gap-2">
			<div className="flex gap-1 overflow-x-auto pb-1">
				{weeks.map((week, i) => (
					// biome-ignore lint/suspicious/noArrayIndexKey: weeks are a fixed, non-reordering grid
					<div key={i} className="flex flex-col gap-1">
						{week.map(({ date, module }) => {
							const status = module ? (module.attendance ?? "unmarked") : null;
							return (
								<Tooltip key={date.toISOString()}>
									<TooltipTrigger asChild>
										<div
											className={cn(
												"size-3 rounded-sm",
												status ? CELL_CLASS[status] : "bg-transparent",
											)}
										/>
									</TooltipTrigger>
									{module && (
										<TooltipContent>
											<p className="font-medium">{module.title}</p>
											<p className="text-muted-foreground">
												{formatDate(module.date)} ·{" "}
												{module.attendance ?? "not marked"}
											</p>
										</TooltipContent>
									)}
								</Tooltip>
							);
						})}
					</div>
				))}
			</div>
			<div className="flex items-center gap-3 text-xs text-muted-foreground">
				<span className="flex items-center gap-1.5">
					<span className={cn("size-3 rounded-sm", CELL_CLASS.present)} />
					Present
				</span>
				<span className="flex items-center gap-1.5">
					<span className={cn("size-3 rounded-sm", CELL_CLASS.late)} />
					Late
				</span>
				<span className="flex items-center gap-1.5">
					<span className={cn("size-3 rounded-sm", CELL_CLASS.absent)} />
					Absent
				</span>
				<span className="flex items-center gap-1.5">
					<span className={cn("size-3 rounded-sm", CELL_CLASS.unmarked)} />
					Not marked
				</span>
			</div>
		</div>
	);
}
