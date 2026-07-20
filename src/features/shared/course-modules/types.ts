export const MODULE_STATUSES = [
	"draft",
	"scheduled",
	"live",
	"completed",
	"cancelled",
] as const;

export type ModuleStatus = (typeof MODULE_STATUSES)[number];

export interface ICourseModule {
	id: string;
	courseId: string;
	title: string;
	description?: string;
	joinClassUrl?: string;
	recordedClassUrl?: string;
	startTime?: string | null;
	endTime?: string | null;
	isPublished: boolean;
	status: ModuleStatus;
	price: string | null;
	order: number;
	isUnlocked?: boolean;
	createdAt: string;
	updatedAt?: string;
}
