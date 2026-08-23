"use client";

import { useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LogoIcon,
  LayoutGridIcon,
  ShieldIcon,
  LogOutIcon,
  XIcon,
} from "@/components/icons";
import { Avatar } from "@/components/ui/avatar";
import { RoleBadge } from "@/components/ui/badge";
import { useAppDispatch, useAppSelector } from "@/store";
import { logoutUser, uploadAvatar } from "@/store/slices/authSlice";

interface SidebarProps {
  isOpenMobile: boolean;
  onCloseMobile: () => void;
}

export function Sidebar({ isOpenMobile, onCloseMobile }: SidebarProps) {
  const dispatch = useAppDispatch();
  const user = useAppSelector((state) => state.auth.user);
  const pathname = usePathname();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const navItems = [
    {
      href: "/projects",
      label: "Projects & Workspace",
      icon: <LayoutGridIcon size={18} />,
      active: pathname.startsWith("/projects") || pathname.startsWith("/tasks"),
    },
    ...(user?.role === "ADMIN"
      ? [
          {
            href: "/admin",
            label: "Admin & Members",
            icon: <ShieldIcon size={18} />,
            active: pathname.startsWith("/admin"),
          },
        ]
      : []),
  ];

  function handleAvatarClick() {
    fileInputRef.current?.click();
  }

  function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (file) {
      dispatch(uploadAvatar(file));
    }
    // Reset so same file can be re-selected
    event.target.value = "";
  }

  const sidebarContent = (
    <div className="flex h-full w-full flex-col justify-between p-4 text-slate-700">
      {/* Top Brand & Nav */}
      <div className="flex flex-col gap-6">
        {/* Brand */}
        <div className="flex items-center justify-between px-2 pt-1">
          <Link
            href="/projects"
            onClick={onCloseMobile}
            className="flex items-center gap-3 group"
          >
            <LogoIcon size={32} className="transition-transform group-hover:scale-105" />
            <div>
              <span className="font-heading text-lg font-bold tracking-tight text-slate-900 flex items-center gap-2">
                TaskFlow
                <span className="text-[10px] px-1.5 py-0.5 rounded bg-indigo-50 text-indigo-700 font-mono font-semibold border border-indigo-200">
                  PRO
                </span>
              </span>
            </div>
          </Link>

          {/* Close button on mobile */}
          <button
            type="button"
            onClick={onCloseMobile}
            className="rounded-lg p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 md:hidden"
            aria-label="Close sidebar"
          >
            <XIcon size={20} />
          </button>
        </div>

        {/* Navigation */}
        <div className="flex flex-col gap-1">
          <p className="px-3 text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1">
            Navigation
          </p>
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={onCloseMobile}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-150 ${
                item.active
                  ? "bg-indigo-50 text-indigo-700 border border-indigo-200/80 shadow-xs font-semibold"
                  : "text-slate-600 hover:text-slate-900 hover:bg-slate-100/80"
              }`}
            >
              <span className={item.active ? "text-indigo-600" : "text-slate-400"}>
                {item.icon}
              </span>
              <span>{item.label}</span>
              {item.active && (
                <span className="ml-auto w-1.5 h-1.5 rounded-full bg-indigo-600" />
              )}
            </Link>
          ))}
        </div>
      </div>

      {/* Bottom Profile */}
      <div className="flex flex-col gap-3 pt-4 border-t border-slate-200">
        {/* Hidden file input for avatar upload */}
        <input
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/gif"
          className="hidden"
          onChange={handleFileChange}
        />

        {/* User profile card */}
        {user && (
          <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 border border-slate-200">
            <div className="flex items-center gap-2.5 min-w-0">
              <button
                type="button"
                onClick={handleAvatarClick}
                className="relative group cursor-pointer shrink-0"
                title="Click to change avatar"
              >
                <Avatar
                  name={user.name}
                  email={user.email}
                  avatarUrl={user.avatarUrl}
                  size="sm"
                  showStatus
                  isOnline
                />
                <div className="absolute inset-0 rounded-full bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
                    <circle cx="12" cy="13" r="4" />
                  </svg>
                </div>
              </button>
              <div className="min-w-0 flex flex-col">
                <span className="text-xs font-semibold text-slate-900 truncate">
                  {user.name || "User"}
                </span>
                <span className="text-[10px] text-slate-500 truncate">
                  {user.email}
                </span>
                <div className="mt-1">
                  <RoleBadge role={user.role} />
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => dispatch(logoutUser())}
              className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
              title="Log out"
              aria-label="Log out"
            >
              <LogOutIcon size={16} />
            </button>
          </div>
        )}
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Persistent In-Flow Sidebar */}
      <aside className="hidden md:flex w-64 shrink-0 flex-col h-screen sticky top-0 bg-white border-r border-slate-200 z-30 shadow-xs">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer Backdrop & Drawer */}
      {isOpenMobile && (
        <div className="fixed inset-0 z-50 md:hidden">
          <div
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs transition-opacity"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <div className="fixed inset-y-0 left-0 w-72 max-w-[85vw] bg-white shadow-2xl z-50 animate-fade-in flex flex-col">
            {sidebarContent}
          </div>
        </div>
      )}
    </>
  );
}
