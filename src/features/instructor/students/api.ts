import type { IStudent } from "#/features/common/types";
import { axiosInstance } from "@/lib/api-client";
import { queryOptions } from "@tanstack/react-query";

export const instructorStudentsKeys = {
  all: ["instructor", "students"] as const,
  lists: () => [...instructorStudentsKeys.all, "list"] as const,
  wishlists: () => [...instructorStudentsKeys.all, "wishlists"] as const,
  notifications: () => [...instructorStudentsKeys.all, "notifications"] as const,
};

export const getInstructorStudentsOptions = () => {
  return queryOptions({
    queryKey: instructorStudentsKeys.lists(),
    queryFn: async () => {
      const { data } = await axiosInstance.get<IStudent[]>("/instructors/students");
      return data;
    },
  });
};

export const getInstructorWishlistsOptions = () => {
  return queryOptions({
    queryKey: instructorStudentsKeys.wishlists(),
    queryFn: async () => {
      const { data } = await axiosInstance.get<any[]>("/instructors/students/wishlists");
      return data;
    },
  });
};

export const getInstructorNotificationsOptions = () => {
  return queryOptions({
    queryKey: instructorStudentsKeys.notifications(),
    queryFn: async () => {
      const { data } = await axiosInstance.get<any[]>("/instructors/students/notifications");
      return data;
    },
  });
};
