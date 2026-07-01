import { QueryClient } from "@tanstack/react-query";
import { isAxiosError } from "axios";

function shouldRetry(failureCount: number, error: unknown) {
	if (failureCount >= 1) return false;
	if (isAxiosError(error) && error.response) {
		return error.response.status >= 500;
	}
	return true;
}

export function getContext() {
	const queryClient = new QueryClient({
		defaultOptions: {
			queries: {
				retry: shouldRetry,
				staleTime: 60 * 1000,
				gcTime: 10 * 60 * 1000,
			},
		},
	});

	return {
		queryClient,
	};
}
export default function TanstackQueryProvider() {}
