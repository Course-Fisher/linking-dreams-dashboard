"use client";

import { useQuery } from "@tanstack/react-query";
import { LoadingState } from "#/components/shared/loading-state";
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "#/components/ui/card";
import { SectionList } from "#/features/admin/courses/components/section-list";
import { getSectionsOptions } from "#/features/admin/sections/queries";

export function CourseSectionTab({ courseId }: { courseId: string }) {
	const { data, isLoading } = useQuery(getSectionsOptions(courseId));
	const sections = data?.data ?? [];

	return (
		<Card>
			<CardHeader>
				<CardTitle>Course Sections</CardTitle>
				<CardDescription>Manage sections</CardDescription>
			</CardHeader>
			<CardContent>
				{isLoading ? (
					<LoadingState />
				) : (
					<SectionList sections={sections} courseId={courseId} />
				)}
			</CardContent>
		</Card>
	);
}
