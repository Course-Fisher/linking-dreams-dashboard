import { useQuery, useQueryClient } from "@tanstack/react-query";
import { FingerprintIcon, TrashIcon } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "#/components/ui/button";
import {
	Card,
	CardAction,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "#/components/ui/card";
import {
	Empty,
	EmptyDescription,
	EmptyHeader,
	EmptyMedia,
	EmptyTitle,
} from "#/components/ui/empty";
import { Spinner } from "#/components/ui/spinner";
import { authClient } from "#/lib/auth-client";
import { formatDate } from "#/lib/date";

const passkeysQueryKey = ["auth", "passkeys"] as const;

export function PasskeysCard() {
	const queryClient = useQueryClient();
	const [isAdding, setIsAdding] = useState(false);
	const [deletingId, setDeletingId] = useState<string | null>(null);

	const { data: passkeys, isLoading } = useQuery({
		queryKey: passkeysQueryKey,
		queryFn: async () => {
			const { data, error } = await authClient.passkey.listUserPasskeys();
			if (error) throw error;
			return data ?? [];
		},
	});

	const handleAdd = async () => {
		setIsAdding(true);
		const { error } = await authClient.passkey.addPasskey();
		setIsAdding(false);

		if (error) {
			toast.error(error.message ?? "Failed to add passkey");
			return;
		}

		toast.success("Passkey added");
		queryClient.invalidateQueries({ queryKey: passkeysQueryKey });
	};

	const handleDelete = async (id: string) => {
		setDeletingId(id);
		const { error } = await authClient.passkey.deletePasskey({ id });
		setDeletingId(null);

		if (error) {
			toast.error(error.message ?? "Failed to remove passkey");
			return;
		}

		toast.success("Passkey removed");
		queryClient.invalidateQueries({ queryKey: passkeysQueryKey });
	};

	return (
		<Card>
			<CardHeader>
				<CardTitle>Passkeys</CardTitle>
				<CardDescription>
					Sign in without a password using your device's biometrics or a
					security key.
				</CardDescription>
				<CardAction>
					<Button size="sm" onClick={handleAdd} disabled={isAdding}>
						<FingerprintIcon data-icon="inline-start" /> Add a passkey
					</Button>
				</CardAction>
			</CardHeader>
			<CardContent>
				{isLoading ? (
					<div className="flex justify-center py-4">
						<Spinner />
					</div>
				) : !passkeys || passkeys.length === 0 ? (
					<Empty className="rounded-lg border border-dashed py-8">
						<EmptyHeader>
							<EmptyMedia variant="icon">
								<FingerprintIcon />
							</EmptyMedia>
							<EmptyTitle>No passkeys yet</EmptyTitle>
							<EmptyDescription>
								Add a passkey to sign in faster on this device.
							</EmptyDescription>
						</EmptyHeader>
					</Empty>
				) : (
					<div className="flex flex-col gap-2">
						{passkeys.map((passkey) => (
							<div
								key={passkey.id}
								className="flex items-center justify-between rounded-lg border p-3"
							>
								<div className="flex flex-col">
									<span className="text-sm font-medium">
										{passkey.name || "Passkey"}
									</span>
									<span className="text-xs text-muted-foreground">
										Added {formatDate(passkey.createdAt)}
									</span>
								</div>
								<Button
									variant="ghost"
									size="icon"
									disabled={deletingId === passkey.id}
									onClick={() => handleDelete(passkey.id)}
								>
									<TrashIcon />
								</Button>
							</div>
						))}
					</div>
				)}
			</CardContent>
		</Card>
	);
}
