import { createFileRoute, Link } from "@tanstack/react-router";
import { SquarePenIcon } from "lucide-react";
import { Button } from "#/components/ui/button";
import { CourseDetailsPage } from "#/features/admin/courses/views";

export const Route = createFileRoute("/_protected/admin/courses/$courseId/")({
	component: RouteComponent,
	staticData: {
		breadcrumb: () => ["Preview"],
	},
});

function RouteComponent() {
	const { courseId } = Route.useParams();
	return (
		<div className="flex flex-col gap-4 py-4">
			<div className="flex justify-end">
				<Button variant="outline" asChild>
					<Link to="/admin/courses/$courseId/edit" params={{ courseId }}>
						<SquarePenIcon />
						Edit course
					</Link>
				</Button>
			</div>
			<CourseDetailsPage courseId={courseId} />
		</div>
	);
}
