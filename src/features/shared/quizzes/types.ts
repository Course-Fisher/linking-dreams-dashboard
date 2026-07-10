export interface IQuizOption {
	id: number;
	questionId: number;
	text: string;
	isCorrect: boolean;
	order: number;
}

export interface IQuizQuestion {
	id: number;
	quizId: number;
	prompt: string;
	points: number;
	order: number;
	options: IQuizOption[];
}

export interface IQuizListItem {
	id: number;
	courseId: number;
	sectionId?: number | null;
	scope?: "course" | "section";
	title: string;
	description: string | null;
	passingScore: number;
	order: number;
	isPublished: boolean;
	questionCount: number;
	createdAt: string;
	updatedAt: string;
}

export interface IQuiz {
	id: number;
	courseId: number;
	sectionId?: number | null;
	scope?: "course" | "section";
	title: string;
	description: string | null;
	passingScore: number;
	order: number;
	isPublished: boolean;
	questions: IQuizQuestion[];
	createdAt: string;
	updatedAt: string;
}
