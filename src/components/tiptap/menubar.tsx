import type { Editor } from "@tiptap/react";
import {
	AlignCenterIcon,
	AlignLeftIcon,
	AlignRightIcon,
	BoldIcon,
	Heading1Icon,
	Heading2Icon,
	Heading3Icon,
	ItalicIcon,
	type LucideIcon,
	ListIcon,
	ListOrderedIcon,
	RedoIcon,
	StrikethroughIcon,
	UndoIcon,
} from "lucide-react";
import { Button } from "../ui/button";
import { Separator } from "../ui/separator";
import { Toggle } from "../ui/toggle";
import {
	Tooltip,
	TooltipContent,
	TooltipProvider,
	TooltipTrigger,
} from "../ui/tooltip";

interface ToggleSpec {
	icon: LucideIcon;
	label: string;
	isActive: (editor: Editor) => boolean;
	run: (editor: Editor) => void;
}

const TOGGLE_GROUPS: ToggleSpec[][] = [
	[
		{
			icon: BoldIcon,
			label: "Bold",
			isActive: (e) => e.isActive("bold"),
			run: (e) => e.chain().focus().toggleBold().run(),
		},
		{
			icon: ItalicIcon,
			label: "Italic",
			isActive: (e) => e.isActive("italic"),
			run: (e) => e.chain().focus().toggleItalic().run(),
		},
		{
			icon: StrikethroughIcon,
			label: "Strikethrough",
			isActive: (e) => e.isActive("strike"),
			run: (e) => e.chain().focus().toggleStrike().run(),
		},
		{
			icon: Heading1Icon,
			label: "Heading 1",
			isActive: (e) => e.isActive("heading", { level: 1 }),
			run: (e) => e.chain().focus().toggleHeading({ level: 1 }).run(),
		},
		{
			icon: Heading2Icon,
			label: "Heading 2",
			isActive: (e) => e.isActive("heading", { level: 2 }),
			run: (e) => e.chain().focus().toggleHeading({ level: 2 }).run(),
		},
		{
			icon: Heading3Icon,
			label: "Heading 3",
			isActive: (e) => e.isActive("heading", { level: 3 }),
			run: (e) => e.chain().focus().toggleHeading({ level: 3 }).run(),
		},
		{
			icon: ListIcon,
			label: "Bullet list",
			isActive: (e) => e.isActive("bulletList"),
			run: (e) => e.chain().focus().toggleBulletList().run(),
		},
		{
			icon: ListOrderedIcon,
			label: "Ordered list",
			isActive: (e) => e.isActive("orderedList"),
			run: (e) => e.chain().focus().toggleOrderedList().run(),
		},
	],
	[
		{
			icon: AlignLeftIcon,
			label: "Align left",
			isActive: (e) => e.isActive({ textAlign: "left" }),
			run: (e) => e.chain().focus().setTextAlign("left").run(),
		},
		{
			icon: AlignCenterIcon,
			label: "Align center",
			isActive: (e) => e.isActive({ textAlign: "center" }),
			run: (e) => e.chain().focus().setTextAlign("center").run(),
		},
		{
			icon: AlignRightIcon,
			label: "Align right",
			isActive: (e) => e.isActive({ textAlign: "right" }),
			run: (e) => e.chain().focus().setTextAlign("right").run(),
		},
	],
];

export function Menubar({ editor }: { editor: Editor | null }) {
	if (!editor) return null;

	const history = [
		{
			icon: UndoIcon,
			label: "Undo",
			disabled: !editor.can().undo(),
			run: () => editor.chain().focus().undo().run(),
		},
		{
			icon: RedoIcon,
			label: "Redo",
			disabled: !editor.can().redo(),
			run: () => editor.chain().focus().redo().run(),
		},
	];

	return (
		<div className="flex flex-wrap items-center gap-1 border-b border-input bg-card p-2">
			<TooltipProvider delayDuration={300}>
				{TOGGLE_GROUPS.map((group, groupIndex) => (
					// biome-ignore lint/suspicious/noArrayIndexKey: static, never reordered
					<div key={groupIndex} className="flex flex-wrap items-center gap-1">
						{groupIndex > 0 && (
							<Separator orientation="vertical" className="mx-1 h-6" />
						)}
						{group.map(({ icon: Icon, label, isActive, run }) => (
							<Tooltip key={label}>
								<TooltipTrigger asChild>
									<Toggle
										aria-label={label}
										pressed={isActive(editor)}
										onPressedChange={() => run(editor)}
									>
										<Icon />
									</Toggle>
								</TooltipTrigger>
								<TooltipContent side="bottom">{label}</TooltipContent>
							</Tooltip>
						))}
					</div>
				))}

				<Separator orientation="vertical" className="mx-1 h-6" />
				<div className="flex flex-wrap items-center gap-1">
					{history.map(({ icon: Icon, label, disabled, run }) => (
						<Tooltip key={label}>
							<TooltipTrigger asChild>
								<Button
									type="button"
									variant="ghost"
									size="icon"
									aria-label={label}
									disabled={disabled}
									onClick={run}
								>
									<Icon />
								</Button>
							</TooltipTrigger>
							<TooltipContent side="bottom">{label}</TooltipContent>
						</Tooltip>
					))}
				</div>
			</TooltipProvider>
		</div>
	);
}
