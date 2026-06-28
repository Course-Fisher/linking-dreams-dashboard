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
import {
	Item,
	ItemContent,
	ItemDescription,
	ItemMedia,
	ItemTitle,
} from "#/components/ui/item";
import { ScrollArea } from "#/components/ui/scroll-area";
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

	return (
		<Card className="min-h-0 flex-1">
			<CardHeader>
				<CardTitle>Course Enrollments</CardTitle>
				<CardDescription>Manage enrollments</CardDescription>
			</CardHeader>
			<CardContent className="min-h-0 flex-1 flex flex-col overflow-hidden p-0">
				<ScrollArea className="min-h-0 flex-1 px-4">
					{isLoading ? (
						<LoadingState />
					) : (
						<div className="grid grid-cols-1 md:grid-cols-2 gap-2">
							{data?.data.map((item) => (
								<CourseEnrollmentItem key={item.id} item={item} />
							))}
						</div>
					)}
				</ScrollArea>
			</CardContent>
		</Card>
	);
}
