export const moduleAttendanceKeys = {
	all: ["module-attendance"] as const,
	roster: (moduleId: string) =>
		[...moduleAttendanceKeys.all, "roster", moduleId] as const,
	mine: (moduleId: string) =>
		[...moduleAttendanceKeys.all, "me", moduleId] as const,
};
