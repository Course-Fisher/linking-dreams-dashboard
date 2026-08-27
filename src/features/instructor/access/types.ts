export interface IInstructorAccess {
	userId: string;
	name: string;
	hasFullAccess: boolean;
	permissions: Record<string, string[]>;
	createdAt: string;
}
