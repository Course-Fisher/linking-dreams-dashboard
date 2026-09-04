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
import { cn } from "#/lib/utils";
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
			<ItemGroup className="gap-2">
				{members.map((member) => {
					const isInstructor = member.role === "instructor";
					return (
						<Item
							key={member.id}
							size="sm"
							variant="outline"
							className={cn(
								isInstructor
									? "border-info-soft-foreground/40 bg-linear-to-r from-info-soft to-transparent"
									: "bg-card",
							)}
						>
							<ItemMedia>
								<Avatar
									size="sm"
									className={cn(
										isInstructor &&
											"ring-1 ring-info-soft-foreground/40 ring-offset-1 ring-offset-background",
									)}
								>
									{member.image && <AvatarImage src={member.image} alt="" />}
									<AvatarFallback
										className={cn(
											isInstructor && "bg-info-soft text-info-soft-foreground",
										)}
									>
										{initials(member.name)}
									</AvatarFallback>
								</Avatar>
							</ItemMedia>
							<ItemContent>
								<ItemTitle>{member.name}</ItemTitle>
								<ItemDescription>
									{isInstructor ? "Teaches this course" : "Student"}
								</ItemDescription>
							</ItemContent>
							<ItemActions>
								<Badge variant={isInstructor ? "info" : "outline"}>
									{isInstructor ? "Instructor" : "Student"}
								</Badge>
							</ItemActions>
						</Item>
					);
				})}
			</ItemGroup>
		</ViewDialog>
	);
}
