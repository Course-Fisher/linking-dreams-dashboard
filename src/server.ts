import {
	createStartHandler,
	defaultStreamHandler,
} from "@tanstack/react-start/server";

const startFetch = createStartHandler(defaultStreamHandler);

export default {
	async fetch(request: Request) {
		try {
			return await startFetch(request);
		} catch (error) {
			if (request.signal.aborted) {
				return new Response(null, { status: 499 });
			}
			throw error;
		}
	},
};
