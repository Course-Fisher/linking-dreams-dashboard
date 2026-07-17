// Assignment submissions API lives in the shared slice (used by both the admin
// and instructor assignment tabs). Re-exported here for existing callers.
export {
	fetchAssignmentSubmissions,
	getAssignmentSubmissionsOptions,
	gradeSubmission,
	type IGradeSubmissionPayload,
	submissionsKeys,
	useGradeSubmission,
} from "#/features/shared/courses/submissions-api";
