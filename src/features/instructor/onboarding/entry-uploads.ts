export interface EntryUpload<T> {
	file?: File;
	name: string;
	documentType: T;
	metadata: Record<string, string>;
}

export function entryUploads<T>(
	base: Omit<EntryUpload<T>, "file">,
	files: File[],
	isEditing: boolean,
): EntryUpload<T>[] {
	if (files.length > 0) return files.map((file) => ({ ...base, file }));
	return isEditing ? [] : [base];
}
