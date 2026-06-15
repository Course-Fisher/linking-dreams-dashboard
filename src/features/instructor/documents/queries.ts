import { queryOptions } from "@tanstack/react-query";
import { instructorDocumentsKeys } from "./constants";
import { fetchDocuments } from "./services";

export const getDocumentsOptions = () => {
	return queryOptions({
		queryKey: instructorDocumentsKeys.list(),
		queryFn: fetchDocuments,
	});
};
