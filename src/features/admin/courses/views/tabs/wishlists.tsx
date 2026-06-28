"use client";

import { useQuery } from "@tanstack/react-query";
import { GripVerticalIcon } from "lucide-react";
import { LoadingState } from "#/components/shared/loading-state";
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "#/components/ui/card";
import {
	Item,
	ItemContent,
	ItemDescription,
	ItemMedia,
	ItemTitle,
} from "#/components/ui/item";
import { ScrollArea } from "#/components/ui/scroll-area";
import { getCourseWishlistsOptions } from "#/features/admin/wishlists/queries";
import type { IWishlist } from "#/features/admin/wishlists/types";

function CourseWishlistItem({ item }: { item: IWishlist }) {
	return (
		<Item variant="muted">
			<ItemMedia variant="icon">
				<GripVerticalIcon />
			</ItemMedia>
			<ItemContent>
				<ItemTitle>{item.student?.name}</ItemTitle>
				<ItemDescription>{item.student?.email}</ItemDescription>
			</ItemContent>
		</Item>
	);
}

export function CourseWishlistsTab({ courseId }: { courseId: string }) {
	const { data, isLoading } = useQuery(getCourseWishlistsOptions(courseId));

	return (
		<Card className="min-h-0 flex-1">
			<CardHeader>
				<CardTitle>Course Wishlists</CardTitle>
				<CardDescription>Manage wishlists</CardDescription>
			</CardHeader>
			<CardContent className="min-h-0 flex-1 flex flex-col overflow-hidden p-0">
				<ScrollArea className="min-h-0 flex-1 px-4">
					{isLoading ? (
						<LoadingState />
					) : (
						<div className="grid grid-cols-1 md:grid-cols-2 gap-2">
							{data?.data.map((item) => (
								<CourseWishlistItem key={item.id} item={item} />
							))}
						</div>
					)}
				</ScrollArea>
			</CardContent>
		</Card>
	);
}
