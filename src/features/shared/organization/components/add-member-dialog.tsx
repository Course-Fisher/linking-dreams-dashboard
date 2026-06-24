import { useForm } from "@tanstack/react-form";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { z } from "zod";
import { CreateDialogV2 } from "#/components/shared/dialog/create-dialog";
import { Button } from "#/components/ui/button";
import {
	Combobox,
	ComboboxContent,
	ComboboxEmpty,
	ComboboxInput,
	ComboboxItem,
	ComboboxList,
} from "#/components/ui/combobox";
import {
	Field,
	FieldError,
	FieldGroup,
	FieldLabel,
} from "#/components/ui/field";
import { Spinner } from "#/components/ui/spinner";
import { organizationKeys } from "../constants";
import { useAddMember } from "../mutations";
import {
	getMembersOptions,
	getRolesOptions,
	getUsersOptions,
} from "../queries";

const addMemberSchema = z.object({
	email: z.string().email("Enter a valid email"),
	role: z.string().min(1, "Select a role"),
});

type ComboboxOption = { label: string; value: string };

// A single-select shadcn combobox (search input + popover) wired to a plain
// string value, so it drops straight into a TanStack Form field.
function ComboboxField({
	options,
	value,
	onChange,
	placeholder,
	emptyText = "No results found",
	disabled,
	invalid,
}: {
	options: ComboboxOption[];
	value: string;
	onChange: (value: string) => void;
	placeholder?: string;
	emptyText?: string;
	disabled?: boolean;
	invalid?: boolean;
}) {
	const selected = options.find((option) => option.value === value) ?? null;

	return (
		<Combobox
			items={options}
			value={selected}
			onValueChange={(option: ComboboxOption | null) =>
				onChange(option?.value ?? "")
			}
			itemToStringLabel={(option: ComboboxOption) => option.label}
			disabled={disabled}
		>
			<ComboboxInput
				placeholder={placeholder}
				disabled={disabled}
				aria-invalid={invalid}
				showClear
			/>
			<ComboboxContent>
				<ComboboxEmpty>{emptyText}</ComboboxEmpty>
				<ComboboxList>
					{(option: ComboboxOption) => (
						<ComboboxItem key={option.value} value={option}>
							{option.label}
						</ComboboxItem>
					)}
				</ComboboxList>
			</ComboboxContent>
		</Combobox>
	);
}

interface AddMemberDialogProps {
	isOpen: boolean;
	onOpenChange: (open: boolean) => void;
}

export function AddMemberDialog({
	isOpen,
	onOpenChange,
}: AddMemberDialogProps) {
	const queryClient = useQueryClient();
	const { data: roles } = useQuery(getRolesOptions());
	const { data: users, isLoading: isUsersLoading } = useQuery(
		getUsersOptions(),
	);
	const { data: members } = useQuery(getMembersOptions());
	const addMemberConfig = useAddMember();

	// Offer only users who aren't already on the team.
	const memberEmails = new Set((members ?? []).map((m) => m.user.email));
	const userOptions: ComboboxOption[] = (users ?? [])
		.filter((u) => u.email && !memberEmails.has(u.email))
		.map((u) => ({
			label: u.name ? `${u.name} (${u.email})` : u.email,
			value: u.email,
		}));

	const roleOptions: ComboboxOption[] = (roles ?? []).map((role) => ({
		label: role.role,
		value: role.role,
	}));

	const mutation = useMutation({
		mutationFn: addMemberConfig.mutationFn,
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: organizationKeys.members() });
			onOpenChange(false);
		},
	});

	const form = useForm({
		defaultValues: { email: "", role: "member" },
		validators: { onSubmit: addMemberSchema },
		onSubmit: async ({ value }) => {
			mutation.mutate(value);
		},
	});

	return (
		<CreateDialogV2
			title="Add team member"
			description="Add an existing user to your team"
			isOpen={isOpen}
			onOpenChange={onOpenChange}
		>
			<form
				onSubmit={(e) => {
					e.preventDefault();
					e.stopPropagation();
					form.handleSubmit();
				}}
				className="flex flex-col gap-6"
			>
				<FieldGroup>
					<form.Field name="email">
						{(field) => {
							const isInvalid =
								field.state.meta.isTouched && !field.state.meta.isValid;
							return (
								<Field data-invalid={isInvalid}>
									<FieldLabel>User</FieldLabel>
									<ComboboxField
										options={userOptions}
										value={field.state.value}
										onChange={field.handleChange}
										placeholder={
											isUsersLoading
												? "Loading users…"
												: "Search by name or email"
										}
										emptyText="No users found"
										disabled={isUsersLoading}
										invalid={isInvalid}
									/>
									{isInvalid && <FieldError errors={field.state.meta.errors} />}
								</Field>
							);
						}}
					</form.Field>

					<form.Field name="role">
						{(field) => {
							const isInvalid =
								field.state.meta.isTouched && !field.state.meta.isValid;
							return (
								<Field data-invalid={isInvalid}>
									<FieldLabel>Role</FieldLabel>
									<ComboboxField
										options={roleOptions}
										value={field.state.value}
										onChange={field.handleChange}
										placeholder="Search a role"
										emptyText="No roles found"
										invalid={isInvalid}
									/>
									{isInvalid && <FieldError errors={field.state.meta.errors} />}
								</Field>
							);
						}}
					</form.Field>
				</FieldGroup>

				<form.Subscribe
					selector={(state) => [state.isSubmitting, state.canSubmit]}
				>
					{([isSubmitting, canSubmit]) => (
						<div className="flex justify-end gap-3">
							<Button
								type="submit"
								disabled={isSubmitting || mutation.isPending || !canSubmit}
							>
								{(isSubmitting || mutation.isPending) && <Spinner />}
								Add member
							</Button>
						</div>
					)}
				</form.Subscribe>
			</form>
		</CreateDialogV2>
	);
}
