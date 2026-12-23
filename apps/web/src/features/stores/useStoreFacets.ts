"use client";

import { useEffect, useState } from "react";
import { getStoreFacets, type StoreFacets } from "./api";

export function useStoreFacets(storeId: string): StoreFacets | null {
  const [facets, setFacets] = useState<StoreFacets | null>(null);

  useEffect(() => {
    let isMounted = true;
    getStoreFacets(storeId)
      .then((data) => {
        if (isMounted) setFacets(data);
      })
      // Filters are optional: without facets the list still works.
      .catch(() => undefined);
    return () => {
      isMounted = false;
    };
  }, [storeId]);

  return facets;
}
