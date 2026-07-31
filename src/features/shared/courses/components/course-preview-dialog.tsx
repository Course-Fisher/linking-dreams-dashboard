import type { QueryKey, UseQueryOptions } from "@tanstack/react-query";
import {
	Dialog,
	DialogContent,
	DialogHeader,
	DialogTitle,
} from "#/components/ui/dialog";
import { ScrollArea } from "#/components/ui/scroll-area";
import type {
	ICourse,
	IReview,
	ISection,
} from "#/features/shared/courses/types";
import type { IPaginatedResponse } from "#/types";
import { CourseDetailsView } from "../views/details";
import type { LessonsOptionsGetter } from "./course-curriculum";

type ListRoute = "/instructor/courses" | "/admin/courses";

interface CoursePreviewDialogProps<
	CourseKey extends QueryKey,
	SectionsKey extends QueryKey,
	ReviewsKey extends QueryKey,
> {
	isOpen: boolean;
	onOpenChange: (open: boolean) => void;
	courseOptions: UseQueryOptions<ICourse, Error, ICourse, CourseKey>;
	sectionsOptions: UseQueryOptions<
		IPaginatedResponse<ISection>,
		Error,
		IPaginatedResponse<ISection>,
		SectionsKey
	>;
	reviewsOptions: UseQueryOptions<
		IPaginatedResponse<IReview>,
		Error,
		IPaginatedResponse<IReview>,
		ReviewsKey
	>;
	lessonsOptions: LessonsOptionsGetter;
	listRoute: ListRoute;
}

export function CoursePreviewDialog<
	CourseKey extends QueryKey,
	SectionsKey extends QueryKey,
	ReviewsKey extends QueryKey,
>({
	isOpen,
	onOpenChange,
	courseOptions,
	sectionsOptions,
	reviewsOptions,
	lessonsOptions,
	listRoute,
}: CoursePreviewDialogProps<CourseKey, SectionsKey, ReviewsKey>) {
	return (
		<Dialog open={isOpen} onOpenChange={onOpenChange}>
			<DialogContent className="overflow-hidden sm:max-w-3xl lg:max-w-5xl">
				<DialogHeader>
					<DialogTitle>Course preview</DialogTitle>
				</DialogHeader>
				<ScrollArea className="h-[80vh] -mx-6 px-6">
					<CourseDetailsView
						courseOptions={courseOptions}
						sectionsOptions={sectionsOptions}
						reviewsOptions={reviewsOptions}
						lessonsOptions={lessonsOptions}
						listRoute={listRoute}
					/>
				</ScrollArea>
			</DialogContent>
		</Dialog>
	);
}
