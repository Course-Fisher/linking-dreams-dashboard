import { useState } from "react";
import {
	Combobox,
	ComboboxContent,
	ComboboxEmpty,
	ComboboxInput,
	ComboboxItem,
	ComboboxList,
	ComboboxTrigger,
	useComboboxAnchor,
} from "#/components/ui/combobox";
import { Spinner } from "#/components/ui/spinner";
import { useCreateCategory } from "#/features/admin/categories/mutations";
import { cn } from "#/lib/utils";

interface Category {
	id: number;
	title: string;
}

interface CategoryComboboxProps {
	value: number | undefined;
	onChange: (id: number | undefined) => void;
	categories?: Category[];
	className?: string;
}

export function CategoryCombobox({
	value,
	onChange,
	categories = [],
	className,
}: CategoryComboboxProps) {
	const [catInput, setCatInput] = useState("");
	const createCategory = useCreateCategory();
	const anchor = useComboboxAnchor();

	const selected = categories.find((c) => c.id === value);
	const showAdd =
		catInput.trim() &&
		!categories.some(
			(c) => c.title.toLowerCase() === catInput.trim().toLowerCase(),
		);

	return (
		<Combobox
			value={selected?.title ?? null}
			inputValue={catInput}
			onValueChange={(title) => {
				if (!title) return;
				if (title.startsWith("__add__:")) {
					const name = title.slice(8);
					createCategory.mutate(
						{ title: name },
						{
							onSuccess: (newCat) => {
								onChange(newCat.id);
								setCatInput("");
							},
						},
					);
					return;
				}
				const match = categories.find((c) => c.title === title);
				if (match) {
					onChange(match.id);
					setCatInput("");
				}
			}}
		>
			<div ref={anchor} className={cn("w-full", className)}>
				<ComboboxTrigger className="flex h-9 w-full items-center justify-between rounded-lg border border-input bg-transparent px-3 py-2 text-sm whitespace-nowrap transition-colors outline-none select-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-input/30">
					{selected ? (
						selected.title
					) : (
						<span className="text-muted-foreground">Select a category…</span>
					)}
				</ComboboxTrigger>
			</div>
			<ComboboxContent anchor={anchor}>
				<ComboboxInput
					placeholder="Search categories…"
					showTrigger={false}
					showClear={false}
					onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
						setCatInput(e.target.value);
						onChange(undefined);
					}}
				/>
				<ComboboxList>
					{categories.map((cat) => (
						<ComboboxItem key={cat.id} value={cat.title}>
							{cat.title}
						</ComboboxItem>
					))}
					{showAdd && (
						<ComboboxItem value={`__add__:${catInput.trim()}`}>
							{createCategory.isPending ? <Spinner /> : null}
							Add "{catInput.trim()}"
						</ComboboxItem>
					)}
					<ComboboxEmpty>No categories found</ComboboxEmpty>
				</ComboboxList>
			</ComboboxContent>
		</Combobox>
	);
}
