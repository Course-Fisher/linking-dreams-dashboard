import { ViewDialog } from "#/components/shared/dialog/view-dialog";
import {
	getCourseOptions,
	getCourseReviewsOptions,
	getLessonsOptions,
	getSectionsOptions,
} from "#/features/instructor/courses/queries";
import { CourseDetailsView } from "#/features/shared/courses/views/details";

interface CoursePreviewDialogProps {
	courseId: string;
	title: string;
	open: boolean;
	onOpenChange: (open: boolean) => void;
}

export function CoursePreviewDialog({
	courseId,
	title,
	open,
	onOpenChange,
}: CoursePreviewDialogProps) {
	return (
		<ViewDialog
			title={title}
			open={open}
			onOpenChange={onOpenChange}
			hideHeader
		>
			<CourseDetailsView
				courseOptions={getCourseOptions(courseId)}
				sectionsOptions={getSectionsOptions(courseId)}
				reviewsOptions={getCourseReviewsOptions(courseId)}
				lessonsOptions={getLessonsOptions}
				listRoute="/instructor/courses"
			/>
		</ViewDialog>
	);
}
