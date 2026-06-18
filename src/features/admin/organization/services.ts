// dashboard/src/features/admin/organization/services.ts
import { axiosInstance } from "@/lib/api-client";
import type {
	IAddMemberPayload,
	ICreateRolePayload,
	IMember,
	IOrganizationRole,
	IUpdateRolePayload,
} from "./types";

export const fetchMembers = async () => {
	const { data } = await axiosInstance.get<{ members: IMember[] }>(
		"/admin/organization/members",
	);
	return data.members;
};

export const addMember = async (payload: IAddMemberPayload) => {
	const { data } = await axiosInstance.post<IMember>(
		"/admin/organization/members",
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
		`/admin/organization/members/${memberId}`,
		{ role },
	);
	return data;
};

export const removeMember = async (memberId: string) => {
	await axiosInstance.delete(`/admin/organization/members/${memberId}`);
};

export const fetchRoles = async () => {
	const { data } = await axiosInstance.get<{ roles: IOrganizationRole[] }>(
		"/admin/organization/roles",
	);
	return data.roles;
};

export const createRole = async (payload: ICreateRolePayload) => {
	const { data } = await axiosInstance.post<IOrganizationRole>(
		"/admin/organization/roles",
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
		`/admin/organization/roles/${roleId}`,
		payload,
	);
	return data;
};

export const deleteRole = async (roleId: string) => {
	await axiosInstance.delete(`/admin/organization/roles/${roleId}`);
};
