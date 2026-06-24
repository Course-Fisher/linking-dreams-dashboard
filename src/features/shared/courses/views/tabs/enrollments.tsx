"use client";

import { useQuery } from "@tanstack/react-query";
import { formatDate } from "date-fns";
import { GripVerticalIcon } from "lucide-react";
import { LoadingState } from "#/components/shared/loading-state";
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "#/components/ui/card";
import { getCourseEnrollmentsOptions } from "#/features/shared/enrollments/queries";
import type { IEnrollment } from "#/features/shared/enrollments/types.ts";
import {
	Item,
	ItemContent,
	ItemDescription,
	ItemMedia,
	ItemTitle,
} from "@/components/ui/item";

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

export function CourseEnrollmentsTab({
	courseId,
	isAdmin,
}: {
	courseId: string;
	isAdmin?: boolean;
}) {
	const { data, isLoading } = useQuery(
		getCourseEnrollmentsOptions(!!isAdmin, courseId),
	);

	return (
		<Card>
			<CardHeader>
				<CardTitle>Course Enrollments</CardTitle>
				<CardDescription>Manage enrollments</CardDescription>
			</CardHeader>
			<CardContent>
				{isLoading ? (
					<LoadingState />
				) : (
					<div className="grid grid-cols-1 md:grid-cols-2 gap-2">
						{data?.data.map((item) => (
							<CourseEnrollmentItem key={item.id} item={item} />
						))}
					</div>
				)}
			</CardContent>
		</Card>
	);
}
