"use client";

import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { EmptyState } from "#/components/shared/empty-state";
import { ErrorState } from "#/components/shared/error-state";
import { ListCard } from "#/components/shared/list-card";
import { LoadingState } from "#/components/shared/loading-state";
import { SectionList } from "#/features/admin/courses/components/section-list";
import { getSectionsOptions } from "#/features/admin/courses/queries";
import { CurriculumEmptyArt } from "#/features/shared/courses/components/course-illustrations";

export function CourseSectionTab({
	courseId,
	courseIsFree,
	courseIsPublished,
}: {
	courseId: string;
	courseIsFree?: boolean;
	courseIsPublished?: boolean;
}) {
	const navigate = useNavigate();
	const { data, isLoading, isError, refetch } = useQuery(
		getSectionsOptions(courseId),
	);
	const sections = data?.data ?? [];

	return (
		<ListCard
			title="Curriculum"
			description="Sections and lectures for this course."
			isLoading={isLoading}
			isError={isError}
			isEmpty={!isError && sections.length === 0}
			loading={
				<LoadingState art={<CurriculumEmptyArt />} text="Loading curriculum…" />
			}
			error={
				<ErrorState
					text="Couldn't load this course's curriculum."
					reset={() => refetch()}
				/>
			}
			empty={
				<EmptyState art={<CurriculumEmptyArt />} title="No curriculum yet" />
			}
		>
			<SectionList
				sections={sections}
				courseId={courseId}
				courseIsFree={courseIsFree}
				courseIsPublished={courseIsPublished}
				onSelectSection={(section) =>
					navigate({
						to: "/admin/courses/$courseId/sections/$sectionId",
						params: { courseId, sectionId: section.id },
					})
				}
			/>
		</ListCard>
	);
}
