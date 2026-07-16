import { useQuery } from "@tanstack/react-query";
import { Link, useNavigate } from "@tanstack/react-router";
import { EmptyState } from "#/components/shared/empty-state";
import { LoadingArt } from "#/components/shared/empty-state-art";
import { Button } from "#/components/ui/button";
import { CourseBuilderLayout } from "#/features/instructor/courses/components/course-builder/builder-layout";
import { SectionDetail } from "#/features/instructor/courses/components/section-detail";
import {
	getCourseOptions,
	getSectionOptions,
} from "#/features/instructor/courses/queries";
import {
	CourseNotFoundArt,
	CurriculumEmptyArt,
} from "#/features/shared/courses/components/course-illustrations";

export function SectionDetailPage({
	courseId,
	sectionId,
}: {
	courseId: string;
	sectionId: string;
}) {
	const navigate = useNavigate();
	const { data: course, isLoading: isCourseLoading } = useQuery(
		getCourseOptions(courseId),
	);
	const { data: section, isLoading: isSectionLoading } = useQuery(
		getSectionOptions(courseId, sectionId),
	);

	if (isCourseLoading || isSectionLoading) {
		return (
			<EmptyState
				className="min-h-96"
				art={<LoadingArt />}
				title="Loading section…"
			/>
		);
	}

	if (!course) {
		return (
			<EmptyState
				className="min-h-96"
				art={<CourseNotFoundArt />}
				title="Course not found"
				action={
					<Button asChild>
						<Link to="/instructor/courses">Back to courses</Link>
					</Button>
				}
			/>
		);
	}

	const backToEdit = () =>
		navigate({
			to: "/instructor/courses/$courseId/edit",
			params: { courseId },
		});

	if (!section) {
		return (
			<EmptyState
				className="min-h-96"
				art={<CurriculumEmptyArt />}
				title="Section not found"
				action={<Button onClick={backToEdit}>Back to curriculum</Button>}
			/>
		);
	}

	return (
		<CourseBuilderLayout
			course={course}
			courseId={courseId}
			sectionOverride={{
				activeKey: "curriculum",
				content: (
					<SectionDetail
						section={section}
						courseId={courseId}
						onBack={backToEdit}
					/>
				),
				onNavigate: backToEdit,
			}}
		/>
	);
}
