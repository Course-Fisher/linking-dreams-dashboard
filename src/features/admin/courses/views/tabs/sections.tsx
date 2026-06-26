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
import { ScrollArea } from "#/components/ui/scroll-area";
import { SectionList } from "#/features/admin/courses/components/section-list";
import { getSectionsOptions } from "#/features/admin/sections/queries";

export function CourseSectionTab({ courseId }: { courseId: string }) {
	const { data, isLoading } = useQuery(getSectionsOptions(courseId));
	const sections = data?.data ?? [];

	return (
		<Card className="min-h-0 flex-1">
			<CardHeader>
				<CardTitle>Course Sections</CardTitle>
				<CardDescription>Manage sections</CardDescription>
			</CardHeader>
			<CardContent className="min-h-0 flex-1 flex flex-col overflow-hidden p-0">
				<ScrollArea className="min-h-0 flex-1 px-4">
					{isLoading ? (
						<LoadingState />
					) : (
						<SectionList sections={sections} courseId={courseId} />
					)}
				</ScrollArea>
			</CardContent>
		</Card>
	);
}
