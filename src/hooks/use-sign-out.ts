import { useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { authClient } from "#/lib/auth-client";

export function useSignOut(loginPath: "/login" | "/admin/login" = "/login") {
	const navigate = useNavigate();
	const queryClient = useQueryClient();

	const signOut = async () => {
		await authClient.signOut({
			fetchOptions: {
				onSuccess: async () => {
					await navigate({ to: loginPath, replace: true, search: {} });
					queryClient.clear();
				},
			},
		});
	};

	return signOut;
}
