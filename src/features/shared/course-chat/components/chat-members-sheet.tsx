import { useInfiniteQuery } from "@tanstack/react-query";
import { UsersIcon } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "#/components/ui/avatar";
import { Badge } from "#/components/ui/badge";
import { Button } from "#/components/ui/button";
import {
	Sheet,
	SheetContent,
	SheetDescription,
	SheetHeader,
	SheetTitle,
	SheetTrigger,
} from "#/components/ui/sheet";
import { Spinner } from "#/components/ui/spinner";
import { getChatMembersOptions } from "../queries";

function initials(name: string): string {
	return (
		name
			.trim()
			.split(/\s+/)
			.slice(0, 2)
			.map((part) => part[0] ?? "")
			.join("")
			.toUpperCase() || "?"
	);
}

export function ChatMembersSheet({ courseId }: { courseId: string }) {
	const { data, fetchNextPage, hasNextPage, isFetchingNextPage } =
		useInfiniteQuery(getChatMembersOptions(courseId));

	const members = data?.pages.flatMap((page) => page.data) ?? [];

	return (
		<Sheet>
			<SheetTrigger asChild>
				<Button size="sm" variant="outline">
					<UsersIcon />
					{members.length ? `${members.length}${hasNextPage ? "+" : ""}` : "-"}
				</Button>
			</SheetTrigger>
			<SheetContent className="flex flex-col gap-4 p-4">
				<SheetHeader className="p-0">
					<SheetTitle>Room members</SheetTitle>
					<SheetDescription>
						Everyone enrolled in this course, plus the instructor.
					</SheetDescription>
				</SheetHeader>

				<ul className="flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto">
					{members.map((member) => (
						<li key={member.id} className="flex items-center gap-2">
							<Avatar size="sm">
								{member.image && <AvatarImage src={member.image} alt="" />}
								<AvatarFallback>{initials(member.name)}</AvatarFallback>
							</Avatar>
							<span className="min-w-0 flex-1 truncate text-sm">
								{member.name}
							</span>
							{member.role === "instructor" && (
								<Badge variant="info">Instructor</Badge>
							)}
						</li>
					))}
				</ul>

				{hasNextPage && (
					<Button
						variant="outline"
						disabled={isFetchingNextPage}
						onClick={() => fetchNextPage()}
					>
						{isFetchingNextPage && <Spinner data-icon="inline-start" />}
						Load more members
					</Button>
				)}
			</SheetContent>
		</Sheet>
	);
}
