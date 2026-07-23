interface IQaAuthor {
	id: string;
	name: string;
	image?: string | null;
}

export interface IQaAnswer {
	id: number;
	questionId: number;
	authorId: string;
	body: string;
	isAccepted: boolean;
	author?: IQaAuthor;
	createdAt: string;
	updatedAt: string;
}

export interface IQaQuestionListItem {
	id: number;
	courseId: number;
	sectionId?: number | null;
	scope?: "course" | "section";
	lessonId: number | null;
	authorId: string;
	title: string;
	body: string;
	isResolved: boolean;
	answerCount: number;
	author?: IQaAuthor;
	createdAt: string;
	updatedAt: string;
}

export interface IQaQuestion {
	id: number;
	courseId: number;
	sectionId?: number | null;
	scope?: "course" | "section";
	lessonId: number | null;
	authorId: string;
	title: string;
	body: string;
	isResolved: boolean;
	author?: IQaAuthor;
	answers: IQaAnswer[];
	createdAt: string;
	updatedAt: string;
}
