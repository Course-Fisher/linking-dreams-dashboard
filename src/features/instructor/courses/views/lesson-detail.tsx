import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { EmptyState } from "#/components/shared/empty-state";
import { LoadingArt } from "#/components/shared/empty-state-art";
import { Button } from "#/components/ui/button";
import { Card } from "#/components/ui/card";
import { LessonBuilderLayout } from "#/features/instructor/courses/components/course-builder/lesson-builder-layout";
import { getLessonOptions } from "#/features/instructor/courses/queries";
import { CurriculumEmptyArt } from "#/features/shared/courses/components/course-illustrations";

export function LessonDetailPage({
	courseId,
	sectionId,
	lessonId,
}: {
	courseId: string;
	sectionId: string;
	lessonId: string;
}) {
	const navigate = useNavigate();
	const {
		data: lesson,
		isLoading,
		isError,
	} = useQuery(getLessonOptions(sectionId, lessonId));

	if (isLoading) {
		return (
			<Card className="flex h-full min-h-0 flex-1 flex-col overflow-hidden">
				<EmptyState
					className="flex-1"
					art={<LoadingArt />}
					title="Loading lesson…"
				/>
			</Card>
		);
	}

	if (isError || !lesson) {
		return (
			<Card className="flex h-full min-h-0 flex-1 flex-col overflow-hidden">
				<EmptyState
					className="flex-1"
					art={<CurriculumEmptyArt />}
					title="Lesson not found"
					action={
						<Button
							onClick={() =>
								navigate({
									to: "/instructor/courses/$courseId/sections/$sectionId",
									params: { courseId, sectionId },
								})
							}
						>
							Back to section
						</Button>
					}
				/>
			</Card>
		);
	}

	return (
		<LessonBuilderLayout
			lesson={lesson}
			courseId={courseId}
			sectionId={sectionId}
		/>
	);
}
