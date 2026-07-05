"use client";

import { useQuery } from "@tanstack/react-query";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogHeader,
	DialogTitle,
} from "#/components/ui/dialog";
import { Skeleton } from "#/components/ui/skeleton";
import { useCreateSectionResource } from "#/features/instructor/courses/mutations";
import { getSectionResourcesOptions } from "#/features/instructor/courses/queries";
import { ResourceForm } from "./resource-form";
import { SectionResourceList } from "./section-resource-list";

export function SectionResources({
	sectionId,
	courseId,
}: {
	sectionId: string;
	courseId: string;
}) {
	const { data, isLoading } = useQuery(getSectionResourcesOptions(sectionId));
	const resources = data?.data ?? [];

	if (isLoading) return <Skeleton className="h-12 w-full rounded-lg" />;
	if (resources.length === 0) return null;

	return (
		<SectionResourceList
			resources={resources}
			sectionId={sectionId}
			courseId={courseId}
		/>
	);
}

interface AddSectionResourceDialogProps {
	sectionId: string;
	open: boolean;
	onOpenChange: (open: boolean) => void;
}

export function AddSectionResourceDialog({
	sectionId,
	open,
	onOpenChange,
}: AddSectionResourceDialogProps) {
	const createMutation = useCreateSectionResource(sectionId, () =>
		onOpenChange(false),
	);

	return (
		<Dialog open={open} onOpenChange={onOpenChange}>
			<DialogContent className="gap-0 overflow-hidden p-4 sm:max-w-3xl lg:max-w-4xl">
				<DialogHeader className="sr-only">
					<DialogTitle>Add Content</DialogTitle>
					<DialogDescription>
						Text, image, video, PDF, link, or assignment for this section
					</DialogDescription>
				</DialogHeader>
				<ResourceForm
					onSubmit={(values) => createMutation.mutate(values)}
					isPending={createMutation.isPending}
					onCancel={() => onOpenChange(false)}
				/>
			</DialogContent>
		</Dialog>
	);
}
