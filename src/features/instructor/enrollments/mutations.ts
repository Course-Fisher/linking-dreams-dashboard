import { updateEnrollment } from "./services";

export const useUpdateEnrollment = (onSuccess?: () => void) => ({
	mutationFn: updateEnrollment,
	onSuccess,
});
