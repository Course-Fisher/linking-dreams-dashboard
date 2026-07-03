"use client";

import { useQuery } from "@tanstack/react-query";
import { formatDate } from "date-fns";
import { GripVerticalIcon, UsersIcon } from "lucide-react";
import { EmptyState } from "#/components/shared/empty-state";
import { ListCard } from "#/components/shared/list-card";
import { LoadingState } from "#/components/shared/loading-state";
import {
	Item,
	ItemContent,
	ItemDescription,
	ItemMedia,
	ItemTitle,
} from "#/components/ui/item";
import { getCourseEnrollmentsOptions } from "#/features/admin/enrollments/queries";
import type { IEnrollment } from "#/features/admin/enrollments/types";
import { EnrollmentsEmptyArt } from "#/features/shared/courses/components/course-illustrations";

function CourseEnrollmentItem({ item }: { item: IEnrollment }) {
	return (
		<Item variant={item.status === "active" ? "primary" : "muted"}>
			<ItemMedia variant="icon">
				<GripVerticalIcon />
			</ItemMedia>
			<ItemContent>
				<ItemTitle className="line-clamp-1">{item.student.name}</ItemTitle>
				<ItemDescription>
					{formatDate(item.enrolledAt, "yyyy-MM-dd (hh:mm a)")}
				</ItemDescription>
			</ItemContent>
			<ItemContent className="flex-none text-center">
				<ItemDescription>{item.pricePaid}</ItemDescription>
			</ItemContent>
		</Item>
	);
}

export function CourseEnrollmentsTab({ courseId }: { courseId: string }) {
	const { data, isLoading } = useQuery(getCourseEnrollmentsOptions(courseId));

	const enrollments = data?.data ?? [];

	return (
		<ListCard
			icon={<UsersIcon className="size-5" />}
			title="Enrollments"
			description="Students enrolled in this course."
			isLoading={isLoading}
			isEmpty={enrollments.length === 0}
			loading={
				<LoadingState
					art={<EnrollmentsEmptyArt />}
					text="Loading enrollments…"
				/>
			}
			empty={
				<EmptyState art={<EnrollmentsEmptyArt />} title="No enrollments yet" />
			}
		>
			<div className="grid grid-cols-1 gap-2 md:grid-cols-2">
				{enrollments.map((item) => (
					<CourseEnrollmentItem key={item.id} item={item} />
				))}
			</div>
		</ListCard>
	);
}
