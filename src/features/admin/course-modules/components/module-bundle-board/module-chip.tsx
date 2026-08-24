"use client";

import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import {
	ChevronDownIcon,
	ChevronUpIcon,
	GripVerticalIcon,
	MoveRightIcon,
} from "lucide-react";
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuLabel,
	DropdownMenuRadioGroup,
	DropdownMenuRadioItem,
	DropdownMenuSeparator,
	DropdownMenuTrigger,
} from "#/components/ui/dropdown-menu";
import { SLOT_BADGE } from "#/features/shared/course-modules/components/module-item";
import {
	type ICourseModule,
	isSlotType,
	type ModuleType,
} from "#/features/shared/course-modules/types";
import { cn } from "#/lib/utils";
import { toModuleDndId } from "./dnd-ids";

function getGroupAccentStyle(index: number) {
	const accentIndex = (index % 8) + 1;
	return {
		backgroundColor: `var(--price-split-${accentIndex}-soft)`,
		borderColor: `var(--price-split-${accentIndex})`,
	} as const;
}

export interface MoveTarget {
	id: string;
	label: string;
}

export interface ChipReorderControls {
	onMoveUp: () => void;
	onMoveDown: () => void;
	canMoveUp: boolean;
	canMoveDown: boolean;
}

export function ModuleChip({
	module,
	accentIndex,
	isOverlay,
	currentGroupId,
	targets,
	onMove,
	reorder,
}: {
	module: ICourseModule;
	accentIndex?: number;
	isOverlay?: boolean;
	currentGroupId?: string;
	targets?: MoveTarget[];
	onMove?: (targetGroupId: string) => void;
	reorder?: ChipReorderControls;
}) {
	const accentStyle =
		accentIndex === undefined ? undefined : getGroupAccentStyle(accentIndex);

	const body = (
		<>
			<span className="shrink-0 font-semibold text-foreground tabular-nums">
				{module.order}
			</span>
			<span className="min-w-0 flex-1 truncate font-medium">
				{module.title}
			</span>
			{isSlotType(module.type) && (
				<span className="shrink-0 rounded-full bg-muted px-1.5 py-0.5 text-[0.6rem] font-medium text-muted-foreground">
					{SLOT_BADGE[module.type as Exclude<ModuleType, "regular">].label}
				</span>
			)}
		</>
	);

	const chipClass =
		"flex items-center gap-2 rounded-md border border-border/70 bg-card/90 px-1.5 py-1.5 text-[0.72rem] shadow-sm";

	if (isOverlay) {
		return (
			<div style={accentStyle} className={cn(chipClass, "cursor-grabbing")}>
				<GripVerticalIcon className="size-3.5 shrink-0 text-muted-foreground" />
				{body}
			</div>
		);
	}

	return (
		<ChipRow
			module={module}
			accentStyle={accentStyle}
			chipClass={chipClass}
			currentGroupId={currentGroupId}
			targets={targets}
			onMove={onMove}
			reorder={reorder}
		>
			{body}
		</ChipRow>
	);
}

function ChipIconButton({
	label,
	disabled,
	onClick,
	children,
}: {
	label: string;
	disabled?: boolean;
	onClick: () => void;
	children: React.ReactNode;
}) {
	return (
		<button
			type="button"
			aria-label={label}
			disabled={disabled}
			onPointerDown={(event) => event.stopPropagation()}
			onClick={onClick}
			className="shrink-0 rounded p-0.5 text-muted-foreground outline-none hover:bg-accent hover:text-accent-foreground focus-visible:ring-[2px] focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-30"
		>
			{children}
		</button>
	);
}

function ChipRow({
	module,
	accentStyle,
	chipClass,
	currentGroupId,
	targets,
	onMove,
	reorder,
	children,
}: {
	module: ICourseModule;
	accentStyle?: React.CSSProperties;
	chipClass: string;
	currentGroupId?: string;
	targets?: MoveTarget[];
	onMove?: (targetGroupId: string) => void;
	reorder?: ChipReorderControls;
	children: React.ReactNode;
}) {
	const {
		attributes,
		listeners,
		setNodeRef,
		transform,
		transition,
		isDragging,
	} = useSortable({ id: toModuleDndId(module.id) });

	return (
		<div
			ref={setNodeRef}
			style={{
				...accentStyle,
				transform: CSS.Transform.toString(transform),
				transition,
			}}
			className={cn(chipClass, "touch-none", isDragging && "opacity-40")}
		>
			<button
				type="button"
				aria-label={`Drag ${module.title}`}
				className="shrink-0 cursor-grab rounded text-muted-foreground outline-none focus-visible:ring-[2px] focus-visible:ring-ring/50 active:cursor-grabbing"
				{...listeners}
				{...attributes}
			>
				<GripVerticalIcon className="size-3.5" />
			</button>
			{children}
			{reorder && (
				<span className="flex shrink-0 items-center">
					<ChipIconButton
						label={`Move ${module.title} up`}
						disabled={!reorder.canMoveUp}
						onClick={reorder.onMoveUp}
					>
						<ChevronUpIcon className="size-3.5" />
					</ChipIconButton>
					<ChipIconButton
						label={`Move ${module.title} down`}
						disabled={!reorder.canMoveDown}
						onClick={reorder.onMoveDown}
					>
						<ChevronDownIcon className="size-3.5" />
					</ChipIconButton>
				</span>
			)}
			{targets && targets.length > 0 && onMove && (
				<DropdownMenu>
					<DropdownMenuTrigger
						aria-label={`Move ${module.title} to another group`}
						onPointerDown={(event) => event.stopPropagation()}
						className="shrink-0 rounded p-0.5 text-muted-foreground outline-none hover:bg-accent hover:text-accent-foreground focus-visible:ring-[2px] focus-visible:ring-ring/50"
					>
						<MoveRightIcon className="size-3.5" />
					</DropdownMenuTrigger>
					<DropdownMenuContent align="end" className="min-w-44">
						<DropdownMenuLabel>Move to</DropdownMenuLabel>
						<DropdownMenuSeparator />
						<DropdownMenuRadioGroup
							value={currentGroupId}
							onValueChange={onMove}
						>
							{targets.map((target) => (
								<DropdownMenuRadioItem key={target.id} value={target.id}>
									<span className="truncate">{target.label}</span>
								</DropdownMenuRadioItem>
							))}
						</DropdownMenuRadioGroup>
					</DropdownMenuContent>
				</DropdownMenu>
			)}
		</div>
	);
}
