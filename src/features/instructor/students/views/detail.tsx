import { useQuery } from "@tanstack/react-query";
import { Badge } from "#/components/ui/badge";
import { getStudentAttendanceSummaryOptions } from "#/features/shared/attendance/queries";
import { usePersona } from "#/features/shared/organization/current-access-context";
import { StudentDetailView as SharedStudentDetailView } from "#/features/shared/students/components/student-detail-view";
import { StudentPerformanceTab } from "../components/student-performance-tab";
import { StudentResourcesTab } from "../components/student-resources-tab";
import {
	getInstructorStudentActivityOptions,
	getInstructorStudentDetailOptions,
} from "../detail-queries";
import type { IStudentCourseProgress } from "../types";

function CourseAttendanceBadge({
	studentId,
	courseId,
}: {
	studentId: string;
	courseId: string;
}) {
	const persona = usePersona();
	const { data } = useQuery(
		getStudentAttendanceSummaryOptions(persona, studentId, courseId),
	);
	if (!data || data.total === 0) return null;
	return (
		<Badge variant="outline" className="font-normal">
			{data.percentage}% attendance
		</Badge>
	);
}

export function StudentDetailView({ studentId }: { studentId: string }) {
	return (
		<SharedStudentDetailView
			detailOptions={getInstructorStudentDetailOptions(studentId)}
			activityOptions={getInstructorStudentActivityOptions(studentId)}
			emptyCoursesDescription="This student is not enrolled in any of your courses yet."
			renderCourseTitleExtra={(course: IStudentCourseProgress) => (
				<Badge variant="outline" className="font-normal">
					#{course.crn}
				</Badge>
			)}
			renderCourseMetaExtra={(course: IStudentCourseProgress) => (
				<CourseAttendanceBadge
					studentId={studentId}
					courseId={course.courseId.toString()}
				/>
			)}
			extraTabs={[
				{
					value: "resources",
					label: "Resources",
					content: <ResourcesTabLoader studentId={studentId} />,
				},
				{
					value: "performance",
					label: "Performance",
					content: <PerformanceTabLoader studentId={studentId} />,
				},
			]}
		/>
	);
}

function ResourcesTabLoader({ studentId }: { studentId: string }) {
	const { data } = useQuery(getInstructorStudentDetailOptions(studentId));
	if (!data) return null;
	return <StudentResourcesTab studentId={studentId} courses={data.courses} />;
}

function PerformanceTabLoader({ studentId }: { studentId: string }) {
	const { data } = useQuery(getInstructorStudentDetailOptions(studentId));
	if (!data) return null;
	return <StudentPerformanceTab studentId={studentId} courses={data.courses} />;
}
