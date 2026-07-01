import { axiosInstance } from "#/lib/api-client";
import type {
	IAddMemberPayload,
	ICreateRolePayload,
	IInvitation,
	IInviteMemberPayload,
	IMember,
	IOrganization,
	IOrganizationRole,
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

export const addMember = async (payload: IAddMemberPayload) => {
	const { data } = await axiosInstance.post<IMember>(
		"/organization/members",
		payload,
	);
	return data;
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

export const removeMember = async (memberId: string) => {
	await axiosInstance.delete(`/organization/members/${memberId}`);
};

export const fetchRoles = async () => {
	// Better Auth's listOrgRoles returns a bare array, not `{ roles: [...] }`.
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

// Primary path for adding a team member — sends an email invite via Better
// Auth's invitation flow. Unlike `addMember`, the invitee doesn't need an
// existing account yet.
export const inviteMember = async (payload: IInviteMemberPayload) => {
	const { data } = await axiosInstance.post(
		"/organization/invitations",
		payload,
	);
	return data;
};

export const fetchInvitations = async () => {
	// Better Auth's listInvitations returns a bare array.
	const { data } = await axiosInstance.get<IInvitation[]>(
		"/organization/invitations",
	);
	return data;
};

export const cancelInvitation = async (invitationId: string) => {
	await axiosInstance.delete(`/organization/invitations/${invitationId}`);
};
