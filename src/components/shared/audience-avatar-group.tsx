"use client";

import { UsersIcon } from "lucide-react";
import { useState } from "react";
import { RecipientsDialog } from "#/components/shared/recipients-dialog";
import { Avatar, AvatarFallback, AvatarImage } from "#/components/ui/avatar";
import {
	Tooltip,
	TooltipContent,
	TooltipTrigger,
} from "#/components/ui/tooltip";
import { useTargetableStudents } from "#/features/shared/sections/hooks";

const MAX_VISIBLE = 3;

interface AudienceAvatarGroupProps {
	studentIds: string[] | undefined;
	courseId: string;
	sectionId?: string;
}

export function AudienceAvatarGroup({
	studentIds,
	courseId,
	sectionId,
}: AudienceAvatarGroupProps) {
	const [isOpen, setIsOpen] = useState(false);
	const roster = useTargetableStudents({ courseId, sectionId });

	if (!studentIds?.length) {
		return (
			<span className="inline-flex shrink-0 items-center gap-1 text-xs text-muted-foreground">
				<UsersIcon className="size-3.5" />
				Everyone
			</span>
		);
	}

	const targeted = studentIds
		.map((id) => roster.find((student) => student.id === id))
		.filter((student): student is NonNullable<typeof student> => !!student);
	const visible = targeted.slice(0, MAX_VISIBLE);
	const overflow = targeted.length - visible.length;

	return (
		<>
			<button
				type="button"
				onClick={() => setIsOpen(true)}
				className="inline-flex shrink-0 items-center -space-x-2 rounded-full outline-none hover:opacity-90 focus-visible:ring-2 focus-visible:ring-ring/50"
				aria-label={`View ${targeted.length} targeted student${targeted.length === 1 ? "" : "s"}`}
			>
				{visible.map((student) => (
					<Tooltip key={student.id}>
						<TooltipTrigger asChild>
							<Avatar className="size-6 border-2 border-background">
								{student.image && <AvatarImage src={student.image} alt="" />}
								<AvatarFallback className="text-[10px] font-semibold uppercase">
									{student.name.charAt(0)}
								</AvatarFallback>
							</Avatar>
						</TooltipTrigger>
						<TooltipContent>{student.name}</TooltipContent>
					</Tooltip>
				))}
				{overflow > 0 && (
					<Avatar className="size-6 border-2 border-background">
						<AvatarFallback className="text-[10px] font-semibold">
							+{overflow}
						</AvatarFallback>
					</Avatar>
				)}
			</button>

			<RecipientsDialog
				students={targeted}
				open={isOpen}
				onOpenChange={setIsOpen}
			/>
		</>
	);
}
