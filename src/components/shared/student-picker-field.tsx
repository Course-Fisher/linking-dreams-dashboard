import { UsersIcon } from "lucide-react";
import { useId, useState } from "react";
import { SearchInput } from "#/components/shared/search-input";
import { StudentItemContent } from "#/components/shared/student-item";
import { Button } from "#/components/ui/button";
import { Checkbox } from "#/components/ui/checkbox";
import {
	Empty,
	EmptyDescription,
	EmptyHeader,
	EmptyMedia,
	EmptyTitle,
} from "#/components/ui/empty";
import { Field, FieldDescription, FieldLabel } from "#/components/ui/field";
import { Item, ItemGroup, ItemMedia } from "#/components/ui/item";
import { ScrollArea } from "#/components/ui/scroll-area";

interface StudentPickerFieldProps {
	students: { id: string; name: string; email?: string; image?: string | null }[];
	value: string[];
	onToggle: (studentId: string, checked: boolean) => void;
	onReplace?: (studentIds: string[]) => void;
	label?: string;
}

export function StudentPickerField({
	students,
	value,
	onToggle,
	onReplace,
	label = "Target students",
}: StudentPickerFieldProps) {
	const idPrefix = useId();
	const allSelected = students.length > 0 && value.length === students.length;
	const [search, setSearch] = useState("");
	const filtered = search.trim()
		? students.filter((s) => {
				const q = search.trim().toLowerCase();
				return (
					s.name.toLowerCase().includes(q) ||
					s.email?.toLowerCase().includes(q)
				);
			})
		: students;

	if (students.length === 0) {
		return (
			<Field>
				<FieldLabel>{label}</FieldLabel>
				<Empty className="border border-dashed py-8">
					<EmptyHeader>
						<EmptyMedia variant="icon">
							<UsersIcon />
						</EmptyMedia>
						<EmptyTitle>No students to target</EmptyTitle>
						<EmptyDescription>
							Once students enrol here you'll be able to pick them individually.
						</EmptyDescription>
					</EmptyHeader>
				</Empty>
			</Field>
		);
	}

	return (
		<Field>
			<div className="flex items-center justify-between gap-2">
				<FieldLabel>{label}</FieldLabel>
				{onReplace && (
					<Button
						type="button"
						variant="ghost"
						size="sm"
						onClick={() =>
							onReplace(allSelected ? [] : students.map((s) => s.id))
						}
					>
						{allSelected ? "Clear" : "Select all"}
					</Button>
				)}
			</div>
			<SearchInput
				placeholder="Search students..."
				onSearch={setSearch}
				className="w-full"
			/>
			<ScrollArea className="max-h-40 rounded-md border [&_[data-slot=scroll-area-viewport]]:max-h-40">
				<ItemGroup className="gap-0.5 p-1.5">
					{filtered.length === 0 && (
						<p className="p-3 text-center text-xs text-muted-foreground">
							No students match "{search}".
						</p>
					)}
					{filtered.map((student) => {
						const id = `${idPrefix}-${student.id}`;
						return (
							<Item
								key={student.id}
								asChild
								size="sm"
								variant={value.includes(student.id) ? "muted" : "default"}
								className="cursor-pointer hover:bg-muted/50"
							>
								<label htmlFor={id}>
									<ItemMedia>
										<Checkbox
											id={id}
											checked={value.includes(student.id)}
											onCheckedChange={(checked) =>
												onToggle(student.id, checked === true)
											}
										/>
									</ItemMedia>
									<StudentItemContent
										name={student.name}
										email={student.email}
										image={student.image}
									/>
								</label>
							</Item>
						);
					})}
				</ItemGroup>
			</ScrollArea>
			<FieldDescription>
				{value.length} of {students.length} selected
			</FieldDescription>
		</Field>
	);
}
