"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAppSelector } from "@/store";

export default function Home() {
  const { user, initializing } = useAppSelector((state) => state.auth);
  const router = useRouter();

  useEffect(() => {
    if (initializing) return;
    router.replace(user ? "/projects" : "/login");
  }, [user, initializing, router]);

  return (
    <div className="flex min-h-screen w-full items-center justify-center bg-slate-50">
      <div className="flex flex-col items-center gap-3">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-indigo-600 border-t-transparent" />
        <span className="text-xs font-medium text-slate-500">Loading TaskFlow...</span>
      </div>
    </div>
  );
}
