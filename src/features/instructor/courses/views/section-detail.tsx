import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { EmptyState } from "#/components/shared/empty-state";
import { LoadingArt } from "#/components/shared/empty-state-art";
import { Button } from "#/components/ui/button";
import { SectionBuilderLayout } from "#/features/instructor/courses/components/course-builder/section-builder-layout";
import { getSectionOptions } from "#/features/instructor/courses/queries";
import { CurriculumEmptyArt } from "#/features/shared/courses/components/course-illustrations";

export function SectionDetailPage({
	courseId,
	sectionId,
}: {
	courseId: string;
	sectionId: string;
}) {
	const navigate = useNavigate();
	const { data: section, isLoading } = useQuery(
		getSectionOptions(courseId, sectionId),
	);

	if (isLoading) {
		return (
			<EmptyState
				className="min-h-96"
				art={<LoadingArt />}
				title="Loading section…"
			/>
		);
	}

	if (!section) {
		return (
			<EmptyState
				className="min-h-96"
				art={<CurriculumEmptyArt />}
				title="Section not found"
				action={
					<Button
						onClick={() =>
							navigate({
								to: "/instructor/courses/$courseId/edit",
								params: { courseId },
							})
						}
					>
						Back to curriculum
					</Button>
				}
			/>
		);
	}

	return <SectionBuilderLayout section={section} courseId={courseId} />;
}
