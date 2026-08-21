import { queryOptions } from "@tanstack/react-query";
import { accountsKeys } from "./constants";
import { fetchAccountSessions } from "./services";
import type { AccountAudience } from "./types";

export const getAccountSessionsOptions = (
	audience: AccountAudience,
	userId: string,
) =>
	queryOptions({
		queryKey: accountsKeys.sessions(audience, userId),
		queryFn: () => fetchAccountSessions(audience, userId),
	});
