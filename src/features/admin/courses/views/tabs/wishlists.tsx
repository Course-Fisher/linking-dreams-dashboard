"use client";

import { useQuery } from "@tanstack/react-query";
import { GripVerticalIcon, HeartIcon } from "lucide-react";
import { AsyncListContent } from "#/components/shared/async-list-content";
import { WishlistsEmptyArt } from "#/features/shared/courses/components/course-illustrations";
import { TabCard } from "#/components/shared/tab-card";
import { CardContent } from "#/components/ui/card";
import {
	Item,
	ItemContent,
	ItemDescription,
	ItemMedia,
	ItemTitle,
} from "#/components/ui/item";
import { getCourseWishlistsOptions } from "#/features/admin/courses/queries";
import type { IWishlist } from "#/features/admin/courses/types";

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

	const wishlists = data?.data ?? [];

	return (
		<TabCard
			icon={<HeartIcon className="size-5" />}
			title="Wishlists"
			description="Students who wishlisted this course."
		>
			<CardContent className="flex min-h-0 flex-1 flex-col overflow-y-auto pt-5">
				<AsyncListContent
					isLoading={isLoading}
					isEmpty={wishlists.length === 0}
					emptyArt={<WishlistsEmptyArt />}
					emptyTitle="No wishlists yet"
					emptyDescription="Students who wishlist this course will show up here."
				>
					<div className="grid grid-cols-1 gap-2 md:grid-cols-2">
						{wishlists.map((item) => (
							<CourseWishlistItem key={item.id} item={item} />
						))}
					</div>
				</AsyncListContent>
			</CardContent>
		</TabCard>
	);
}
