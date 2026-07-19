"use client";

import { useQuery } from "@tanstack/react-query";
import { UsersIcon } from "lucide-react";
import { EmptyState } from "#/components/shared/empty-state";
import { ErrorState } from "#/components/shared/error-state";
import { ListCard } from "#/components/shared/list-card";
import { LoadingState } from "#/components/shared/loading-state";
import { Avatar, AvatarFallback, AvatarImage } from "#/components/ui/avatar";
import {
	Item,
	ItemContent,
	ItemDescription,
	ItemGroup,
	ItemMedia,
	ItemTitle,
} from "#/components/ui/item";
import { getCourseStudentsOptions } from "#/features/shared/courses/queries";

export function SectionStudentsPanel({
	courseId,
	sectionId,
}: {
	courseId: string;
	sectionId: string;
}) {
	const { data, isLoading, isError, refetch } = useQuery(
		getCourseStudentsOptions(courseId, { sectionId, limit: 100 }),
	);

	const students = data?.data ?? [];

	return (
		<ListCard
			fill
			title="Students"
			description="Students enrolled in this section."
			isLoading={isLoading}
			isError={isError}
			isEmpty={!isError && students.length === 0}
			loading={<LoadingState text="Loading students…" />}
			error={
				<ErrorState
					text="We couldn't load students. Please try again."
					reset={() => refetch()}
				/>
			}
			empty={
				<EmptyState
					icon={<UsersIcon className="size-5" />}
					title="No students enrolled in this section yet."
				/>
			}
		>
			<ItemGroup className="gap-0">
				{students.map((student) => (
					<Item key={student.id} className="border-none py-3">
						<ItemMedia>
							<Avatar className="size-8">
								<AvatarImage
									src={student.image ?? undefined}
									alt={student.name}
								/>
								<AvatarFallback className="text-xs font-semibold uppercase">
									{student.name.charAt(0)}
								</AvatarFallback>
							</Avatar>
						</ItemMedia>
						<ItemContent>
							<ItemTitle>{student.name}</ItemTitle>
							<ItemDescription>{student.email}</ItemDescription>
						</ItemContent>
					</Item>
				))}
			</ItemGroup>
		</ListCard>
	);
}
