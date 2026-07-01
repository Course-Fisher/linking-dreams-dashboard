import { QueryClient } from "@tanstack/react-query";
import { isAxiosError } from "axios";

// Retry once, and only for errors that might actually succeed on a second
// attempt (network hiccups, 5xx). Client errors (400/401/403/404/422/...)
// will fail the same way every time, so retrying them just burns API calls.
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
			},
		},
	});

	return {
		queryClient,
	};
}
export default function TanstackQueryProvider() {}
