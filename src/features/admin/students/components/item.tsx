import { Link } from "@tanstack/react-router";
import { MailIcon } from "lucide-react";
import { Badge } from "#/components/ui/badge";
import { Item, ItemContent, ItemMedia, ItemTitle } from "#/components/ui/item";
import type { IStudent } from "#/features/shared/students/types.ts";

interface StudentItemProps {
	student: IStudent;
	/** Which dashboard the detail link belongs to. */
	basePath?: "admin" | "instructor";
}

export function StudentItem({ student, basePath = "admin" }: StudentItemProps) {
	const detailTo =
		basePath === "instructor"
			? "/instructor/students/$studentId"
			: "/admin/students/$studentId";

	return (
		<Item variant={student.isBlocked ? "muted" : "default"}>
			<ItemMedia variant="icon">
				<div className="flex size-8 items-center justify-center rounded-full bg-muted text-xs font-semibold uppercase text-muted-foreground">
					{student.name.charAt(0)}
				</div>
			</ItemMedia>
			<ItemContent>
				<ItemTitle>
					<Link
						to={detailTo}
						params={{ studentId: student.id }}
						className="hover:underline"
					>
						{student.name}
					</Link>
				</ItemTitle>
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
		</Item>
	);
}
