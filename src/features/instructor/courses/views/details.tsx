import { EyeIcon } from "lucide-react";
import { useState } from "react";
import { Button } from "#/components/ui/button";
import {
	getCourseOptions,
	getCourseReviewsOptions,
	getLessonsOptions,
	getSectionsOptions,
} from "#/features/instructor/courses/queries";
import { CoursePreviewDialog } from "#/features/shared/courses/components/course-preview-dialog";

export function CoursePreviewButton({ courseId }: { courseId: string }) {
	const [isOpen, setIsOpen] = useState(false);

	return (
		<>
			<Button
				variant="outline"
				onClick={() => setIsOpen(true)}
				className="w-full shrink-0 sm:w-auto"
			>
				<EyeIcon />
				Preview
			</Button>
			<CoursePreviewDialog
				isOpen={isOpen}
				onOpenChange={setIsOpen}
				courseOptions={getCourseOptions(courseId)}
				sectionsOptions={getSectionsOptions(courseId)}
				reviewsOptions={getCourseReviewsOptions(courseId)}
				lessonsOptions={getLessonsOptions}
				listRoute="/instructor/courses"
			/>
		</>
	);
}
