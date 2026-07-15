import { StudentDetailView as SharedStudentDetailView } from "#/features/shared/students/components/student-detail-view";
import {
	getAdminStudentActivityOptions,
	getAdminStudentDetailOptions,
} from "../detail-queries";

export function StudentDetailView({ studentId }: { studentId: string }) {
	return (
		<SharedStudentDetailView
			detailOptions={getAdminStudentDetailOptions(studentId)}
			activityOptions={getAdminStudentActivityOptions(studentId)}
			emptyCoursesDescription="This student is not enrolled in any courses yet."
		/>
	);
}
