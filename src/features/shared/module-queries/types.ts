interface IModuleQueryAuthor {
	id: string;
	name: string;
	email?: string;
	image?: string | null;
}

export interface IModuleQueryMessage {
	id: string;
	queryId: string;
	authorId: string;
	author?: IModuleQueryAuthor;
	body: string;
	createdAt: string;
}

export interface IModuleQueryListItem {
	id: string;
	moduleId: string | number;
	courseId: string | number;
	studentId: string;
	student?: IModuleQueryAuthor;
	isResolved: boolean;
	createdAt: string;
	updatedAt: string;
}

export interface IModuleQueryThread extends IModuleQueryListItem {
	messages: IModuleQueryMessage[];
}
