export interface IDocumentFile {
	id: number;
	groupId: number;
	url: string;
	cloudinaryPublicId: string | null;
	downloadUrl: string;
	createdAt: string;
	updatedAt: string;
}

export interface IDocument {
	id: number;
	profileId: number;
	name: string;
	files: IDocumentFile[];
	createdAt: string;
	updatedAt: string;
}
