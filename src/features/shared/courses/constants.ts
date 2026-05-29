export const coursesKeys = {
  all: ["courses"] as const,
  lists: (params?: Record<string, unknown>) =>
    [...coursesKeys.all, "list", params] as const,
  dashboardAdmin: (params?: Record<string, unknown>) =>
    [...coursesKeys.all, "dashboard", "admin", params] as const,
  dashboardInstructor: (params?: Record<string, unknown>) =>
    [...coursesKeys.all, "dashboard", "instructor", params] as const,
  detail: (id: string) => [...coursesKeys.all, "detail", id] as const,
};
