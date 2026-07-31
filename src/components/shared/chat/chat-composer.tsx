import { SendIcon } from "lucide-react";
import { useState } from "react";
import { Button } from "#/components/ui/button";
import {
	InputGroup,
	InputGroupAddon,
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
}: {
	placeholder?: string;
	sendLabel?: string;
	isPending?: boolean;
	disabled?: boolean;
	defaultValue?: string;
	onSend: (body: string) => void;
}) {
	const [value, setValue] = useState(defaultValue);
	const canSend = value.trim().length > 0 && !isPending && !disabled;

	function send() {
		if (!canSend) return;
		onSend(value.trim());
		setValue("");
	}

	return (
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
				<span className="text-muted-foreground">
					<Kbd>Enter</Kbd> to send
				</span>
				<Button size="sm" disabled={!canSend} onClick={send}>
					{isPending ? <Spinner /> : <SendIcon />}
					{sendLabel}
				</Button>
			</InputGroupAddon>
		</InputGroup>
	);
}
