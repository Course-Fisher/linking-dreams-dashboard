import { createFileRoute } from "@tanstack/react-router";
import { LiveClassesCoursesPicker } from "#/features/admin/course-modules/views";

export const Route = createFileRoute("/_protected/admin/live-classes/")({
	component: LiveClassesCoursesPicker,
});
