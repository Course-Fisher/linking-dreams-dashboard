"use client";

import { useQuery } from "@tanstack/react-query";
import { PlusIcon } from "lucide-react";
import { useState } from "react";
import { LoadingState } from "#/components/shared/loading-state";
import { Button } from "#/components/ui/button";
import {
	Card,
	CardAction,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "#/components/ui/card";
import {
	Drawer,
	DrawerContent,
	DrawerDescription,
	DrawerHeader,
	DrawerTitle,
	DrawerTrigger,
} from "#/components/ui/drawer";
import { SectionForm } from "#/features/instructor/courses/components/section-form";
import { SectionList } from "#/features/instructor/courses/components/section-list";
import { useCreateSection } from "#/features/instructor/sections/mutations";
import { getSectionsOptions } from "#/features/instructor/sections/queries";

export function CourseSectionTab({ courseId }: { courseId: string }) {
	const [isOpen, setIsOpen] = useState(false);
	const { data, isLoading } = useQuery(getSectionsOptions(courseId));
	const createMutation = useCreateSection(courseId, () => setIsOpen(false));

	const sections = data?.data ?? [];

	return (
		<Card>
			<CardHeader>
				<CardTitle>Course Sections</CardTitle>
				<CardDescription>Manage sections</CardDescription>
				<CardAction>
					<Drawer open={isOpen} onOpenChange={setIsOpen}>
						<DrawerTrigger asChild>
							<Button>
								<PlusIcon />
								Create
							</Button>
						</DrawerTrigger>
						<DrawerContent>
							<DrawerHeader>
								<DrawerTitle>Create Section</DrawerTitle>
								<DrawerDescription>Create new section</DrawerDescription>
							</DrawerHeader>
							<div className="overflow-y-auto px-4 pb-4">
								<SectionForm
									onSubmit={(values) => createMutation.mutate(values)}
									isPending={createMutation.isPending}
								/>
							</div>
						</DrawerContent>
					</Drawer>
				</CardAction>
			</CardHeader>
			<CardContent>
				{isLoading ? (
					<LoadingState />
				) : (
					<SectionList sections={sections} courseId={courseId} />
				)}
			</CardContent>
		</Card>
	);
}
