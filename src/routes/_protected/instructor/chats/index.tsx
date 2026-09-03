import { createFileRoute, stripSearchParams } from "@tanstack/react-router";
import * as z from "zod";
import { ChatsView } from "#/features/shared/course-chat/views/chats";
import { searchDefaults } from "#/lib/search-defaults";

const searchSchema = z.object({
	courseId: z.string().catch("").default(""),
});

export const Route = createFileRoute("/_protected/instructor/chats/")({
	component: RouteComponent,
	validateSearch: searchSchema,
	search: {
		middlewares: [stripSearchParams(searchDefaults(searchSchema))],
	},
	staticData: {
		breadcrumb: "Chats",
	},
});

function RouteComponent() {
	const { courseId } = Route.useSearch();
	const navigate = Route.useNavigate();

	return (
		<ChatsView
			persona="instructor"
			courseId={courseId}
			onSelect={(next, options) =>
				navigate({
					search: (prev) => ({ ...prev, courseId: next }),
					replace: options?.replace,
				})
			}
		/>
	);
}
