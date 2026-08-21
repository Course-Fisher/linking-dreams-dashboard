"use client";

import { ViewDialog } from "#/components/shared/dialog/view-dialog";
import { StudentItemContent } from "#/components/shared/student-item";
import { Item, ItemGroup } from "#/components/ui/item";
import { ScrollArea } from "#/components/ui/scroll-area";

interface RecipientsDialogProps {
	students: { id: string; name: string; email?: string; image?: string | null }[];
	open: boolean;
	onOpenChange: (open: boolean) => void;
}

export function RecipientsDialog({
	students,
	open,
	onOpenChange,
}: RecipientsDialogProps) {
	return (
		<ViewDialog
			title="Visible to"
			description={`${students.length} student${students.length === 1 ? "" : "s"}`}
			open={open}
			onOpenChange={onOpenChange}
		>
			<ScrollArea className="max-h-80 [&_[data-slot=scroll-area-viewport]]:max-h-80">
				<ItemGroup className="gap-0.5">
					{students.map((student) => (
						<Item key={student.id} size="sm">
							<StudentItemContent
								name={student.name}
								email={student.email}
								image={student.image}
							/>
						</Item>
					))}
				</ItemGroup>
			</ScrollArea>
		</ViewDialog>
	);
}
