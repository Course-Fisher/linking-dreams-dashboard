import { useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { authClient } from "#/lib/auth-client";

export function useSignOut(loginPath: "/login" | "/admin/login" = "/login") {
	const navigate = useNavigate();
	const queryClient = useQueryClient();

	const signOut = async () => {
		await authClient.signOut({
			fetchOptions: {
				onSuccess: () => {
					queryClient.clear();
					navigate({ to: loginPath, replace: true, search: {} });
				},
			},
		});
	};

	return signOut;
}
