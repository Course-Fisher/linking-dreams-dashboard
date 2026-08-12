import { PaperclipIcon, SendIcon } from "lucide-react";
import { useState } from "react";
import { MultiFileDropzone } from "#/components/shared/multi-file-dropzone";
import { Button } from "#/components/ui/button";
import {
	InputGroup,
	InputGroupAddon,
	InputGroupButton,
	InputGroupTextarea,
} from "#/components/ui/input-group";
import { Spinner } from "#/components/ui/spinner";
import { Kbd } from "#/components/ui/kbd";

export function ChatComposer({
	placeholder = "Write a reply…",
	sendLabel = "Send",
	isPending = false,
	disabled = false,
	defaultValue = "",
	onSend,
	files,
	onFilesChange,
}: {
	placeholder?: string;
	sendLabel?: string;
	isPending?: boolean;
	disabled?: boolean;
	defaultValue?: string;
	onSend: (body: string, files: File[]) => void;
	files?: File[];
	onFilesChange?: (files: File[]) => void;
}) {
	const [value, setValue] = useState(defaultValue);
	const [showPicker, setShowPicker] = useState(false);
	const canAttach = !!onFilesChange;
	const canSend =
		(value.trim().length > 0 || (files?.length ?? 0) > 0) &&
		!isPending &&
		!disabled;

	function send() {
		if (!canSend) return;
		onSend(value.trim(), files ?? []);
		setValue("");
		setShowPicker(false);
	}

	return (
		<div className="flex flex-col gap-2">
			{canAttach && showPicker && (
				<MultiFileDropzone
					files={files ?? []}
					onFilesChange={onFilesChange}
					disabled={disabled}
				/>
			)}
			<InputGroup>
				<InputGroupTextarea
					value={value}
					disabled={disabled}
					placeholder={placeholder}
					aria-label={placeholder}
					className="min-h-16"
					onChange={(e) => setValue(e.target.value)}
					onKeyDown={(e) => {
						if (e.key === "Enter" && !e.shiftKey) {
							e.preventDefault();
							send();
						}
					}}
				/>
				<InputGroupAddon align="block-end" className="justify-between">
					<span className="flex items-center gap-1.5 text-muted-foreground">
						{canAttach && (
							<InputGroupButton
								size="icon-xs"
								aria-label="Attach files"
								aria-pressed={showPicker}
								disabled={disabled}
								onClick={() => setShowPicker((open) => !open)}
							>
								<PaperclipIcon />
							</InputGroupButton>
						)}
						{(files?.length ?? 0) > 0 ? (
							`${files?.length} attached`
						) : (
							<>
								<Kbd>Enter</Kbd> to send
							</>
						)}
					</span>
					<Button size="sm" disabled={!canSend} onClick={send}>
						{isPending ? <Spinner /> : <SendIcon />}
						{sendLabel}
					</Button>
				</InputGroupAddon>
			</InputGroup>
		</div>
	);
}
