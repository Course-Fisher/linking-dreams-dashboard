"use client";

import { ModuleViewItem } from "#/features/shared/course-modules/components/module-view-item";
import type { ICourseModule } from "#/features/shared/course-modules/types";

interface ModuleViewListProps {
	modules: ICourseModule[];
	courseId: string;
	onSelectModule: (module: ICourseModule) => void;
}

export function ModuleViewList({
	modules,
	courseId,
	onSelectModule,
}: ModuleViewListProps) {
	return (
		<div className="flex flex-col gap-2">
			{modules.map((module) => (
				<ModuleViewItem
					key={module.id}
					item={module}
					courseId={courseId}
					onSelect={onSelectModule}
				/>
			))}
		</div>
	);
}
