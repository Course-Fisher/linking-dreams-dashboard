export const MODULE_STATUSES = [
	"draft",
	"scheduled",
	"live",
	"completed",
	"cancelled",
] as const;

export type ModuleStatus = (typeof MODULE_STATUSES)[number];

export const MODULE_TYPES = ["regular", "offer"] as const;
export type ModuleType = (typeof MODULE_TYPES)[number];

export const OFFER_LAYOUTS = ["cta", "choices", "info"] as const;
export type OfferLayout = (typeof OFFER_LAYOUTS)[number];

export interface IOfferChoice {
	id: string;
	label: string;
	description?: string;
	couponId?: number;
}

export interface IOfferData {
	ctaUrl?: string;
	choices?: IOfferChoice[];
	image?: string;
	layout?: OfferLayout;
}

export interface ICourseModule {
	id: string;
	courseId: string;
	title: string;
	description?: string;
	joinClassUrl?: string;
	recordedClassUrl?: string;
	startTime?: string | null;
	endTime?: string | null;
	liveStartedAt?: string | null;
	liveEndedAt?: string | null;
	isPublished: boolean;
	status: ModuleStatus;
	price: string | null;
	order: number;
	type: ModuleType;
	offerData?: IOfferData | null;
	isUnlocked?: boolean;
	hasResponded?: boolean;
	createdAt: string;
	updatedAt?: string;
}

export interface IOfferResponse {
	id: string;
	moduleId: string;
	courseId: string;
	studentId: string;
	choiceId?: string | null;
	createdAt: string;
	student?: {
		id: string;
		name: string;
		email: string;
		image: string | null;
	};
}

export type ModuleAccess = "course" | "module" | "none";

export type ModuleAttendanceStatus = "present" | "late" | "absent";

export interface IMatrixCellBase {
	moduleId: number;
	access: ModuleAccess;
	pricePaid: string | null;
	isRefunded: boolean;
	attendance: ModuleAttendanceStatus | null;
}

interface IModuleMatrixCell extends IMatrixCellBase {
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

export interface IMatrixCellModule {
	id: number;
	title: string;
	order: number;
	startTime: string | null;
}

export interface IModuleMatrixModule extends IMatrixCellModule {
	price: string | null;
	status: ModuleStatus;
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
