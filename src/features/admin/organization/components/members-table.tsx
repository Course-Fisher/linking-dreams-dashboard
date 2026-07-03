import { useQuery } from "@tanstack/react-query";
import type { ReactNode } from "react";
import { LoadingState } from "#/components/shared/loading-state";
import { DataTable } from "#/components/shared/table/data-table";
import { MembersArt } from "#/features/shared/organization/components/organization-illustrations";
import { getMembersOptions } from "../queries";
import { memberColumns } from "./members-columns";

export function MembersTable({ actions }: { actions?: ReactNode }) {
	const { data: members, isLoading } = useQuery(getMembersOptions());

	if (isLoading) {
		return <LoadingState art={<MembersArt />} text="Loading members…" />;
	}

	return (
		<DataTable
			columns={memberColumns}
			data={members ?? []}
			searchKey="name"
			searchPlaceholder="Search members..."
			actions={actions}
		/>
	);
}
