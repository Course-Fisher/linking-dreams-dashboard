export interface IDocument {
	id: number;
	profileId: number;
	name: string;
	url: string;
	type: string;
	cloudinaryPublicId: string | null;
	createdAt: string;
	updatedAt: string;
	downloadUrl: string;
}
