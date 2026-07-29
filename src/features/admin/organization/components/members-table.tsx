import { useQuery } from "@tanstack/react-query";
import type { ReactNode } from "react";
import { DataTable } from "#/components/shared/table/data-table";
import { getMembersOptions } from "../queries";
import { memberColumns } from "./members-columns";

export function MembersTable({ actions }: { actions?: ReactNode }) {
	const { data: members } = useQuery(getMembersOptions());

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
