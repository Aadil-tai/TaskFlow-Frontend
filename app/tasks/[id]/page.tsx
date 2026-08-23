"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { AppShell } from "@/components/app-shell";
import type { Priority } from "@/lib/types";
import {
  ChevronLeftIcon,
  CalendarIcon,
  MessageSquareIcon,
  HistoryIcon,
  EditIcon,
  CheckCircleIcon,
  AlertCircleIcon,
} from "@/components/icons";
import { PriorityBadge, StatusBadge } from "@/components/ui/badge";
import { Avatar } from "@/components/ui/avatar";
import { useAppDispatch, useAppSelector } from "@/store";
import { useRequireSession } from "@/store/hooks";
import { addComment, fetchComments } from "@/store/slices/commentsSlice";
import {
  fetchDeadlineHistory,
  fetchTask,
  updateTask,
} from "@/store/slices/tasksSlice";
import { fetchUsers } from "@/store/slices/usersSlice";

export default function TaskDetailPage() {
  const dispatch = useAppDispatch();
  const { user, initializing } = useRequireSession();
  const params = useParams<{ id: string }>();
  const taskId = typeof params.id === "string" ? params.id : "";

  const isAdmin = user?.role === "ADMIN";

  const task = useAppSelector((state) => state.tasks.current);
  const history = useAppSelector((state) => state.tasks.history);
  const comments = useAppSelector((state) =>
    taskId ? state.comments.byTask[taskId] ?? [] : [],
  );
  const members = useAppSelector((state) => state.users.active);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState<Priority>("MEDIUM");
  const [deadline, setDeadline] = useState("");
  const [assignedTo, setAssignedTo] = useState("");
  const [formError, setFormError] = useState<string | null>(null);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [busy, setBusy] = useState(false);
  const [commentBody, setCommentBody] = useState("");
  const [commentBusy, setCommentBusy] = useState(false);

  useEffect(() => {
    if (!user || !taskId) return;
    dispatch(fetchTask(taskId));
    dispatch(fetchDeadlineHistory(taskId));
    dispatch(fetchComments(taskId));
    if (isAdmin) dispatch(fetchUsers());
  }, [user, taskId, isAdmin, dispatch]);

  useEffect(() => {
    if (!task || task.id !== taskId) return;
    setTitle(task.title);
    setDescription(task.description ?? "");
    setPriority(task.priority);
    setAssignedTo(task.assignedTo ?? "");
    try {
      setDeadline(new Date(task.deadline).toISOString().slice(0, 16));
    } catch {
      setDeadline("");
    }
  }, [task, taskId]);

  async function handleSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setFormError(null);
    setSaveSuccess(false);

    try {
      await dispatch(
        updateTask({
          id: taskId,
          title: title.trim(),
          ...(description.trim() ? { description: description.trim() } : {}),
          priority,
          deadline: new Date(deadline).toISOString(),
          assignedTo,
        }),
      ).unwrap();
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3000);
      dispatch(fetchDeadlineHistory(taskId));
    } catch (err) {
      setFormError(err instanceof Error ? err.message : "Failed to update task.");
    } finally {
      setBusy(false);
    }
  }

  async function handleComment(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!commentBody.trim()) return;
    setCommentBusy(true);

    try {
      await dispatch(addComment({ taskId, content: commentBody.trim() })).unwrap();
      setCommentBody("");
      dispatch(fetchComments(taskId));
    } finally {
      setCommentBusy(false);
    }
  }

  if (initializing || !user) {
    return (
      <AppShell>
        <div className="flex flex-1 items-center justify-center py-32">
          <div className="flex flex-col items-center gap-3">
            <div className="h-8 w-8 animate-spin rounded-full border-2 border-indigo-600 border-t-transparent" />
            <span className="text-sm font-medium text-slate-500">Loading task...</span>
          </div>
        </div>
      </AppShell>
    );
  }

  const assignedMember = task?.assignedTo
    ? members.find((member) => member.id === task.assignedTo) ?? null
    : null;

  return (
    <AppShell>
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Breadcrumbs */}
        <div className="flex items-center gap-2 text-xs text-slate-500">
          <Link
            href={task ? `/projects/${task.projectId}` : "/projects"}
            className="flex items-center gap-1 hover:text-slate-900 transition-colors"
          >
            <ChevronLeftIcon size={14} />
            <span>Back to Project</span>
          </Link>
          <span>/</span>
          <span className="text-slate-900 font-semibold truncate max-w-sm">
            {task?.title || "Task"}
          </span>
        </div>

        {!task ? (
          <div className="glass-card flex flex-col items-center justify-center p-12 text-center">
            <AlertCircleIcon size={36} className="text-rose-600 mb-3" />
            <h2 className="text-lg font-bold text-slate-900">Task Not Found</h2>
            <p className="mt-1 text-sm text-slate-500">
              This task could not be loaded or may have been removed.
            </p>
            <Link href="/projects" className="btn btn-secondary mt-6 text-xs">
              Back to Projects
            </Link>
          </div>
        ) : (
          <>
            {/* Task Header Banner */}
            <div className="glass-card p-6 sm:p-8 space-y-4 bg-white border-slate-200 shadow-xs">
              <div className="flex flex-wrap items-center gap-2">
                <StatusBadge status={task.status} />
                <PriorityBadge priority={task.priority} />
                <div className="flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium bg-slate-100 text-slate-700 border border-slate-200">
                  <CalendarIcon size={12} />
                  <span>
                    Due:{" "}
                    {new Date(task.deadline).toLocaleDateString(undefined, {
                      year: "numeric",
                      month: "short",
                      day: "numeric",
                    })}
                  </span>
                </div>
              </div>

              <h1 className="font-heading text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
                {task.title}
              </h1>

              {assignedMember && (
                <div className="flex items-center gap-2 pt-2">
                  <span className="text-xs text-slate-500">Assigned to:</span>
                  <div className="flex items-center gap-2">
                    <Avatar
                      name={assignedMember.name}
                      email={assignedMember.email}
                      size="sm"
                    />
                    <span className="text-xs font-semibold text-slate-900">
                      {assignedMember.name}
                    </span>
                    <span className="text-[11px] text-slate-500">
                      ({assignedMember.email})
                    </span>
                  </div>
                </div>
              )}
            </div>

            {/* 2-Column Split: Details/Comments/Timeline on Left, Admin Edit & Meta on Right */}
            <div className="grid gap-6 lg:grid-cols-3">
              {/* Left Column: Description + History + Comments */}
              <div className="lg:col-span-2 space-y-6">
                {/* Description Card */}
                <div className="glass-card p-6 space-y-3 bg-white border-slate-200">
                  <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    Description
                  </h2>
                  {task.description ? (
                    <p className="text-sm text-slate-800 whitespace-pre-wrap leading-relaxed">
                      {task.description}
                    </p>
                  ) : (
                    <p className="text-sm text-slate-400 italic">
                      No detailed description provided for this task.
                    </p>
                  )}
                </div>

                {/* Deadline Change History Timeline */}
                <div className="glass-card p-6 space-y-4 bg-white border-slate-200">
                  <div className="flex items-center gap-2">
                    <HistoryIcon size={18} className="text-indigo-600" />
                    <h2 className="text-xs font-bold uppercase tracking-wider text-slate-700">
                      Deadline Audit History
                    </h2>
                  </div>

                  {history.length === 0 ? (
                    <p className="text-xs text-slate-400 italic">
                      No deadline adjustments recorded.
                    </p>
                  ) : (
                    <ol className="relative border-l border-slate-200 ml-3 space-y-4 pt-1">
                      {history.map((entry) => (
                        <li key={entry.id} className="ml-4 space-y-1">
                          <span className="absolute -left-1.5 mt-1.5 h-3 w-3 rounded-full border-2 border-white bg-indigo-600 shadow-2xs" />
                          <div className="flex flex-wrap items-center gap-2 text-xs">
                            <span className="text-slate-500">Changed:</span>
                            <span className="line-through text-rose-600">
                              {new Date(entry.oldDeadline).toLocaleDateString()}
                            </span>
                            <span className="text-slate-400">→</span>
                            <span className="font-bold text-emerald-600">
                              {new Date(entry.newDeadline).toLocaleDateString()}
                            </span>
                          </div>
                          <span className="block text-[11px] text-slate-400">
                            {new Date(entry.changedAt).toLocaleString()}
                          </span>
                        </li>
                      ))}
                    </ol>
                  )}
                </div>

                {/* Comments & Discussion */}
                <div className="glass-card p-6 space-y-6 bg-white border-slate-200">
                  <div className="flex items-center gap-2">
                    <MessageSquareIcon size={18} className="text-indigo-600" />
                    <h2 className="text-xs font-bold uppercase tracking-wider text-slate-700">
                      Comments & Activity ({comments.length})
                    </h2>
                  </div>

                  {/* Comments Thread */}
                  <div className="space-y-4">
                    {comments.length === 0 ? (
                      <p className="text-xs text-slate-400 italic py-2">
                        No comments posted yet. Start the conversation below.
                      </p>
                    ) : (
                      comments.map((comment) => (
                        <div
                          key={comment.id}
                          className="flex items-start gap-3 p-4 rounded-xl bg-slate-50 border border-slate-200"
                        >
                          <Avatar
                            name={comment.user?.name}
                            email={comment.user?.email}
                            size="sm"
                          />
                          <div className="flex-1 space-y-1 min-w-0">
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-xs font-bold text-slate-900 truncate">
                                {comment.user?.name || "Team Member"}
                              </span>
                              <span className="text-[11px] text-slate-400 shrink-0">
                                {new Date(comment.createdAt).toLocaleTimeString([], {
                                  hour: "2-digit",
                                  minute: "2-digit",
                                  month: "short",
                                  day: "numeric",
                                })}
                              </span>
                            </div>
                            <p className="text-xs text-slate-700 whitespace-pre-wrap leading-relaxed">
                              {comment.content}
                            </p>
                          </div>
                        </div>
                      ))
                    )}
                  </div>

                  {/* Add Comment Form */}
                  <form onSubmit={handleComment} className="space-y-3 pt-4 border-t border-slate-100">
                    <div className="flex items-start gap-3">
                      <Avatar name={user.name} email={user.email} size="sm" />
                      <div className="flex-1 space-y-2">
                        <textarea
                          rows={2}
                          value={commentBody}
                          onChange={(e) => setCommentBody(e.target.value)}
                          placeholder="Write a comment or status update..."
                          className="form-textarea text-xs"
                          maxLength={2000}
                          required
                        />
                        <div className="flex justify-end">
                          <button
                            type="submit"
                            disabled={commentBusy || !commentBody.trim()}
                            className="btn btn-primary text-xs"
                          >
                            {commentBusy ? "Posting..." : "Post Comment"}
                          </button>
                        </div>
                      </div>
                    </div>
                  </form>
                </div>
              </div>

              {/* Right Column: Admin Edit Form or Metadata Summary */}
              <div className="space-y-6">
                {isAdmin ? (
                  <div className="glass-card p-6 space-y-5 bg-white border-indigo-200 shadow-md">
                    <div className="flex items-center gap-2">
                      <EditIcon size={18} className="text-indigo-600" />
                      <h2 className="text-sm font-bold text-slate-900 tracking-tight">
                        Edit Task Details
                      </h2>
                    </div>

                    <form onSubmit={handleSave} className="space-y-4">
                      <div>
                        <label className="form-label">Task Title</label>
                        <input
                          type="text"
                          required
                          minLength={1}
                          maxLength={200}
                          value={title}
                          onChange={(e) => setTitle(e.target.value)}
                          className="form-input text-xs"
                        />
                      </div>

                      <div>
                        <label className="form-label">Description</label>
                        <textarea
                          rows={4}
                          maxLength={5000}
                          value={description}
                          onChange={(e) => setDescription(e.target.value)}
                          className="form-textarea text-xs"
                        />
                      </div>

                      <div>
                        <label className="form-label">Priority</label>
                        <div className="flex items-center gap-1.5 bg-slate-100 p-1 rounded-lg border border-slate-200">
                          {(["LOW", "MEDIUM", "HIGH"] as const).map((p) => (
                            <button
                              key={p}
                              type="button"
                              onClick={() => setPriority(p)}
                              className={`flex-1 py-1 px-2 text-[11px] font-semibold rounded-md transition-all ${
                                priority === p
                                  ? p === "HIGH"
                                    ? "bg-rose-600 text-white shadow-2xs"
                                    : p === "MEDIUM"
                                      ? "bg-amber-500 text-white shadow-2xs"
                                      : "bg-emerald-600 text-white shadow-2xs"
                                  : "text-slate-600 hover:text-slate-900"
                              }`}
                            >
                              {p}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div>
                        <label className="form-label">Deadline</label>
                        <input
                          type="datetime-local"
                          required
                          value={deadline}
                          onChange={(e) => setDeadline(e.target.value)}
                          className="form-input text-xs"
                        />
                      </div>

                      <div>
                        <label className="form-label">Assignee</label>
                        <select
                          value={assignedTo}
                          onChange={(e) => setAssignedTo(e.target.value)}
                          className="form-select text-xs"
                        >
                          <option value="">Unassigned</option>
                          {members.map((m) => (
                            <option key={m.id} value={m.id}>
                              {m.name} ({m.email})
                            </option>
                          ))}
                        </select>
                      </div>

                      {formError && (
                        <div className="flex items-center gap-2 rounded-lg bg-rose-50 border border-rose-200 p-3 text-xs text-rose-700">
                          <AlertCircleIcon size={16} className="shrink-0 text-rose-600" />
                          <span>{formError}</span>
                        </div>
                      )}

                      {saveSuccess && (
                        <div className="flex items-center gap-2 rounded-lg bg-emerald-50 border border-emerald-200 p-3 text-xs text-emerald-700 animate-fade-in">
                          <CheckCircleIcon size={16} className="shrink-0 text-emerald-600" />
                          <span>Changes saved successfully!</span>
                        </div>
                      )}

                      <button
                        type="submit"
                        disabled={busy}
                        className="btn btn-primary w-full text-xs"
                      >
                        {busy ? "Saving..." : "Save Changes"}
                      </button>
                    </form>
                  </div>
                ) : (
                  <div className="glass-card p-6 space-y-4 bg-white border-slate-200">
                    <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                      Task Information
                    </h2>
                    <div className="space-y-3 text-xs">
                      <div>
                        <span className="text-slate-400 block">Created</span>
                        <span className="text-slate-800 font-medium">
                          {new Date(task.createdAt).toLocaleString()}
                        </span>
                      </div>
                      <div>
                        <span className="text-slate-400 block">Status</span>
                        <div className="mt-1">
                          <StatusBadge status={task.status} />
                        </div>
                      </div>
                      <div>
                        <span className="text-slate-400 block">Priority</span>
                        <div className="mt-1">
                          <PriorityBadge priority={task.priority} />
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </>
        )}
      </div>
    </AppShell>
  );
}
