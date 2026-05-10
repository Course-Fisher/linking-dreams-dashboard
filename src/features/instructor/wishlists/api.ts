import { queryOptions } from "@tanstack/react-query";
import { axiosInstance } from "@/lib/api-client";
import type { IWishlist } from "@/components/common/types";

export const instructorWishlistsKeys = {
  all: ["instructor", "wishlists"] as const,
  lists: () => [...instructorWishlistsKeys.all, "list"] as const,
};

export const getInstructorWishlistsOptions = () => {
  return queryOptions({
    queryKey: instructorWishlistsKeys.lists(),
    queryFn: async () => {
      const { data } = await axiosInstance.get<IWishlist[]>("/instructors/wishlists");
      return data;
    },
  });
};

