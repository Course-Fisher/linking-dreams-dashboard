import { queryOptions } from "@tanstack/react-query";
import { axiosInstance } from "@/lib/api-client";
import type { IWishlist } from "@/components/common/types";

export const adminWishlistsKeys = {
  all: ["admin", "wishlists"] as const,
  lists: () => [...adminWishlistsKeys.all, "list"] as const,
};

export const getAdminWishlistsOptions = () => {
  return queryOptions({
    queryKey: adminWishlistsKeys.lists(),
    queryFn: async () => {
      const { data } = await axiosInstance.get<IWishlist[]>("/admin/wishlists");
      return data;
    },
  });
};

