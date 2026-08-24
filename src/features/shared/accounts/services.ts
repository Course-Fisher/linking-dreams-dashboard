import { axiosInstance } from "#/lib/api-client";
import type {
	AccountAudience,
	IAccountSession,
	ISetAccountBannedPayload,
	ISetPasswordPayload,
} from "./types";

const basePath = (audience: AccountAudience, userId: string) =>
	audience === "member"
		? `/admin/organization/accounts/${userId}`
		: `/admin/${audience === "student" ? "students" : "instructors"}/${userId}/account`;

export const fetchAccountSessions = async (
	audience: AccountAudience,
	userId: string,
) => {
	const { data } = await axiosInstance.get<{ sessions: IAccountSession[] }>(
		`${basePath(audience, userId)}/sessions`,
	);
	return data.sessions;
};

export const setAccountPassword = async (
	audience: AccountAudience,
	{ userId, newPassword }: ISetPasswordPayload,
) => {
	const { data } = await axiosInstance.post<{ success: boolean }>(
		`${basePath(audience, userId)}/password`,
		{ newPassword },
	);
	return data;
};

export const setAccountBanned = async (
	audience: AccountAudience,
	{ userId, ...payload }: ISetAccountBannedPayload,
) => {
	const { data } = await axiosInstance.patch<{ success: boolean }>(
		`${basePath(audience, userId)}/ban`,
		payload,
	);
	return data;
};

export const revokeAccountSessions = async (
	audience: AccountAudience,
	userId: string,
) => {
	const { data } = await axiosInstance.post<{ success: boolean }>(
		`${basePath(audience, userId)}/revoke-sessions`,
		{},
	);
	return data;
};

export const deleteAccount = async (
	audience: AccountAudience,
	userId: string,
) => {
	await axiosInstance.delete(basePath(audience, userId));
};
