"use client";

import { useQuery } from "@tanstack/react-query";
import { GripVerticalIcon, HeartIcon } from "lucide-react";
import { EmptyState } from "#/components/shared/empty-state";
import { ListCard } from "#/components/shared/list-card";
import { LoadingState } from "#/components/shared/loading-state";
import {
	Item,
	ItemContent,
	ItemDescription,
	ItemMedia,
	ItemTitle,
} from "#/components/ui/item";
import { getCourseWishlistsOptions } from "#/features/admin/courses/queries";
import type { IWishlist } from "#/features/admin/courses/types";
import { WishlistsEmptyArt } from "#/features/shared/courses/components/course-illustrations";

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
		<ListCard
			icon={<HeartIcon className="size-5" />}
			title="Wishlists"
			description="Students who wishlisted this course."
			isLoading={isLoading}
			isEmpty={wishlists.length === 0}
			loading={
				<LoadingState art={<WishlistsEmptyArt />} text="Loading wishlists…" />
			}
			empty={
				<EmptyState art={<WishlistsEmptyArt />} title="No wishlists yet" />
			}
		>
			<div className="grid grid-cols-1 gap-2 md:grid-cols-2">
				{wishlists.map((item) => (
					<CourseWishlistItem key={item.id} item={item} />
				))}
			</div>
		</ListCard>
	);
}
