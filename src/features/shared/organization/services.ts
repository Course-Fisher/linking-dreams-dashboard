import { axiosInstance } from "#/lib/api-client";
import type { IPaginatedResponse } from "#/types";
import type {
	ICreateMemberPayload,
	ICreateRolePayload,
	IInvitation,
	IMember,
	IOrganization,
	IOrganizationRole,
	IScopeCategoryOption,
	IScopeCourseOption,
	IScopeInstructorOption,
	IUpdateMemberProfilePayload,
	IUpdateRolePayload,
} from "./types";

export const fetchCurrentOrganization = async () => {
	const { data } = await axiosInstance.get<IOrganization>("/organization/me");
	return data;
};

export const fetchMembers = async () => {
	const { data } = await axiosInstance.get<{ members: IMember[] }>(
		"/organization/members",
	);
	return data.members;
};

export const updateMemberRole = async ({
	memberId,
	role,
}: {
	memberId: string;
	role: string;
}) => {
	const { data } = await axiosInstance.patch<IMember>(
		`/organization/members/${memberId}`,
		{ role },
	);
	return data;
};

export const updateMemberProfile = async ({
	memberId,
	payload,
}: {
	memberId: string;
	payload: IUpdateMemberProfilePayload;
}) => {
	const { data } = await axiosInstance.patch<{ success: boolean }>(
		`/organization/members/${memberId}/profile`,
		payload,
	);
	return data;
};

export const setMemberSuspended = async ({
	memberId,
	suspended,
}: {
	memberId: string;
	suspended: boolean;
}) => {
	const { data } = await axiosInstance.patch<{ success: boolean }>(
		`/organization/members/${memberId}/suspend`,
		{ suspended },
	);
	return data;
};

export const removeMember = async (memberId: string) => {
	await axiosInstance.delete(`/organization/members/${memberId}`);
};

export const fetchRoles = async () => {
	const { data } = await axiosInstance.get<IOrganizationRole[]>(
		"/organization/roles",
	);
	return data;
};

export const createRole = async (payload: ICreateRolePayload) => {
	const { data } = await axiosInstance.post<IOrganizationRole>(
		"/organization/roles",
		payload,
	);
	return data;
};

export const updateRole = async ({
	roleId,
	payload,
}: {
	roleId: string;
	payload: IUpdateRolePayload;
}) => {
	const { data } = await axiosInstance.patch<IOrganizationRole>(
		`/organization/roles/${roleId}`,
		payload,
	);
	return data;
};

export const deleteRole = async (roleId: string) => {
	await axiosInstance.delete(`/organization/roles/${roleId}`);
};

export const createMember = async (payload: ICreateMemberPayload) => {
	const { data } = await axiosInstance.post<IMember>(
		"/organization/members",
		payload,
	);
	return data;
};

export const fetchInvitations = async () => {
	const { data } = await axiosInstance.get<IInvitation[]>(
		"/organization/invitations",
	);
	return data;
};

export const cancelInvitation = async (invitationId: string) => {
	await axiosInstance.delete(`/organization/invitations/${invitationId}`);
};

export const fetchScopeCategoryOptions = async (params: {
	search?: string;
	limit?: number;
}) => {
	const { data } = await axiosInstance.get<
		IPaginatedResponse<IScopeCategoryOption>
	>("/organization/scope-options/categories", { params });
	return data;
};

export const fetchScopeInstructorOptions = async (params: {
	search?: string;
	categoryIds?: number[];
	limit?: number;
}) => {
	const { data } = await axiosInstance.get<
		IPaginatedResponse<IScopeInstructorOption>
	>("/organization/scope-options/instructors", {
		params: serialiseScopeParams(params),
	});
	return data;
};

export const fetchScopeCourseOptions = async (params: {
	search?: string;
	categoryIds?: number[];
	instructorIds?: string[];
	limit?: number;
}) => {
	const { data } = await axiosInstance.get<
		IPaginatedResponse<IScopeCourseOption>
	>("/organization/scope-options/courses", {
		params: serialiseScopeParams(params),
	});
	return data;
};

function serialiseScopeParams<T extends Record<string, unknown>>(params: T) {
	return Object.fromEntries(
		Object.entries(params).flatMap(([key, value]) => {
			if (Array.isArray(value)) {
				return value.length > 0 ? [[key, value.join(",")]] : [];
			}
			return value === undefined || value === "" ? [] : [[key, value]];
		}),
	);
}
