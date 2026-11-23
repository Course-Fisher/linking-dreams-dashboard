const ACADEMIC_LABELS: Record<string, string> = {
	see: "SEE / Class 10",
	plus_two: "+2 / Class 12",
	diploma: "Diploma",
	bachelor_studying: "Bachelor's (studying)",
	bachelor_completed: "Bachelor's (completed)",
	master_or_higher: "Master's or higher",
	other: "Other",
};

const OCCUPATION_LABELS: Record<string, string> = {
	student: "Student",
	employed: "Employed",
	self_employed: "Self-employed",
	job_seeker: "Job seeker",
	other: "Other",
};

// Older profiles hold free text, so unknown values are shown as saved.
export function academicLabel(value: string | null | undefined) {
	return value ? (ACADEMIC_LABELS[value] ?? value) : value;
}

export function occupationLabel(value: string | null | undefined) {
	return value ? (OCCUPATION_LABELS[value] ?? value) : value;
}
