"use client";

import { useState } from "react";
import { Button } from "#/components/ui/button";
import { FieldGroup, FieldLegend, FieldSet } from "#/components/ui/field";
import {
	Item,
	ItemActions,
	ItemContent,
	ItemDescription,
	ItemTitle,
} from "#/components/ui/item";
import { Switch } from "#/components/ui/switch";
import { useTutorialPreferenceStore } from "../preference-store";
import { useTutorialStore } from "../store";
import { HowItWorksDialog } from "./how-it-works-dialog";

function PreferenceRow({
	title,
	description,
	enabled,
	onEnabledChange,
	action,
}: {
	title: string;
	description: string;
	enabled: boolean;
	onEnabledChange: (enabled: boolean) => void;
	action: { label: string; onClick: () => void };
}) {
	return (
		<Item variant="outline">
			<ItemContent>
				<ItemTitle>{title}</ItemTitle>
				<ItemDescription>{description}</ItemDescription>
			</ItemContent>
			<ItemActions>
				<Button
					type="button"
					variant="outline"
					size="sm"
					disabled={!enabled}
					onClick={action.onClick}
				>
					{action.label}
				</Button>
				<Switch checked={enabled} onCheckedChange={onEnabledChange} />
			</ItemActions>
		</Item>
	);
}

export function TourPreferences({
	tourId,
}: {
	tourId: "admin" | "instructor";
}) {
	const tourEnabled = useTutorialPreferenceStore((s) => s.tourEnabled);
	const setTourEnabled = useTutorialPreferenceStore((s) => s.setTourEnabled);
	const howItWorksEnabled = useTutorialPreferenceStore(
		(s) => s.howItWorksEnabled,
	);
	const setHowItWorksEnabled = useTutorialPreferenceStore(
		(s) => s.setHowItWorksEnabled,
	);
	const replayTour = useTutorialStore((s) => s.replay);
	const [howItWorksOpen, setHowItWorksOpen] = useState(false);

	return (
		<FieldSet>
			<FieldLegend>Guidance</FieldLegend>
			<FieldGroup>
				<PreferenceRow
					title="Product tour"
					description="Guided walkthrough of the dashboard, shown automatically on your first visit."
					enabled={tourEnabled}
					onEnabledChange={setTourEnabled}
					action={{ label: "Replay", onClick: () => replayTour(tourId) }}
				/>
				<PreferenceRow
					title="How it works"
					description="Explains how courses, sections, lessons, resources, and quizzes fit together."
					enabled={howItWorksEnabled}
					onEnabledChange={setHowItWorksEnabled}
					action={{ label: "View", onClick: () => setHowItWorksOpen(true) }}
				/>
			</FieldGroup>
			<HowItWorksDialog
				open={howItWorksOpen}
				onOpenChange={setHowItWorksOpen}
			/>
		</FieldSet>
	);
}
