"use client";

import { useQuery } from "@tanstack/react-query";
import { LayersIcon } from "lucide-react";
import { AsyncListContent } from "#/components/shared/async-list-content";
import { CurriculumEmptyArt } from "#/features/shared/courses/components/course-illustrations";
import { TabCard } from "#/components/shared/tab-card";
import { CardContent } from "#/components/ui/card";
import { SectionList } from "#/features/admin/courses/components/section-list";
import { getSectionsOptions } from "#/features/admin/courses/queries";

export function CourseSectionTab({ courseId }: { courseId: string }) {
	const { data, isLoading } = useQuery(getSectionsOptions(courseId));
	const sections = data?.data ?? [];

	return (
		<TabCard
			icon={<LayersIcon className="size-5" />}
			title="Curriculum"
			description="Sections and lectures for this course."
		>
			<CardContent className="flex min-h-0 flex-1 flex-col overflow-y-auto pt-5">
				<AsyncListContent
					isLoading={isLoading}
					isEmpty={sections.length === 0}
					emptyArt={<CurriculumEmptyArt />}
					emptyTitle="No curriculum yet"
					emptyDescription="This course's instructor hasn't added any sections yet."
				>
					<SectionList sections={sections} courseId={courseId} />
				</AsyncListContent>
			</CardContent>
		</TabCard>
	);
}
