import { PaperclipIcon, SendIcon, XIcon } from "lucide-react";
import { useRef, useState } from "react";
import { Button } from "#/components/ui/button";
import {
	InputGroup,
	InputGroupAddon,
	InputGroupButton,
	InputGroupTextarea,
} from "#/components/ui/input-group";
import { Kbd } from "#/components/ui/kbd";
import { Spinner } from "#/components/ui/spinner";
import { cn } from "#/lib/utils";

function formatSize(bytes: number) {
	if (bytes < 1024) return `${bytes} B`;
	if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
	return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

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
	const [isDraggingOver, setIsDraggingOver] = useState(false);
	const inputRef = useRef<HTMLInputElement>(null);

	const canAttach = !!onFilesChange;
	const attached = files ?? [];
	const canSend =
		(value.trim().length > 0 || attached.length > 0) && !isPending && !disabled;

	function send() {
		if (!canSend) return;
		onSend(value.trim(), attached);
		setValue("");
	}

	function add(incoming: FileList | File[] | null) {
		if (!onFilesChange || !incoming) return;
		const next = [...attached, ...Array.from(incoming)];
		const seen = new Set<string>();
		onFilesChange(
			next.filter((file) => {
				const key = `${file.name}:${file.size}:${file.lastModified}`;
				if (seen.has(key)) return false;
				seen.add(key);
				return true;
			}),
		);
	}

	function removeAt(index: number) {
		onFilesChange?.(attached.filter((_, i) => i !== index));
	}

	return (
		<InputGroup
			className={cn(
				"transition-colors",
				isDraggingOver && "border-primary ring-2 ring-primary/30",
			)}
			onDragOver={
				canAttach
					? (event) => {
							event.preventDefault();
							setIsDraggingOver(true);
						}
					: undefined
			}
			onDragLeave={canAttach ? () => setIsDraggingOver(false) : undefined}
			onDrop={
				canAttach
					? (event) => {
							event.preventDefault();
							setIsDraggingOver(false);
							if (!disabled) add(event.dataTransfer.files);
						}
					: undefined
			}
		>
			{canAttach && attached.length > 0 && (
				<InputGroupAddon align="block-start" className="flex-wrap gap-1.5">
					{attached.map((file, index) => (
						<span
							key={`${file.name}-${file.size}-${file.lastModified}`}
							className="flex max-w-52 items-center gap-1 rounded-md border bg-background py-0.5 pr-0.5 pl-2 text-xs"
						>
							<span className="truncate">{file.name}</span>
							<span className="shrink-0 text-muted-foreground">
								{formatSize(file.size)}
							</span>
							<InputGroupButton
								size="icon-xs"
								aria-label={`Remove ${file.name}`}
								disabled={disabled}
								onClick={() => removeAt(index)}
							>
								<XIcon />
							</InputGroupButton>
						</span>
					))}
				</InputGroupAddon>
			)}

			<InputGroupTextarea
				value={value}
				disabled={disabled}
				placeholder={
					isDraggingOver && canAttach ? "Drop to attach" : placeholder
				}
				aria-label={placeholder}
				className="min-h-16"
				onChange={(e) => setValue(e.target.value)}
				onPaste={(e) => {
					const pasted = Array.from(e.clipboardData.files);
					if (canAttach && pasted.length > 0) {
						e.preventDefault();
						add(pasted);
					}
				}}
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
						<>
							<input
								ref={inputRef}
								type="file"
								multiple
								hidden
								onChange={(event) => {
									add(event.target.files);
									event.target.value = "";
								}}
							/>
							<InputGroupButton
								size="icon-xs"
								aria-label="Attach files"
								disabled={disabled}
								onClick={() => inputRef.current?.click()}
							>
								<PaperclipIcon />
							</InputGroupButton>
						</>
					)}
					{attached.length > 0 ? (
						`${attached.length} attached`
					) : (
						<>
							<Kbd>Enter</Kbd> to send
							{canAttach && " · drop or paste files"}
						</>
					)}
				</span>
				<Button size="sm" disabled={!canSend} onClick={send}>
					{isPending ? <Spinner /> : <SendIcon />}
					{sendLabel}
				</Button>
			</InputGroupAddon>
		</InputGroup>
	);
}
