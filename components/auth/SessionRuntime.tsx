"use client";

import { useSessionRefresh } from "@/hooks/useSessionRefresh";
import { useUserActivity } from "@/hooks/useUserActivity";

export default function SessionRuntime() {
  useUserActivity();
  useSessionRefresh();
  return null;
}

