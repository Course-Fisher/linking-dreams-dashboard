export interface IModuleProgress {
	studentId: string;
	student?: { id: string; name: string; email: string };
	status: string;
	progressPercent: number;
	completedAt: string | null;
	lastActivityAt: string | null;
}

export interface IModuleProgressSummary {
	moduleId: number;
	totalStudents: number;
	completedCount: number;
	students: IModuleProgress[];
}

export interface IMyModuleProgress {
	moduleId: number;
	status: string;
	progressPercent: number;
	completedAt: string | null;
}
