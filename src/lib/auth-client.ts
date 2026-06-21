import {
	adminClient,
	inferAdditionalFields,
	organizationClient,
} from "better-auth/client/plugins";
import { createAuthClient } from "better-auth/react";

export const authClient = createAuthClient({
	baseURL: import.meta.env.VITE_BETTER_AUTH_URL,
	fetchOptions: {
		credentials: "include",
	},
	plugins: [
		adminClient(),
		organizationClient(),
		inferAdditionalFields({
			user: {
				accountType: {
					type: "string",
					required: false,
					input: true,
				},
			},
		}),
	],
});
