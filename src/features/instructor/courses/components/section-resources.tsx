"use client";

import { useQuery } from "@tanstack/react-query";
import { PlusIcon } from "lucide-react";
import { useState } from "react";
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
	const [isOpen, setIsOpen] = useState(false);
	const { data, isLoading } = useQuery(getSectionResourcesOptions(sectionId));
	const createMutation = useCreateSectionResource(sectionId, () =>
		setIsOpen(false),
	);

	const resources = data?.data ?? [];

	return (
		<div className="flex flex-col gap-2">
			{isLoading ? (
				<Skeleton className="h-12 w-full rounded-lg" />
			) : resources.length > 0 ? (
				<SectionResourceList
					resources={resources}
					sectionId={sectionId}
					courseId={courseId}
				/>
			) : null}

			<button
				type="button"
				onClick={() => setIsOpen(true)}
				className="group/add flex w-full items-center justify-center gap-2 rounded-lg border border-dashed border-border bg-transparent py-2.5 text-sm font-medium text-muted-foreground transition-colors hover:border-primary/40 hover:bg-primary/5 hover:text-primary"
			>
				<PlusIcon className="size-4 transition-transform group-hover/add:rotate-90" />
				Add content
			</button>

			<Dialog open={isOpen} onOpenChange={setIsOpen}>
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
						onCancel={() => setIsOpen(false)}
					/>
				</DialogContent>
			</Dialog>
		</div>
	);
}
