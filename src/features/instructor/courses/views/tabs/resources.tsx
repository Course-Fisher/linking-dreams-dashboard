"use client";

import { useQuery } from "@tanstack/react-query";
import { PaperclipIcon, PlusIcon } from "lucide-react";
import { useState } from "react";
import { EmptyState } from "#/components/shared/empty-state";
import { ListCard } from "#/components/shared/list-card";
import { LoadingState } from "#/components/shared/loading-state";
import { Button } from "#/components/ui/button";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogHeader,
	DialogTitle,
	DialogTrigger,
} from "#/components/ui/dialog";
import { ResourceForm } from "#/features/instructor/courses/components/resource-form";
import { ResourceList } from "#/features/instructor/courses/components/resource-list";
import { useCreateResource } from "#/features/instructor/courses/mutations";
import { getResourcesOptions } from "#/features/instructor/courses/queries";
import { ResourcesEmptyArt } from "#/features/shared/courses/components/course-illustrations";

export function CourseResourcesTab({ courseId }: { courseId: string }) {
	const [isOpen, setIsOpen] = useState(false);
	const { data, isLoading } = useQuery(getResourcesOptions(courseId));
	const createMutation = useCreateResource(courseId, () => setIsOpen(false));

	const resources = data?.data ?? [];

	const createDialog = (
		<Dialog open={isOpen} onOpenChange={setIsOpen}>
			<DialogTrigger asChild>
				<Button>
					<PlusIcon />
					Create
				</Button>
			</DialogTrigger>
			<DialogContent className="gap-0 overflow-hidden p-4 sm:max-w-3xl lg:max-w-4xl">
				<DialogHeader className="sr-only">
					<DialogTitle>Create Resource</DialogTitle>
					<DialogDescription>
						Attach a downloadable file or an external link for students.
					</DialogDescription>
				</DialogHeader>
				<ResourceForm
					onSubmit={(values) => createMutation.mutate(values)}
					isPending={createMutation.isPending}
					onCancel={() => setIsOpen(false)}
				/>
			</DialogContent>
		</Dialog>
	);

	return (
		<ListCard
			icon={<PaperclipIcon className="size-5" />}
			title="Resources"
			description="Supplementary files and links. Drag to reorder."
			action={createDialog}
			isLoading={isLoading}
			isEmpty={resources.length === 0}
			loading={
				<LoadingState art={<ResourcesEmptyArt />} text="Loading resources…" />
			}
			empty={
				<EmptyState
					art={<ResourcesEmptyArt />}
					title="No resources yet"
					action={createDialog}
				/>
			}
		>
			<ResourceList resources={resources} courseId={courseId} />
		</ListCard>
	);
}
