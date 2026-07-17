import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { EmptyState } from "#/components/shared/empty-state";
import { LoadingArt } from "#/components/shared/empty-state-art";
import { Button } from "#/components/ui/button";
import { Card } from "#/components/ui/card";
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

	// Loading / not-found share the builder's full-height card frame so the
	// shell stays identical across states instead of a bare centered art.
	if (isLoading) {
		return (
			<Card className="flex h-full min-h-0 flex-1 flex-col overflow-hidden">
				<EmptyState
					className="flex-1"
					art={<LoadingArt />}
					title="Loading section…"
				/>
			</Card>
		);
	}

	if (!section) {
		return (
			<Card className="flex h-full min-h-0 flex-1 flex-col overflow-hidden">
				<EmptyState
					className="flex-1"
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
			</Card>
		);
	}

	return <SectionBuilderLayout section={section} courseId={courseId} />;
}
