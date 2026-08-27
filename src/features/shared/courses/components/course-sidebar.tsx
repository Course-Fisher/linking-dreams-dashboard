import {
	BarChart3Icon,
	BookOpenIcon,
	CalendarClockIcon,
	CalendarIcon,
	CircleCheckIcon,
	ClockIcon,
	FolderIcon,
	TagIcon,
} from "lucide-react";
import { Card, CardContent } from "#/components/ui/card";
import {
	Item,
	ItemContent,
	ItemDescription,
	ItemMedia,
	ItemTitle,
} from "#/components/ui/item";
import { Separator } from "#/components/ui/separator";
import {
	COURSE_TYPE_LABEL,
	formatCourseDuration,
} from "#/features/shared/courses/constants";
import type { ICourse } from "#/features/shared/courses/types";
import { formatDate } from "#/lib/date";
import { formatMoney, formatNumber } from "#/lib/format";

interface CourseSidebarProps {
	course: ICourse;
	lecturesCount: number;
}

function MetaTile({
	icon,
	label,
	value,
}: {
	icon: React.ReactNode;
	label: string;
	value: string;
}) {
	return (
		<Item variant="outline" className="flex-1">
			<ItemMedia variant="icon">{icon}</ItemMedia>
			<ItemContent>
				<ItemDescription>{label}</ItemDescription>
				<ItemTitle className="text-sm">{value}</ItemTitle>
			</ItemContent>
		</Item>
	);
}

export function CourseSidebar({ course, lecturesCount }: CourseSidebarProps) {
	const listPrice = Number(course.price ?? 0);
	const discounted = Number(course.discountedPrice ?? 0);
	const hasDiscount =
		!course.isFree && discounted > 0 && discounted < listPrice;
	const effectivePrice = hasDiscount ? discounted : listPrice;
	const duration = formatCourseDuration(
		course.durationValue,
		course.durationUnit,
	);
	const classHours =
		course.startHour && course.endHour
			? `${course.startHour.slice(0, 5)} - ${course.endHour.slice(0, 5)}`
			: null;

	return (
		<Card className="py-4 lg:sticky lg:top-4">
			<CardContent className="flex flex-col gap-4">
				<div className="flex items-baseline gap-2">
					{course.isFree ? (
						<span className="text-3xl font-bold">Free</span>
					) : (
						<>
							<span className="text-3xl font-bold">
								{formatNumber(effectivePrice)}
							</span>
							<span className="text-sm text-muted-foreground">NPR</span>
							{hasDiscount && (
								<span className="text-sm text-muted-foreground line-through">
									{formatMoney(course.price)}
								</span>
							)}
						</>
					)}
				</div>

				<div className="flex gap-2">
					<MetaTile
						icon={<BookOpenIcon className="size-4" />}
						label="Lessons"
						value={String(lecturesCount)}
					/>
					{course.level && (
						<MetaTile
							icon={<BarChart3Icon className="size-4" />}
							label="Difficulty"
							value={course.level}
						/>
					)}
				</div>

				<Separator />

				<ul className="flex flex-col gap-2.5 text-sm">
					{course.category?.title && (
						<li className="flex items-center gap-2">
							<TagIcon className="size-4 shrink-0 text-muted-foreground" />
							<span className="text-muted-foreground">Category:</span>
							<span className="font-medium">{course.category.title}</span>
						</li>
					)}
					{course.type && (
						<li className="flex items-center gap-2">
							<CircleCheckIcon className="size-4 shrink-0 text-muted-foreground" />
							<span className="text-muted-foreground">Format:</span>
							<span className="font-medium">
								{COURSE_TYPE_LABEL[course.type] ?? course.type}
							</span>
						</li>
					)}
					{duration && (
						<li className="flex items-center gap-2">
							<ClockIcon className="size-4 shrink-0 text-muted-foreground" />
							<span className="text-muted-foreground">Duration:</span>
							<span className="font-medium">{duration}</span>
						</li>
					)}
					{classHours && (
						<li className="flex items-center gap-2">
							<CalendarClockIcon className="size-4 shrink-0 text-muted-foreground" />
							<span className="text-muted-foreground">Class hours:</span>
							<span className="font-medium">{classHours}</span>
						</li>
					)}
					{course.resources && course.resources.length > 0 && (
						<li className="flex items-center gap-2">
							<FolderIcon className="size-4 shrink-0 text-muted-foreground" />
							<span className="text-muted-foreground">Resources:</span>
							<span className="font-medium">
								{course.resources.length} files
							</span>
						</li>
					)}
					<li className="flex items-center gap-2">
						<CalendarIcon className="size-4 shrink-0 text-muted-foreground" />
						<span className="text-muted-foreground">Last updated:</span>
						<span className="font-medium">
							{formatDate(course.updatedAt ?? course.createdAt)}
						</span>
					</li>
				</ul>
			</CardContent>
		</Card>
	);
}
