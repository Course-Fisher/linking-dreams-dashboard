"use client";

import { useQuery } from "@tanstack/react-query";
import { PlusIcon } from "lucide-react";
import { useState } from "react";
import {
	Drawer,
	DrawerContent,
	DrawerDescription,
	DrawerHeader,
	DrawerTitle,
	DrawerTrigger,
} from "#/components/ui/drawer";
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

			<Drawer open={isOpen} onOpenChange={setIsOpen}>
				<DrawerTrigger asChild>
					<button
						type="button"
						className="group/add flex w-full items-center justify-center gap-2 rounded-lg border border-dashed border-border bg-transparent py-2.5 text-sm font-medium text-muted-foreground transition-colors hover:border-primary/40 hover:bg-primary/5 hover:text-primary"
					>
						<PlusIcon className="size-4 transition-transform group-hover/add:rotate-90" />
						Add content
					</button>
				</DrawerTrigger>
				<DrawerContent className="lg:max-w-4xl lg:mx-auto">
					<DrawerHeader className="sr-only">
						<DrawerTitle>Add Content</DrawerTitle>
						<DrawerDescription>
							Text, image, video, PDF, link, or assignment for this section
						</DrawerDescription>
					</DrawerHeader>
					<div className="overflow-y-auto p-4">
						<ResourceForm
							onSubmit={(values) => createMutation.mutate(values)}
							isPending={createMutation.isPending}
							onCancel={() => setIsOpen(false)}
						/>
					</div>
				</DrawerContent>
			</Drawer>
		</div>
	);
}
