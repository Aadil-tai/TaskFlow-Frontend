"use client";

import { useState, type ReactNode } from "react";
import { Sidebar } from "@/components/sidebar";
import { MenuIcon, LogoIcon } from "@/components/icons";
import { Avatar } from "@/components/ui/avatar";
import { RoleBadge } from "@/components/ui/badge";
import { useAppSelector } from "@/store";

export function AppShell({
  children,
  headerAction,
}: {
  children: ReactNode;
  headerAction?: ReactNode;
}) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const user = useAppSelector((state) => state.auth.user);

  return (
    <div className="min-h-screen bg-slate-50 bg-dot-pattern flex w-full">
      {/* Sidebar navigation */}
      <Sidebar
        isOpenMobile={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      {/* Main Content Area */}
      <div className="flex flex-1 flex-col min-w-0 min-h-screen">
        {/* Top bar for mobile header & action controls */}
        <header className="sticky top-0 z-20 flex h-16 shrink-0 items-center justify-between border-b border-slate-200 bg-white/90 backdrop-blur-md px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            {/* Mobile Hamburger toggle */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-900 md:hidden"
              aria-label="Open sidebar menu"
            >
              <MenuIcon size={20} />
            </button>

            {/* Mobile Brand Logo */}
            <div className="flex items-center gap-2 md:hidden">
              <LogoIcon size={24} />
              <span className="font-heading text-base font-bold text-slate-900">TaskFlow</span>
            </div>
          </div>

          {/* Right Header Actions / Profile */}
          <div className="flex items-center gap-3">
            {headerAction}
            {user && (
              <div className="hidden sm:flex items-center gap-2.5 pl-3 border-l border-slate-200">
                <Avatar name={user.name} email={user.email} size="sm" />
                <div className="flex flex-col text-left">
                  <span className="text-xs font-semibold text-slate-800 leading-tight">
                    {user.name || "User"}
                  </span>
                  <span className="text-[10px] text-slate-500 leading-tight">
                    {user.email}
                  </span>
                </div>
                <div className="ml-1">
                  <RoleBadge role={user.role} />
                </div>
              </div>
            )}
          </div>
        </header>

        {/* Main Content Body */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 animate-fade-in">{children}</main>
      </div>
    </div>
  );
}
