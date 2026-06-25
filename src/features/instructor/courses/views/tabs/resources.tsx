"use client";

import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { CreateDialog } from "#/components/shared/dialog/create-dialog";
import { LoadingState } from "#/components/shared/loading-state";
import {
	Card,
	CardAction,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "#/components/ui/card";
import { ResourceForm } from "#/features/instructor/courses/components/resource-form";
import { ResourceList } from "#/features/instructor/courses/components/resource-list";
import { useCreateResource } from "#/features/instructor/resources/mutations";
import { getResourcesOptions } from "#/features/instructor/resources/queries";

export function CourseResourcesTab({ courseId }: { courseId: string }) {
	const [isOpen, setIsOpen] = useState(false);
	const { data, isLoading } = useQuery(getResourcesOptions(courseId));
	const createMutation = useCreateResource(courseId, () => setIsOpen(false));

	const resources = data?.data ?? [];

	return (
		<Card>
			<CardHeader>
				<CardTitle>Course Resources</CardTitle>
				<CardDescription>Manage course resources</CardDescription>
				<CardAction>
					<CreateDialog
						title="Create Resource"
						description="Add a new resource"
						isOpen={isOpen}
						onOpenChange={setIsOpen}
					>
						<ResourceForm
							onSubmit={(values) => createMutation.mutate(values)}
							isPending={createMutation.isPending}
						/>
					</CreateDialog>
				</CardAction>
			</CardHeader>
			<CardContent>
				{isLoading ? (
					<LoadingState />
				) : (
					<ResourceList resources={resources} courseId={courseId} />
				)}
			</CardContent>
		</Card>
	);
}
