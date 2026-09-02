import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { courseModulesKeys } from "#/features/shared/course-modules/constants";
import { updateCourseModule } from "#/features/shared/course-modules/services";
import { moduleLifecycleAction } from "#/features/shared/course-modules/utils";
import { instructorDashboardKeys } from "./constants";
import type { IInstructorClass } from "./types";

export function useClassLifecycle(item: IInstructorClass) {
	const queryClient = useQueryClient();

	const action = moduleLifecycleAction({
		status: item.status,
		isPublished: item.isPublished,
		type: "regular",
	});

	const mutation = useMutation({
		mutationFn: (next: "live" | "completed") =>
			updateCourseModule("instructor", item.courseId, item.id, {
				status: next,
			}),
		onSuccess: (_data, next) => {
			toast.success(next === "live" ? "Class started" : "Class ended");
			queryClient.invalidateQueries({
				queryKey: instructorDashboardKeys.all,
			});
			queryClient.invalidateQueries({
				queryKey: courseModulesKeys.lists("instructor", item.courseId),
			});
			queryClient.invalidateQueries({
				queryKey: courseModulesKeys.detail("instructor", item.id),
			});
		},
	});

	return {
		action,
		isPending: mutation.isPending,
		run: () => action && mutation.mutate(action.next),
	};
}
