"use client";

import { useEffect, useState } from "react";
import { getStoreStatus, type StoreStatus } from "@/utils/openingHours";

export function useStoreStatus(refreshIntervalMs = 30000): StoreStatus {
  const [status, setStatus] = useState<StoreStatus>(() => getStoreStatus());

  useEffect(() => {
    setStatus(getStoreStatus());
    const id = window.setInterval(() => {
      setStatus(getStoreStatus());
    }, refreshIntervalMs);
    return () => window.clearInterval(id);
  }, [refreshIntervalMs]);

  return status;
}
