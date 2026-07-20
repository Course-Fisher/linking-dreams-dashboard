import { createFileRoute } from "@tanstack/react-router";
import { LiveClassesCoursesPicker } from "#/features/instructor/course-modules/views";

export const Route = createFileRoute("/_protected/instructor/live-classes/")({
	component: LiveClassesCoursesPicker,
});
