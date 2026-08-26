import { createFileRoute } from "@tanstack/react-router";
import { queryOptions } from "@tanstack/react-query";
import { Button } from "#/components/ui/button";
import { ListCard } from "#/components/shared/list-card";
import type { ICourse } from "#/features/shared/courses/types";
import { CourseDetailView } from "#/features/shared/courses/views/course-detail-view";

export const Route = createFileRoute("/preview-tmp")({ component: Preview });

const COURSE: ICourse = {
	id: "34",
	title: "Advanced Flutter Development",
	slug: "advanced-flutter",
	subtitle:
		"Build production Flutter apps, state management, testing, CI and release.",
	description:
		"A hands-on course covering the full path from a blank Flutter project to a released app on both stores.\nEvery module ships a working artefact you keep.",
	whatYouWillLearn:
		"Architect an app with Riverpod and clean layering\nWrite widget and integration tests that actually catch bugs\nSet up CI that builds and signs both platforms\nShip to the Play Store and App Store end to end",
	requirements:
		"Comfortable with Dart basics\nA machine that can run Android Studio or Xcode",
	thumbnail: "",
	price: 4999,
	discountedPrice: 2499,
	level: "intermediate",
	type: "online",
	isPublished: true,
	status: "reviewed",
	splitPercentage: "70",
	isFree: false,
	isFeatured: true,
	teacherId: "t1",
	teacher: { id: "t1", name: "Sita Sharma", email: "sita@example.com" },
	categoryId: 2,
	category: { id: 2, slug: "programming", title: "Programming" },
	language: "Nepali",
	hasCertificate: true,
	startTime: "2026-09-01T00:00:00.000Z",
	endTime: "2026-12-15T00:00:00.000Z",
	startHour: "10:00:00",
	endHour: "12:00:00",
	createdAt: "2026-06-02T00:00:00.000Z",
	updatedAt: "2026-08-20T00:00:00.000Z",
	sectionsCount: 12,
};

function Preview() {
	return (
		<div className="mx-auto flex max-w-[1240px] flex-col px-4 py-4">
			<CourseDetailView
				courseId="34"
				courseOptions={queryOptions({
					queryKey: ["preview-course"],
					queryFn: async () => COURSE,
					initialData: COURSE,
				})}
				editTo="/admin/courses/$courseId/edit"
				previewAction={
					<Button variant="outline" size="sm">
						Preview
					</Button>
				}
				curriculum={<ListCard title="Curriculum" fill={false}>{null}</ListCard>}
				modules={<ListCard title="Live Classes" fill={false}>{null}</ListCard>}
			/>
		</div>
	);
}
