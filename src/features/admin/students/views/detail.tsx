import { useQuery } from "@tanstack/react-query";
import { AccountActions } from "#/features/shared/accounts/components/account-actions";
import { StudentDetailView as SharedStudentDetailView } from "#/features/shared/students/components/student-detail-view";
import {
	getAdminStudentActivityOptions,
	getAdminStudentDetailOptions,
} from "../detail-queries";

export function StudentDetailView({ studentId }: { studentId: string }) {
	const detailOptions = getAdminStudentDetailOptions(studentId);
	const { data } = useQuery(detailOptions);
	const student = data?.student;

	return (
		<SharedStudentDetailView
			detailOptions={detailOptions}
			activityOptions={getAdminStudentActivityOptions(studentId)}
			emptyCoursesDescription="This student is not enrolled in any courses yet."
			headerAction={
				student ? (
					<AccountActions
						audience="student"
						userId={studentId}
						name={student.name || student.email}
						account={student}
					/>
				) : null
			}
		/>
	);
}
