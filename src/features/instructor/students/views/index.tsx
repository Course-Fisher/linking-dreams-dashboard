import { useInfiniteQuery } from "@tanstack/react-query";
import { EmptyState } from "#/components/shared/empty-state";
import { StudentsEmptyArt } from "#/components/shared/empty-state-art";
import { ErrorState } from "#/components/shared/error-state";
import { Button } from "#/components/ui/button";
import {
	Card,
	CardContent,
	CardDescription,
	CardFooter,
	CardHeader,
	CardTitle,
} from "#/components/ui/card";
import { ItemGroup } from "#/components/ui/item";
import { Spinner } from "#/components/ui/spinner";
import { StudentItem } from "#/features/admin/students/components/item";
import { getInstructorStudentsOptions } from "#/features/instructor/students/queries";

const InstructorStudentsView = () => {
	const {
		data,
		isLoading,
		isError,
		error,
		refetch,
		isFetchingNextPage,
		hasNextPage,
		fetchNextPage,
	} = useInfiniteQuery(getInstructorStudentsOptions());

	const students = data?.pages.flatMap((page) => page.data) ?? [];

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
				) : isError ? (
					<ErrorState
						className="min-h-[200px]"
						error={error as Error}
						reset={() => refetch()}
					/>
				) : students.length === 0 ? (
					<EmptyState
						art={<StudentsEmptyArt />}
						title="No students found"
						description="Students will appear here once they enroll in your courses."
					/>
				) : (
					<ItemGroup>
						{students.map((student) => (
							<StudentItem
								key={student.id}
								student={student}
								basePath="instructor"
							/>
						))}
					</ItemGroup>
				)}
			</CardContent>

			{hasNextPage && (
				<CardFooter>
					<div className="flex w-full justify-center">
						<Button
							variant="outline"
							onClick={() => fetchNextPage()}
							disabled={isFetchingNextPage}
						>
							{isFetchingNextPage ? <Spinner className="mr-2" /> : null}
							Load More
						</Button>
					</div>
				</CardFooter>
			)}
		</Card>
	);
};

export default InstructorStudentsView;
