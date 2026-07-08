import { MailIcon } from "lucide-react";
import { type ReactNode, useState } from "react";
import { Badge } from "#/components/ui/badge";
import { Item, ItemContent, ItemMedia, ItemTitle } from "#/components/ui/item";
import type { IStudent } from "#/features/admin/students/types";

interface StudentItemProps {
	student: IStudent;
	/** Renders the role-specific `StudentPreviewDialog`. */
	renderPreview: (
		student: IStudent,
		open: boolean,
		onOpenChange: (open: boolean) => void,
	) => ReactNode;
}

export function StudentItem({ student, renderPreview }: StudentItemProps) {
	const [isPreviewOpen, setIsPreviewOpen] = useState(false);

	return (
		<>
			<Item
				asChild
				variant={student.isBlocked ? "muted" : "default"}
				className="cursor-pointer"
			>
				<button type="button" onClick={() => setIsPreviewOpen(true)}>
					<ItemMedia variant="icon">
						<div className="flex size-8 items-center justify-center rounded-full bg-muted text-xs font-semibold uppercase text-muted-foreground">
							{student.name.charAt(0)}
						</div>
					</ItemMedia>
					<ItemContent>
						<ItemTitle>{student.name}</ItemTitle>
						<div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
							<span className="flex items-center gap-1">
								<MailIcon className="size-3" />
								{student.email}
							</span>
							{student.createdAt && (
								<>
									<span className="text-foreground/40">|</span>
									<span>
										Joined {new Date(student.createdAt).toLocaleDateString()}
									</span>
								</>
							)}
						</div>
					</ItemContent>
					{student.isBlocked && (
						<Badge variant="destructive" className="shrink-0">
							Blocked
						</Badge>
					)}
				</button>
			</Item>

			{renderPreview(student, isPreviewOpen, setIsPreviewOpen)}
		</>
	);
}
