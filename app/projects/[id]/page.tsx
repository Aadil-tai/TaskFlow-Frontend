"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { AppShell } from "@/components/app-shell";
import { SegmentedBar } from "@/components/segmented-bar";
import { TaskBoard } from "@/components/task-board";
import {
  ChevronLeftIcon,
  FolderIcon,
  AlertCircleIcon,
  MessageSquareIcon,
} from "@/components/icons";
import { Avatar } from "@/components/ui/avatar";
import { useAppDispatch, useAppSelector } from "@/store";
import { useRequireSession } from "@/store/hooks";
import { addProjectMember, fetchProject, fetchProjectMembers } from "@/store/slices/projectsSlice";
import { createProjectMessage, fetchProjectMessages, messageReceived } from "@/store/slices/messagesSlice";
import { getAccessToken } from "@/lib/api";
import { getSocket } from "@/lib/socket";
import { fetchUsers } from "@/store/slices/usersSlice";
import type { ProjectMessage } from "@/lib/types";

export default function ProjectDetailPage() {
  const dispatch = useAppDispatch();
  const { user, initializing } = useRequireSession();
  const params = useParams<{ id: string }>();
  const projectId = typeof params.id === "string" ? params.id : "";

  const project = useAppSelector((state) => state.projects.current);
  const status = useAppSelector((state) => state.projects.status);
  const projectMembers = useAppSelector((state) => state.projects.members);

  const users = useAppSelector((s)=>s.users.active);
  const messages = useAppSelector((state) => (projectId ? state.messages.byProject[projectId] ?? [] : []));

  const[memberId,setMemberId] = useState("")
  const[memberMsg,setMemberMsg] = useState<string | null>(null);
  const [memberBusy,setMemberBusy] = useState(false);
  const [messageBody, setMessageBody] = useState("");
  const [messageBusy, setMessageBusy] = useState(false);

  useEffect(() => {
    if (!user || !projectId) return;
    dispatch(fetchProject(projectId));
    dispatch(fetchProjectMembers(projectId));
    dispatch(fetchProjectMessages(projectId));
  }, [user, projectId, dispatch]);

  useEffect(()=>{
    if(user?.role === "ADMIN") dispatch(fetchUsers());
  },[user,dispatch])

  useEffect(() => {
    if (!user || !projectId) return;
    const socket = getSocket();
    socket.auth = { token: getAccessToken() };
    socket.connect();
    socket.emit("joinProject", projectId);
    const onMessage = (msg: ProjectMessage) => { dispatch(messageReceived(msg)); };
    socket.on("project:message", onMessage);
    return () => {
      socket.off("project:message", onMessage);
      socket.disconnect();
    };
  }, [user, projectId, dispatch]);

  async function handleAddMember(e: FormEvent) {
    e.preventDefault();
    if (!memberId || !projectId) return;
    setMemberBusy(true);
    setMemberMsg(null);
    try {
      await dispatch(addProjectMember({ projectId, userId: memberId })).unwrap();
      setMemberMsg("Member added");
      setMemberId("");
      dispatch(fetchProjectMembers(projectId));
    } catch (err) {
      setMemberMsg(err instanceof Error ? err.message : "Failed to add member");
    } finally {
      setMemberBusy(false);
    }
  }

  async function handleSendMessage(e: FormEvent) {
    e.preventDefault();
    if (!messageBody.trim() || !projectId) return;
    setMessageBusy(true);
    try {
      await dispatch(createProjectMessage({ projectId, content: messageBody.trim() })).unwrap();
      setMessageBody("");
      dispatch(fetchProjectMessages(projectId));
    } finally {
      setMessageBusy(false);
    }
  }
  if (initializing || !user) {
    return (
      <AppShell>
        <div className="flex flex-1 items-center justify-center py-32">
          <div className="flex flex-col items-center gap-3">
            <div className="h-8 w-8 animate-spin rounded-full border-2 border-indigo-600 border-t-transparent" />
            <span className="text-sm font-medium text-slate-500">Loading project...</span>
          </div>
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell>
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Top Breadcrumb navigation */}
        <div className="flex items-center gap-2 text-xs text-slate-500">
          <Link
            href="/projects"
            className="flex items-center gap-1 hover:text-slate-900 transition-colors"
          >
            <ChevronLeftIcon size={14} />
            <span>Projects</span>
          </Link>
          <span>/</span>
          <span className="text-slate-900 font-semibold truncate max-w-xs">
            {project?.name || "Project Details"}
          </span>
        </div>

        {!project ? (
          status === "failed" ? (
            <div className="glass-card flex flex-col items-center justify-center p-12 text-center">
              <AlertCircleIcon size={36} className="text-rose-600 mb-3" />
              <h2 className="text-lg font-bold text-slate-900">Project Not Found</h2>
              <p className="mt-1 text-sm text-slate-500">
                This project may have been deleted or you do not have permission to view it.
              </p>
              <Link href="/projects" className="btn btn-secondary mt-6 text-xs">
                Back to Workspace
              </Link>
            </div>
          ) : (
            <div className="flex flex-1 items-center justify-center py-20">
              <div className="h-8 w-8 animate-spin rounded-full border-2 border-indigo-600 border-t-transparent" />
            </div>
          )
        ) : (
          <>
            {/* Project Hero Header Card */}
            <div className="glass-card p-6 sm:p-8 space-y-6 bg-white border-slate-200">
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <span className="p-1.5 rounded-lg bg-indigo-50 text-indigo-600 border border-indigo-200">
                      <FolderIcon size={16} />
                    </span>
                    <span className="text-xs font-semibold uppercase tracking-wider text-indigo-600">
                      Active Project
                    </span>
                  </div>
                  <h1 className="font-heading text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
                    {project.name}
                  </h1>
                  {project.description && (
                    <p className="text-sm text-slate-600 max-w-2xl leading-relaxed">
                      {project.description}
                    </p>
                  )}
                </div>

                {/* Progress Metric Box */}
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 bg-slate-50 p-4 rounded-xl border border-slate-200 lg:min-w-[320px]">
                  <div className="flex-1 space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-slate-500 font-medium">Overall Progress</span>
                      <span className="text-sm font-bold text-slate-900">
                        {project.progress.progressPercentage}%
                      </span>
                    </div>
                    <SegmentedBar
                      value={project.progress.progressPercentage}
                      tone={
                        project.progress.progressPercentage === 100
                          ? "good"
                          : "indigo"
                      }
                    />
                    <div className="flex items-center justify-between text-[11px] text-slate-500 pt-1">
                      <span>{project.progress.totalTasks} Tasks</span>
                      <span>{project.progress.inProgressTasks} Active</span>
                      <span className="text-emerald-600 font-semibold">
                        {project.progress.completedTasks} Done
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {user.role === "ADMIN" && project.createdBy === user.id && (
              <div className="glass-card p-4 sm:p-5 bg-white border-slate-200 space-y-3">
                <form onSubmit={handleAddMember} className="flex flex-col gap-3 sm:flex-row sm:items-end">
                  <div className="flex-1">
                    <label className="form-label">Add Project Member</label>
                    <select
                      value={memberId}
                      onChange={(e) => setMemberId(e.target.value)}
                      className="form-select text-xs"
                    >
                      <option value="">Select a user</option>
                      {users.map((u) => (
                        <option key={u.id} value={u.id}>
                          {u.name} ({u.email})
                        </option>
                      ))}
                    </select>
                  </div>
                  <button type="submit" disabled={memberBusy || !memberId} className="btn btn-primary text-xs">
                    {memberBusy ? "Adding..." : "Add Member"}
                  </button>
                </form>
                {memberMsg && <p className="text-xs text-slate-600">{memberMsg}</p>}
                <div>
                  <p className="text-xs font-medium text-slate-700">Current members</p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {projectMembers.length === 0 ? (
                      <span className="text-[11px] text-slate-400">No members added yet.</span>
                    ) : (
                      projectMembers.map((m) => (
                        <span key={m.id} className="rounded-full border border-slate-200 bg-slate-50 px-2 py-1 text-[11px] text-slate-700">
                          {m.user.name} ({m.user.email})
                        </span>
                      ))
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Interactive Kanban Board */}
            <div className="pt-2">
              <TaskBoard projectId={projectId} isAdmin={user.role === "ADMIN"} />
            </div>

            <div className="glass-card p-6 space-y-4 bg-white border-slate-200">
              <div className="flex items-center gap-2">
                <MessageSquareIcon size={18} className="text-indigo-600" />
                <h2 className="text-xs font-bold uppercase tracking-wider text-slate-700">
                  Project Chat ({messages.length})
                </h2>
              </div>

              <div className="space-y-3 max-h-80 overflow-y-auto pr-1">
                {messages.length === 0 ? (
                  <p className="text-xs text-slate-400 italic">No messages yet. Start the conversation.</p>
                ) : (
                  messages.map((msg) => (
                    <div key={msg.id} className="flex items-start gap-3 p-3 rounded-xl bg-slate-50 border border-slate-200">
                      <Avatar name={msg.user?.name} email={msg.user?.email} size="sm" />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-bold text-slate-900 truncate">{msg.user?.name || "Member"}</span>
                          <span className="text-[11px] text-slate-400 shrink-0">
                            {new Date(msg.createdAt).toLocaleString()}
                          </span>
                        </div>
                        <p className="mt-1 text-xs text-slate-700 whitespace-pre-wrap">{msg.content}</p>
                      </div>
                    </div>
                  ))
                )}
              </div>

              <form onSubmit={handleSendMessage} className="flex flex-col gap-3 sm:flex-row">
                <input
                  type="text"
                  value={messageBody}
                  onChange={(e) => setMessageBody(e.target.value)}
                  placeholder="Write a message..."
                  className="form-input text-xs flex-1"
                  maxLength={5000}
                  required
                />
                <button type="submit" disabled={messageBusy || !messageBody.trim()} className="btn btn-primary text-xs">
                  {messageBusy ? "Sending..." : "Send"}
                </button>
              </form>
            </div>
          </>
        )}
      </div>
    </AppShell>
  );
}
