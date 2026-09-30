import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { showcaseKeys } from "./constants";
import { deleteShowcaseRail, setShowcaseRail } from "./services";

export function useSetShowcaseRail() {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: setShowcaseRail,
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: showcaseKeys.rails() });
			toast.success("Showcase saved");
		},
	});
}

export function useDeleteShowcaseRail() {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: deleteShowcaseRail,
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: showcaseKeys.rails() });
			toast.success("Showcase cleared");
		},
	});
}
