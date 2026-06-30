"use client";

import { useQuery } from "@tanstack/react-query";
import { formatDate } from "date-fns";
import { GripVerticalIcon, UsersIcon } from "lucide-react";
import { AsyncListContent } from "#/components/shared/async-list-content";
import { EnrollmentsEmptyArt } from "#/features/shared/courses/components/course-illustrations";
import { TabCard } from "#/components/shared/tab-card";
import { CardContent } from "#/components/ui/card";
import {
	Item,
	ItemContent,
	ItemDescription,
	ItemMedia,
	ItemTitle,
} from "#/components/ui/item";
import { getCourseEnrollmentsOptions } from "#/features/admin/enrollments/queries";
import type { IEnrollment } from "#/features/admin/enrollments/types";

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
		<TabCard
			icon={<UsersIcon className="size-5" />}
			title="Enrollments"
			description="Students enrolled in this course."
		>
			<CardContent className="flex min-h-0 flex-1 flex-col overflow-y-auto pt-5">
				<AsyncListContent
					isLoading={isLoading}
					isEmpty={enrollments.length === 0}
					emptyArt={<EnrollmentsEmptyArt />}
					emptyTitle="No enrollments yet"
					emptyDescription="Students who enroll in this course will show up here."
				>
					<div className="grid grid-cols-1 gap-2 md:grid-cols-2">
						{enrollments.map((item) => (
							<CourseEnrollmentItem key={item.id} item={item} />
						))}
					</div>
				</AsyncListContent>
			</CardContent>
		</TabCard>
	);
}
