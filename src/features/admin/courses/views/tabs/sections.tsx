"use client";

import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { LayersIcon } from "lucide-react";
import { EmptyState } from "#/components/shared/empty-state";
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
	const { data, isLoading } = useQuery(getSectionsOptions(courseId));
	const sections = data?.data ?? [];

	return (
		<ListCard
			icon={<LayersIcon className="size-5" />}
			title="Curriculum"
			description="Sections and lectures for this course."
			isLoading={isLoading}
			isEmpty={sections.length === 0}
			loading={
				<LoadingState art={<CurriculumEmptyArt />} text="Loading curriculum…" />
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
