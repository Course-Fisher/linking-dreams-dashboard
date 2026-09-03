import { useInfiniteQuery } from "@tanstack/react-query";
import { UsersIcon } from "lucide-react";
import { useState } from "react";
import { ViewDialog } from "#/components/shared/dialog/view-dialog";
import { Avatar, AvatarFallback, AvatarImage } from "#/components/ui/avatar";
import { Badge } from "#/components/ui/badge";
import { Button } from "#/components/ui/button";
import {
	Item,
	ItemActions,
	ItemContent,
	ItemDescription,
	ItemGroup,
	ItemMedia,
	ItemTitle,
} from "#/components/ui/item";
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

export function ChatMembersDialog({ courseId }: { courseId: string }) {
	const [isOpen, setIsOpen] = useState(false);
	const { data, fetchNextPage, hasNextPage, isFetchingNextPage } =
		useInfiniteQuery(getChatMembersOptions(courseId));

	const members = data?.pages.flatMap((page) => page.data) ?? [];

	return (
		<ViewDialog
			title="Room members"
			description="Everyone enrolled in this course, plus the instructor."
			open={isOpen}
			onOpenChange={setIsOpen}
			trigger={
				<Button size="sm" variant="outline">
					<UsersIcon />
					{members.length ? `${members.length}${hasNextPage ? "+" : ""}` : "-"}
				</Button>
			}
			footer={
				hasNextPage ? (
					<Button
						variant="outline"
						disabled={isFetchingNextPage}
						onClick={() => fetchNextPage()}
					>
						{isFetchingNextPage && <Spinner data-icon="inline-start" />}
						Load more members
					</Button>
				) : undefined
			}
		>
			<ItemGroup className="gap-1">
				{members.map((member) => (
					<Item key={member.id} size="sm">
						<ItemMedia>
							<Avatar size="sm">
								{member.image && <AvatarImage src={member.image} alt="" />}
								<AvatarFallback>{initials(member.name)}</AvatarFallback>
							</Avatar>
						</ItemMedia>
						<ItemContent>
							<ItemTitle>{member.name}</ItemTitle>
							<ItemDescription>
								{member.role === "instructor"
									? "Teaches this course"
									: "Student"}
							</ItemDescription>
						</ItemContent>
						{member.role === "instructor" && (
							<ItemActions>
								<Badge variant="info">Instructor</Badge>
							</ItemActions>
						)}
					</Item>
				))}
			</ItemGroup>
		</ViewDialog>
	);
}
