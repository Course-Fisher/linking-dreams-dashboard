"use client";

import {
	BanIcon,
	KeyRoundIcon,
	LogOutIcon,
	MoreHorizontalIcon,
	Trash2Icon,
	UserCheckIcon,
} from "lucide-react";
import { useState } from "react";
import { DeleteDialog } from "#/components/shared/dialog/delete-dialog";
import { Button } from "#/components/ui/button";
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuLabel,
	DropdownMenuSeparator,
	DropdownMenuTrigger,
} from "#/components/ui/dropdown-menu";
import { useHasPermission } from "#/features/shared/organization/use-permission";
import { ACCOUNT_ACTION, ACCOUNT_RESOURCE } from "../constants";
import {
	useDeleteAccount,
	useRevokeAccountSessions,
	useSetAccountBanned,
	useSetAccountPassword,
} from "../mutations";
import type { AccountAudience, IAccountStatus } from "../types";
import { ActiveSessions } from "./active-sessions";
import { BlockAccountDialog } from "./block-account-dialog";
import { PasswordResetDialog } from "./password-reset-dialog";

interface AccountActionsItemsProps {
	audience: AccountAudience;
	userId: string;
	name: string;
	account?: IAccountStatus;
	onChanged?: () => void;
	hideBlock?: boolean;
}

export function useAccountActions({
	audience,
	userId,
	name,
	account,
	onChanged,
	hideBlock,
}: AccountActionsItemsProps) {
	const [openDialog, setOpenDialog] = useState<
		"password" | "block" | "signout" | "delete" | null
	>(null);
	const canManage = useHasPermission(
		ACCOUNT_RESOURCE[audience],
		ACCOUNT_ACTION,
	);

	const close = () => setOpenDialog(null);
	const settled = () => {
		close();
		onChanged?.();
	};

	const passwordMutation = useSetAccountPassword(audience, {
		onSuccess: settled,
	});
	const banMutation = useSetAccountBanned(audience, { onSuccess: settled });
	const revokeMutation = useRevokeAccountSessions(audience, {
		onSuccess: settled,
	});
	const deleteMutation = useDeleteAccount(audience, { onSuccess: settled });

	if (!canManage) return { items: null, dialogs: null };

	const isBlocked = !!account?.banned;

	const items = (
		<>
			<DropdownMenuLabel>Account</DropdownMenuLabel>
			<DropdownMenuItem onSelect={() => setOpenDialog("password")}>
				<KeyRoundIcon />
				Reset password
			</DropdownMenuItem>
			<DropdownMenuItem onSelect={() => setOpenDialog("signout")}>
				<LogOutIcon />
				Force sign-out
			</DropdownMenuItem>
			{!hideBlock &&
				(isBlocked ? (
					<DropdownMenuItem
						onSelect={() => banMutation.mutate({ userId, banned: false })}
					>
						<UserCheckIcon />
						Unblock account
					</DropdownMenuItem>
				) : (
					<DropdownMenuItem onSelect={() => setOpenDialog("block")}>
						<BanIcon />
						Block account
					</DropdownMenuItem>
				))}
			<DropdownMenuSeparator />
			<DropdownMenuItem
				variant="destructive"
				onSelect={() => setOpenDialog("delete")}
			>
				<Trash2Icon />
				Delete account
			</DropdownMenuItem>
		</>
	);

	const dialogs = (
		<>
			{openDialog === "password" && (
				<PasswordResetDialog
					isOpen
					onOpenChange={close}
					name={name}
					audience={audience}
					isPending={passwordMutation.isPending}
					onSubmit={(newPassword) =>
						passwordMutation.mutate({ userId, newPassword })
					}
				/>
			)}

			{openDialog === "block" && (
				<BlockAccountDialog
					isOpen
					onOpenChange={close}
					name={name}
					isPending={banMutation.isPending}
					onSubmit={({ reason, expiresInDays }) =>
						banMutation.mutate({ userId, banned: true, reason, expiresInDays })
					}
				/>
			)}

			{openDialog === "signout" && (
				<DeleteDialog
					title={`Sign ${name} out everywhere?`}
					description="Every active session ends immediately. Their password is unchanged, so they can sign straight back in."
					confirmLabel="Sign out"
					confirmVariant="default"
					isOpen
					onOpenChange={close}
					isPending={revokeMutation.isPending}
					onConfirm={() => revokeMutation.mutate(userId)}
				>
					<ActiveSessions audience={audience} userId={userId} />
				</DeleteDialog>
			)}

			{openDialog === "delete" && (
				<DeleteDialog
					title={`Delete ${name}'s account?`}
					description="This cannot be undone. Accounts with enrolment or payment history can't be deleted at all, block those instead, which removes access while keeping the records."
					confirmLabel="Delete account"
					isOpen
					onOpenChange={close}
					isPending={deleteMutation.isPending}
					onConfirm={() => deleteMutation.mutate(userId)}
				/>
			)}
		</>
	);

	return { items, dialogs };
}

export function AccountActions(props: AccountActionsItemsProps) {
	const { items, dialogs } = useAccountActions(props);

	if (!items) return null;

	return (
		<>
			<DropdownMenu>
				<DropdownMenuTrigger asChild>
					<Button
						variant="ghost"
						size="icon-sm"
						aria-label={`Account actions for ${props.name}`}
					>
						<MoreHorizontalIcon />
					</Button>
				</DropdownMenuTrigger>
				<DropdownMenuContent align="end" className="w-52">
					{items}
				</DropdownMenuContent>
			</DropdownMenu>
			{dialogs}
		</>
	);
}
