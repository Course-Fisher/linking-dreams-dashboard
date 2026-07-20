import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { EmptyState } from "#/components/shared/empty-state";
import { LoadingArt } from "#/components/shared/empty-state-art";
import { Button } from "#/components/ui/button";
import { Card } from "#/components/ui/card";
import { LessonContentSections } from "#/features/instructor/courses/components/lesson-content-sections";
import { getLessonsOptions } from "#/features/instructor/courses/queries";
import { CurriculumEmptyArt } from "#/features/shared/courses/components/course-illustrations";
import { SectionStudentsPanel } from "#/features/shared/sections/components/section-students-panel";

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
	const { data, isLoading } = useQuery(getLessonsOptions(sectionId));
	const lesson = data?.data.find((item) => String(item.id) === lessonId);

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

	if (!lesson) {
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
		<Card className="flex h-full min-h-0 flex-1 flex-col gap-4 overflow-hidden p-4">
			<div className="shrink-0">
				<h1 className="text-lg font-bold">{lesson.title}</h1>
				{lesson.description && (
					<p className="text-sm text-muted-foreground">{lesson.description}</p>
				)}
      </div>


			<div className="flex min-h-0 flex-1 flex-col gap-4 lg:flex-row justify-center">
				<div className="flex min-h-0 lg:w-80 lg:shrink-0">
					<SectionStudentsPanel courseId={courseId} sectionId={sectionId} />
        </div>

				<div className="flex min-h-0 flex-1">
					<LessonContentSections
						lessonId={lesson.id}
						courseId={courseId}
						sectionId={sectionId}
					/>
				</div>
			</div>
		</Card>
	);
}
