import { AttachmentGroup } from "#/components/ui/attachment";
import { DOCUMENT_TYPE_CATEGORIES } from "../constants";
import type { IDocument } from "../types";
import { DocumentItem } from "./document-item";

/**
 * Renders documents grouped by their category, ordered to match the
 * `document_type` enum. Uncategorised documents fall under "Other".
 */
export function DocumentList({
	documents,
	editable = true,
}: {
	documents: IDocument[];
	editable?: boolean;
}) {
	const sections = DOCUMENT_TYPE_CATEGORIES.map((category) => ({
		category,
		docs: documents.filter(
			(d) => (d.documentType ?? "other") === category.value,
		),
	})).filter((section) => section.docs.length > 0);

	return (
		<div className="flex flex-col gap-5">
			{sections.map(({ category, docs }) => (
				<div key={category.value} className="flex flex-col gap-2.5">
					<div className="flex items-center gap-2 text-muted-foreground">
						<category.icon className="size-4" />
						<h4 className="text-xs font-medium uppercase tracking-wide">
							{category.label}
						</h4>
					</div>
					<AttachmentGroup className="flex-col">
						{docs.map((document) => (
							<DocumentItem
								key={document.id}
								document={document}
								editable={editable}
							/>
						))}
					</AttachmentGroup>
				</div>
			))}
		</div>
	);
}
