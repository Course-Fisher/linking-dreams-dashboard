import { useQuery } from "@tanstack/react-query";
import { DataTable } from "#/components/common/table/data-table";
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "#/components/ui/card";
import { Spinner } from "#/components/ui/spinner";
import { getInstructorStudentsOptions } from "../api";
import { studentColumns } from "../components/columns/student";

const InstructorStudentsView = () => {
	const { data: students, isLoading } = useQuery(
		getInstructorStudentsOptions(),
	);

	return (
		<Card>
			<CardHeader>
				<CardTitle>My Students</CardTitle>
				<CardDescription>
					View and manage students enrolled in your courses.
				</CardDescription>
			</CardHeader>
			<CardContent>
				{isLoading ? (
					<div className="flex min-h-[200px] items-center justify-center">
						<Spinner className="size-8" />
					</div>
				) : (
					<DataTable
						columns={studentColumns}
						data={students || []}
						searchKey="name"
						searchPlaceholder="Search by name..."
					/>
				)}
			</CardContent>
		</Card>
	);
};

export default InstructorStudentsView;
