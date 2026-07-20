"use client";

import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { useState } from "react";
import { EmptyState } from "#/components/shared/empty-state";
import { ListCard } from "#/components/shared/list-card";
import { LoadingState } from "#/components/shared/loading-state";
import { SearchInput } from "#/components/shared/search-input";
import { Badge } from "#/components/ui/badge";
import { getInstructorCoursesPageOptions } from "#/features/instructor/courses/queries";
import { SessionsEmptyArt } from "#/features/shared/courses/components/course-illustrations";

export function LiveClassesCoursesPicker() {
	const [search, setSearch] = useState("");
	const { data, isLoading } = useQuery(
		getInstructorCoursesPageOptions({ search: search || undefined }),
	);
	const courses = data?.data ?? [];

	return (
		<ListCard
			title="Live Classes"
			description="Pick a course to manage its live classes."
			isLoading={isLoading}
			isEmpty={!search && courses.length === 0}
			loading={
				<LoadingState art={<SessionsEmptyArt />} text="Loading courses…" />
			}
			empty={
				<EmptyState
					art={<SessionsEmptyArt />}
					title="No courses yet, create one first to schedule live classes."
				/>
			}
		>
			<div className="flex flex-col gap-4 py-4">
				<SearchInput
					placeholder="Search courses..."
					onSearch={setSearch}
					className="w-full sm:max-w-sm"
				/>
				<div className="flex flex-col gap-2">
					{courses.map((course) => (
						<Link
							key={course.id}
							to="/instructor/live-classes/$courseId"
							params={{ courseId: course.id }}
							className="flex items-center justify-between gap-4 rounded-lg border p-3 hover:bg-muted/50"
						>
							<span className="min-w-0 flex-1 truncate text-sm font-medium">
								{course.title}
							</span>
							<Badge variant={course.isPublished ? "default" : "outline"}>
								{course.isPublished ? "Published" : "Draft"}
							</Badge>
						</Link>
					))}
				</div>
			</div>
		</ListCard>
	);
}
