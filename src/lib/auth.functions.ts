import { createServerFn } from "@tanstack/react-start";
import { getRequestHeaders } from "@tanstack/react-start/server";
import { authClient } from "./auth-client";

export const getSession = createServerFn({ method: "GET" }).handler(
	async () => {
		const headers = getRequestHeaders();

		try {
			const { data: session } = await authClient.getSession({
				fetchOptions: { headers },
			});

			console.log(session)
			return session;
		} catch (error) {
			console.error("getSession: failed to reach auth backend", error);
			return null;
		}
	},
);
