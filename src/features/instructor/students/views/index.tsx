import { useInfiniteQuery } from "@tanstack/react-query";
import { EmptyState } from "#/components/shared/empty-state";
import {
	featureGlyphs,
	StudentsEmptyArt,
} from "#/components/shared/empty-state-art";
import { ErrorState } from "#/components/shared/error-state";
import { LoadingState } from "#/components/shared/loading-state";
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
					<LoadingState
						className="min-h-[200px]"
						glyph={featureGlyphs.student}
						label="Loading students"
					/>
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
