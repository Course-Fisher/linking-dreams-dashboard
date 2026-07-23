"use client";

import { useQuery } from "@tanstack/react-query";
import { CheckIcon, XIcon } from "lucide-react";
import { RadioGroup as RadioGroupPrimitive } from "radix-ui";
import { useRef, useState } from "react";
import { useDebouncedCallback } from "use-debounce";
import { EmptyState } from "#/components/shared/empty-state";
import { ErrorState } from "#/components/shared/error-state";
import { ListCard } from "#/components/shared/list-card";
import { LoadingState } from "#/components/shared/loading-state";
import { Avatar, AvatarFallback, AvatarImage } from "#/components/ui/avatar";
import { EnrollmentsEmptyArt } from "#/features/shared/courses/components/course-illustrations";
import { useMarkModuleAttendance } from "#/features/shared/module-attendance/mutations";
import { getModuleRosterOptions } from "#/features/shared/module-attendance/queries";
import type { IModuleAttendanceRosterEntry } from "#/features/shared/module-attendance/types";
import { useHasPermission } from "#/features/shared/organization/use-permission";
import { StudentProgressDialog } from "#/features/shared/students/components/student-progress-dialog";
import { cn } from "#/lib/utils";

type PresentAbsent = "present" | "absent";

function AttendanceToggle({
	value,
	onChange,
	disabled,
}: {
	value: PresentAbsent | null;
	onChange: (next: PresentAbsent) => void;
	disabled?: boolean;
}) {
	const itemClass =
		"flex size-6 items-center justify-center rounded-full border border-input text-muted-foreground outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50";

	return (
		<RadioGroupPrimitive.Root
			value={value ?? undefined}
			onValueChange={(next) => onChange(next as PresentAbsent)}
			disabled={disabled}
			className="flex shrink-0 items-center gap-1"
		>
			<RadioGroupPrimitive.Item
				value="present"
				aria-label="Mark present"
				className={cn(
					itemClass,
					"data-[state=checked]:border-transparent data-[state=checked]:bg-success data-[state=checked]:text-success-foreground",
				)}
			>
				<CheckIcon className="size-3.5" />
			</RadioGroupPrimitive.Item>
			<RadioGroupPrimitive.Item
				value="absent"
				aria-label="Mark absent"
				className={cn(
					itemClass,
					"data-[state=checked]:border-transparent data-[state=checked]:bg-destructive data-[state=checked]:text-destructive-foreground",
				)}
			>
				<XIcon className="size-3.5" />
			</RadioGroupPrimitive.Item>
		</RadioGroupPrimitive.Root>
	);
}

function toPresentAbsent(
	status: IModuleAttendanceRosterEntry["status"],
): PresentAbsent | null {
	return status === "present" || status === "absent" ? status : null;
}

function StudentRow({
	student,
	status,
	canMark,
	onChange,
	onSelect,
}: {
	student: IModuleAttendanceRosterEntry;
	status: PresentAbsent | null;
	canMark: boolean;
	onChange: (status: PresentAbsent) => void;
	onSelect: () => void;
}) {
	return (
		<div className="flex items-center gap-2 py-2">
			<Avatar className="size-7 shrink-0">
				<AvatarImage src={undefined} alt={student.name} />
				<AvatarFallback className="text-xs font-semibold uppercase">
					{student.name.charAt(0)}
				</AvatarFallback>
			</Avatar>
			<div className="min-w-0 flex-1">
				<button
					type="button"
					className="block truncate text-left text-sm font-medium hover:underline"
					onClick={onSelect}
				>
					{student.name}
				</button>
				<p className="truncate text-xs text-muted-foreground">
					{student.email}
				</p>
			</div>
			{canMark ? (
				<AttendanceToggle value={status} onChange={onChange} />
			) : (
				<span className="shrink-0 text-xs text-muted-foreground">
					{student.status === "present"
						? "Present"
						: student.status === "late"
							? "Late"
							: "Absent"}
				</span>
			)}
		</div>
	);
}

export function ModuleStudentsPanel({
	courseId,
	moduleId,
}: {
	courseId: string;
	moduleId: string;
}) {
	const { data, isLoading, isError, refetch } = useQuery(
		getModuleRosterOptions(moduleId),
	);
	const canMark = useHasPermission("courses", "update");
	const markMutation = useMarkModuleAttendance(moduleId);
	const [selectedStudent, setSelectedStudent] = useState<{
		id: string;
		name: string;
	} | null>(null);

	const [overrides, setOverrides] = useState<Record<string, PresentAbsent>>({});
	const pendingRef = useRef<Map<string, PresentAbsent>>(new Map());

	const flush = useDebouncedCallback(() => {
		const records = Array.from(pendingRef.current, ([studentId, status]) => ({
			studentId,
			status,
		}));
		pendingRef.current.clear();
		if (records.length === 0) return;
		markMutation.mutate(records, {
			onSuccess: () => {
				setOverrides((prev) => {
					const next = { ...prev };
					for (const { studentId } of records) delete next[studentId];
					return next;
				});
			},
		});
	}, 600);

	function handleChange(studentId: string, status: PresentAbsent) {
		setOverrides((prev) => ({ ...prev, [studentId]: status }));
		pendingRef.current.set(studentId, status);
		flush();
	}

	const students = data ?? [];

	return (
		<ListCard
			fill
			className="py-0"
			title="Students"
			description="Students enrolled in this live class."
			isLoading={isLoading}
			isError={isError}
			isEmpty={!isError && students.length === 0}
			loading={<LoadingState text="Loading students…" />}
			error={
				<ErrorState
					text="We couldn't load students. Please try again."
					reset={() => refetch()}
				/>
			}
			empty={
				<EmptyState
					art={<EnrollmentsEmptyArt />}
					title="No students enrolled in this live class yet."
				/>
			}
		>
			<div className="flex flex-col">
				{students.map((student) => (
					<StudentRow
						key={student.studentId}
						student={student}
						status={
							overrides[student.studentId] ?? toPresentAbsent(student.status)
						}
						canMark={canMark}
						onChange={(status) => handleChange(student.studentId, status)}
						onSelect={() =>
							setSelectedStudent({ id: student.studentId, name: student.name })
						}
					/>
				))}
			</div>

			{selectedStudent && (
				<StudentProgressDialog
					studentId={selectedStudent.id}
					studentName={selectedStudent.name}
					courseId={courseId}
					open={!!selectedStudent}
					onOpenChange={(open) => {
						if (!open) setSelectedStudent(null);
					}}
				/>
			)}
		</ListCard>
	);
}
