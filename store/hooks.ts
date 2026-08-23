"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAppSelector } from "./index";
import type { User } from "@/lib/types";

export function useSession() {
  return useAppSelector((state) => state.auth);
}

export function useRequireSession(): {
  user: User | null;
  initializing: boolean;
} {
  const { user, initializing } = useAppSelector((state) => state.auth);
  const router = useRouter();

  useEffect(() => {
    if (!initializing && !user) {
      router.replace("/login");
    }
  }, [initializing, user, router]);

  return { user, initializing };
}
