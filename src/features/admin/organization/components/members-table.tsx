import { useQuery } from "@tanstack/react-query";
import { DataTable } from "#/components/shared/table/data-table";
import { getMembersOptions } from "../queries";
import { memberColumns } from "./members-columns";

export function MembersTable() {
	const { data: members, isLoading } = useQuery(getMembersOptions());

	if (isLoading) return null;

	return (
		<DataTable
			columns={memberColumns}
			data={members ?? []}
			searchKey="name"
			searchPlaceholder="Search members..."
		/>
	);
}
