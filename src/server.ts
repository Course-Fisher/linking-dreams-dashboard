import {
	createStartHandler,
	defaultStreamHandler,
} from "@tanstack/react-start/server";

const startFetch = createStartHandler(defaultStreamHandler);

const SECURITY_HEADERS: Record<string, string> = {
	"Content-Security-Policy": "frame-ancestors 'none'",
	"X-Frame-Options": "DENY",
	"X-Content-Type-Options": "nosniff",
	"Referrer-Policy": "strict-origin-when-cross-origin",
	"Strict-Transport-Security": "max-age=31536000; includeSubDomains",
	"Permissions-Policy":
		"camera=(), microphone=(), geolocation=(), payment=(), usb=()",
};

function withSecurityHeaders(response: Response): Response {
	const secured = new Response(response.body, response);
	for (const [name, value] of Object.entries(SECURITY_HEADERS)) {
		if (!secured.headers.has(name)) secured.headers.set(name, value);
	}
	return secured;
}

export default {
	async fetch(request: Request) {
		try {
			return withSecurityHeaders(await startFetch(request));
		} catch (error) {
			if (request.signal.aborted) {
				return new Response(null, { status: 499 });
			}
			throw error;
		}
	},
};
