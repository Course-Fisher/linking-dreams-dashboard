import { useInfiniteQuery } from "@tanstack/react-query";
import { format } from "date-fns";
import { HeartIcon } from "lucide-react";

import { Button } from "#/components/ui/button";
import {
	Card,
	CardContent,
	CardDescription,
	CardFooter,
	CardHeader,
	CardTitle,
} from "#/components/ui/card";
import { Empty, EmptyDescription, EmptyTitle } from "#/components/ui/empty";
import {
	Item,
	ItemContent,
	ItemGroup,
	ItemMedia,
	ItemTitle,
} from "#/components/ui/item";
import { Spinner } from "#/components/ui/spinner";
import { getInstructorWishlistsOptions } from "#/features/instructor/students/queries";

const InstructorWishlistsView = () => {
	const { data, isLoading, isFetchingNextPage, hasNextPage, fetchNextPage } =
		useInfiniteQuery(getInstructorWishlistsOptions());

	const wishlists = data?.pages.flatMap((page) => page.data) ?? [];

	return (
		<Card>
			<CardHeader>
				<CardTitle>Course Wishlists</CardTitle>
				<CardDescription>
					See which students have added your courses to their wishlist.
				</CardDescription>
			</CardHeader>
			<CardContent>
				{isLoading ? (
					<div className="flex min-h-[200px] items-center justify-center">
						<Spinner className="size-8" />
					</div>
				) : wishlists.length === 0 ? (
					<Empty>
						<EmptyTitle>No wishlists yet</EmptyTitle>
						<EmptyDescription>
							Students will appear here when they add your courses to their
							wishlist.
						</EmptyDescription>
					</Empty>
				) : (
					<ItemGroup>
						{wishlists.map((wishlist) => (
							<Item key={wishlist.id}>
								<ItemMedia variant="icon">
									<HeartIcon />
								</ItemMedia>
								<ItemContent>
									<ItemTitle>{wishlist.student?.name ?? "Unknown"}</ItemTitle>
									<div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
										<span>{wishlist.student?.email}</span>
										<span className="text-foreground/40">|</span>
										<span className="font-medium text-foreground/70">
											{wishlist.course?.title}
										</span>
										<span className="text-foreground/40">|</span>
										<span>{format(new Date(wishlist.createdAt), "PPP")}</span>
									</div>
								</ItemContent>
							</Item>
						))}
					</ItemGroup>
				)}
			</CardContent>

			{hasNextPage && (
				<CardFooter>
					<div className="flex w-full justify-center">
						<Button
							variant="outline"
							onClick={() => fetchNextPage()}
							disabled={isFetchingNextPage}
						>
							{isFetchingNextPage ? <Spinner className="mr-2" /> : null}
							Load More
						</Button>
					</div>
				</CardFooter>
			)}
		</Card>
	);
};

export default InstructorWishlistsView;
