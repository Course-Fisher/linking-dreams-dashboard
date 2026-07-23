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

export type ModuleAccess = "course" | "module" | "none";

export type ModuleAttendanceStatus = "present" | "late" | "absent";

export interface IModuleMatrixCell {
	moduleId: number;
	access: ModuleAccess;
	pricePaid: string | null;
	isRefunded: boolean;
	attendance: ModuleAttendanceStatus | null;
	markedAt: string | null;
}

export interface IModuleMatrixStudent {
	studentId: string;
	name: string;
	email: string;
	image: string | null;
	accessType: "full" | "partial";
	totalPaid: string;
	modulesOwned: number;
	attendanceRate: number;
	cells: IModuleMatrixCell[];
}

export interface IModuleMatrixModule {
	id: number;
	title: string;
	order: number;
	price: string | null;
	status: ModuleStatus;
	startTime: string | null;
}

export interface IModuleMatrix {
	modules: IModuleMatrixModule[];
	students: IModuleMatrixStudent[];
}

export interface IModuleBundle {
	id: string;
	courseId: string;
	title?: string | null;
	price: string;
	order: number;
	moduleIds: number[];
	createdAt: string;
	updatedAt?: string;
}
