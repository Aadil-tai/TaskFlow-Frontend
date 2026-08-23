"use client";

import { useEffect, useState, useMemo, type FormEvent } from "react";
import { AppShell } from "@/components/app-shell";
import {
  ShieldIcon,
  UsersIcon,
  PlusIcon,
  SearchIcon,
  TrashIcon,
  RotateCcwIcon,
  AlertCircleIcon,
} from "@/components/icons";
import { Modal } from "@/components/ui/modal";
import { StatCard } from "@/components/ui/stat-card";
import { Avatar } from "@/components/ui/avatar";
import { RoleBadge } from "@/components/ui/badge";
import { useAppDispatch, useAppSelector } from "@/store";
import { useRequireSession } from "@/store/hooks";
import {
  changeUserRole,
  createUser,
  deleteUser,
  fetchDeletedUsers,
  fetchUsers,
  restoreUser,
} from "@/store/slices/usersSlice";

export default function AdminPage() {
  const dispatch = useAppDispatch();
  const { user, initializing } = useRequireSession();
  const isAdmin = user?.role === "ADMIN";

  const members = useAppSelector((state) => state.users.active);
  const deleted = useAppSelector((state) => state.users.deleted);
  const status = useAppSelector((state) => state.users.status);
  const error = useAppSelector((state) => state.users.error);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [formError, setFormError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    if (!isAdmin) return;
    dispatch(fetchUsers());
    dispatch(fetchDeletedUsers());
  }, [isAdmin, dispatch]);

  const filteredMembers = useMemo(() => {
    if (!searchQuery.trim()) return members;
    const q = searchQuery.toLowerCase();
    return members.filter(
      (m) => m.name.toLowerCase().includes(q) || m.email.toLowerCase().includes(q),
    );
  }, [members, searchQuery]);

  const adminCount = useMemo(() => {
    return members.filter((m) => m.role === "ADMIN").length;
  }, [members]);

  async function handleCreateMember(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setFormError(null);

    try {
      await dispatch(
        createUser({
          name: name.trim(),
          email: email.trim(),
          password,
          role: "MEMBER",
        }),
      ).unwrap();
      setName("");
      setEmail("");
      setPassword("");
      setIsModalOpen(false);
      dispatch(fetchUsers());
    } catch (err) {
      setFormError(err instanceof Error ? err.message : "Failed to create user.");
    } finally {
      setBusy(false);
    }
  }

  if (initializing || !user || !isAdmin) {
    return (
      <AppShell>
        <div className="flex flex-1 items-center justify-center py-32">
          <div className="glass-card flex flex-col items-center justify-center p-12 text-center max-w-md bg-white border-slate-200">
            <ShieldIcon size={40} className="text-rose-600 mb-3" />
            <h2 className="text-lg font-bold text-slate-900">Administrator Access Required</h2>
            <p className="mt-1 text-xs text-slate-500">
              Only workspace administrators have permission to manage team members and account privileges.
            </p>
          </div>
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell
      headerAction={
        <button
          type="button"
          onClick={() => {
            setIsModalOpen(true);
            setFormError(null);
          }}
          className="btn btn-primary text-xs"
        >
          <PlusIcon size={16} />
          <span>Add Member</span>
        </button>
      }
    >
      <div className="max-w-6xl mx-auto space-y-8">
        {/* Header Title */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="p-1.5 rounded-lg bg-indigo-50 text-indigo-600 border border-indigo-200">
                <ShieldIcon size={16} />
              </span>
              <span className="text-xs font-semibold uppercase tracking-wider text-indigo-600">
                Administration Console
              </span>
            </div>
            <h1 className="font-heading text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 mt-1">
              Team & Privileges
            </h1>
            <p className="text-sm text-slate-500 mt-1">
              Provision accounts, assign workspace roles, and control member access.
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              setIsModalOpen(true);
              setFormError(null);
            }}
            className="btn btn-primary self-start sm:self-auto shadow-md shadow-indigo-600/20 text-xs"
          >
            <PlusIcon size={16} />
            <span>Create New Member</span>
          </button>
        </div>

        {/* Stats bar */}
        <div className="grid gap-4 sm:grid-cols-3">
          <StatCard
            title="Active Members"
            value={members.length}
            subtitle="Registered workspace users"
            icon={<UsersIcon size={22} />}
            tone="indigo"
          />
          <StatCard
            title="Administrators"
            value={adminCount}
            subtitle="Full system privileges"
            icon={<ShieldIcon size={22} />}
            tone="cyan"
          />
          <StatCard
            title="Deactivated"
            value={deleted.length}
            subtitle="Suspended accounts"
            icon={<TrashIcon size={22} />}
            tone="rose"
          />
        </div>

        {/* Search & Actions Bar */}
        <div className="flex items-center justify-between gap-4 p-3 glass-card rounded-xl">
          <div className="relative w-full sm:w-80">
            <SearchIcon
              size={16}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              type="text"
              placeholder="Search by name or email..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="form-input pl-9 text-xs"
            />
          </div>
        </div>

        {error && (
          <div className="flex items-center gap-2 rounded-lg bg-rose-50 border border-rose-200 p-3 text-xs text-rose-700">
            <AlertCircleIcon size={16} className="shrink-0 text-rose-600" />
            <span>{typeof error === "string" ? error : "An error occurred."}</span>
          </div>
        )}

        {/* Active Members Table */}
        <div className="glass-card overflow-hidden bg-white border-slate-200 shadow-xs">
          <div className="p-4 sm:p-5 border-b border-slate-100 flex items-center justify-between">
            <h2 className="font-heading text-sm font-bold text-slate-900 tracking-tight">
              Active Workspace Members ({filteredMembers.length})
            </h2>
          </div>

          {status === "loading" && members.length === 0 ? (
            <div className="flex items-center justify-center py-12">
              <div className="h-6 w-6 animate-spin rounded-full border-2 border-indigo-600 border-t-transparent" />
            </div>
          ) : filteredMembers.length === 0 ? (
            <div className="p-8 text-center text-xs text-slate-500">
              No members found matching your search.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-slate-600 uppercase tracking-wider font-semibold border-b border-slate-200 text-[11px]">
                  <tr>
                    <th className="px-6 py-3.5">User</th>
                    <th className="px-6 py-3.5">Email</th>
                    <th className="px-6 py-3.5">Role</th>
                    <th className="px-6 py-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredMembers.map((member) => {
                    const self = member.id === user.id;
                    return (
                      <tr
                        key={member.id}
                        className="hover:bg-slate-50/80 transition-colors"
                      >
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <Avatar
                              name={member.name}
                              email={member.email}
                              size="md"
                            />
                            <div>
                              <span className="font-bold text-slate-900 block">
                                {member.name}
                              </span>
                              {self && (
                                <span className="text-[10px] text-indigo-600 font-semibold">
                                  (You)
                                </span>
                              )}
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 text-slate-600 font-mono text-[11px]">
                          {member.email}
                        </td>
                        <td className="px-6 py-4">
                          <RoleBadge role={member.role} />
                        </td>
                        <td className="px-6 py-4 text-right">
                          <div className="flex items-center justify-end gap-2">
                            <button
                              type="button"
                              disabled={self}
                              onClick={() =>
                                dispatch(
                                  changeUserRole({
                                    id: member.id,
                                    role:
                                      member.role === "ADMIN" ? "MEMBER" : "ADMIN",
                                  }),
                                )
                              }
                              className="btn btn-secondary text-[11px] py-1 px-2.5 disabled:opacity-30"
                              title={
                                self
                                  ? "Cannot change your own role"
                                  : `Switch to ${
                                      member.role === "ADMIN" ? "Member" : "Admin"
                                    }`
                              }
                            >
                              Make {member.role === "ADMIN" ? "Member" : "Admin"}
                            </button>

                            {!self && (
                              <button
                                type="button"
                                onClick={() => dispatch(deleteUser(member.id))}
                                className="btn btn-danger text-[11px] py-1 px-2"
                                title="Deactivate user account"
                              >
                                <TrashIcon size={14} />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Deleted Accounts Section */}
        {deleted.length > 0 && (
          <div className="glass-card overflow-hidden border-slate-200 bg-white shadow-xs">
            <div className="p-4 sm:p-5 border-b border-slate-100">
              <h2 className="font-heading text-sm font-bold text-slate-600 tracking-tight flex items-center gap-2">
                <TrashIcon size={16} className="text-slate-400" />
                <span>Deactivated Accounts ({deleted.length})</span>
              </h2>
            </div>

            <div className="divide-y divide-slate-100">
              {deleted.map((account) => (
                <div
                  key={account.id}
                  className="flex items-center justify-between p-4 px-6 hover:bg-slate-50 transition-colors"
                >
                  <div className="opacity-70 flex items-center gap-3">
                    <Avatar name={account.name} email={account.email} size="sm" />
                    <div>
                      <p className="text-xs font-semibold text-slate-700">
                        {account.name}
                      </p>
                      <p className="text-[11px] font-mono text-slate-400">
                        {account.email}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => dispatch(restoreUser(account.id))}
                    className="btn btn-secondary text-xs flex items-center gap-1.5"
                  >
                    <RotateCcwIcon size={14} />
                    <span>Restore Account</span>
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Create Member Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Issue New Member Account"
        description="Create credentials for a new team member to join this workspace."
      >
        <form onSubmit={handleCreateMember} className="space-y-4">
          <div>
            <label className="form-label">Full Name *</label>
            <input
              type="text"
              required
              minLength={1}
              maxLength={100}
              placeholder="e.g. Jane Doe"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="form-input"
              autoFocus
            />
          </div>

          <div>
            <label className="form-label">Email Address *</label>
            <input
              type="email"
              required
              placeholder="jane@company.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="form-input"
            />
          </div>

          <div>
            <label className="form-label">Temporary Password *</label>
            <input
              type="text"
              required
              minLength={8}
              placeholder="Min. 8 characters"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="form-input"
            />
            <p className="mt-1 text-[11px] text-slate-400">
              The member can use this password for their initial sign in.
            </p>
          </div>

          {formError && (
            <div className="flex items-center gap-2 rounded-lg bg-rose-50 border border-rose-200 p-3 text-xs text-rose-700">
              <AlertCircleIcon size={16} className="shrink-0 text-rose-600" />
              <span>{formError}</span>
            </div>
          )}

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setIsModalOpen(false)}
              className="btn btn-ghost text-xs"
              disabled={busy}
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={busy || !name.trim() || !email.trim() || !password.trim()}
              className="btn btn-primary text-xs"
            >
              {busy ? "Creating..." : "Create Account"}
            </button>
          </div>
        </form>
      </Modal>
    </AppShell>
  );
}
