import { useQuery } from "@tanstack/react-query";
import { Attribution } from "typings";

export const useQueryAttributions = () => {
    return useQuery({
        queryKey: ["attributions"],
        queryFn: ({ signal }) =>
            fetch(`${Gay.base}/api6.1/attributions`, { signal }).then(
                (res) => res.json() as Promise<Attribution[]>,
            ),
        staleTime: Infinity,
    });
};
