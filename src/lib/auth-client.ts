import { passkeyClient } from "@better-auth/passkey/client";
import {
	adminClient,
	emailOTPClient,
	inferAdditionalFields,
	lastLoginMethodClient,
	organizationClient,
	usernameClient,
} from "better-auth/client/plugins";
import { createAuthClient } from "better-auth/react";

export const authClient = createAuthClient({
	baseURL: import.meta.env.VITE_BETTER_AUTH_URL,
	fetchOptions: {
		credentials: "include",
		headers: { "x-client-type": "dashboard" },
	},
	plugins: [
		adminClient(),
		organizationClient(),
		passkeyClient(),
		lastLoginMethodClient(),
		emailOTPClient(),
		usernameClient(),
		inferAdditionalFields({
			user: {
				accountType: {
					type: "string",
					required: false,
					input: true,
				},
				phoneNumber: {
					type: "string",
					required: false,
					input: true,
				},
			},
		}),
	],
});
