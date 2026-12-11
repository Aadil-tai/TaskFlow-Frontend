"use client";

import Link from "next/link";
import { useEffect, useState, useMemo, type FormEvent } from "react";
import { useAppDispatch, useAppSelector } from "@/store";
import {
  createTask,
  deleteTask,
  fetchTasks,
  updateTaskStatus,
} from "@/store/slices/tasksSlice";
import { fetchUsers } from "@/store/slices/usersSlice";
import type { Priority, Status, Task } from "@/lib/types";
import { PlusIcon, CalendarIcon, TrashIcon, AlertCircleIcon } from "@/components/icons";
import { Modal } from "@/components/ui/modal";
import { PriorityBadge } from "@/components/ui/badge";
import { Avatar } from "@/components/ui/avatar";
import { DragDropContext, Droppable, Draggable, type DropResult } from "@hello-pangea/dnd";

const STATUS_COLUMNS: {
  status: Status;
  label: string;
  dotColor: string;
}[] = [
  {
    status: "TODO",
    label: "To Do",
    dotColor: "bg-slate-400",
  },
  {
    status: "IN_PROGRESS",
    label: "In Progress",
    dotColor: "bg-indigo-500",
  },
  {
    status: "DONE",
    label: "Done",
    dotColor: "bg-emerald-500",
  },
];

const STATUS_SEQUENCE: Status[] = ["TODO", "IN_PROGRESS", "DONE"];

function formatDueDate(deadlineStr: string) {
  const deadline = new Date(deadlineStr);
  const now = new Date();
  const isOverdue = deadline.getTime() < now.getTime();
  const isToday =
    deadline.getFullYear() === now.getFullYear() &&
    deadline.getMonth() === now.getMonth() &&
    deadline.getDate() === now.getDate();

  const formatted = deadline.toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
  });

  return { formatted, isOverdue, isToday };
}

export function TaskBoard({
  projectId,
  isAdmin,
}: {
  projectId: string;
  isAdmin: boolean;
}) {
  const dispatch = useAppDispatch();
  const tasks = useAppSelector((state) =>
    projectId ? state.tasks.byProject[projectId] ?? [] : [],
  );
  const tasksStatus = useAppSelector((state) => state.tasks.status);
  const members = useAppSelector((state) => state.users.active);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalDefaultStatus, setModalDefaultStatus] = useState<Status>("TODO");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState<Priority>("MEDIUM");
  const [deadline, setDeadline] = useState("");
  const [assignedTo, setAssignedTo] = useState("");
  const [formError, setFormError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [searchFilter, setSearchFilter] = useState("");
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  useEffect(() => {
    if (!projectId) return;
    dispatch(fetchTasks(projectId));
    if (isAdmin) {
      dispatch(fetchUsers());
    }
  }, [projectId, isAdmin, dispatch]);

  // Member map for quick lookup
  const memberMap = useMemo(() => {
    const map = new Map<string, { name: string; email: string }>();
    for (const m of members) {
      map.set(m.id, { name: m.name, email: m.email });
    }
    return map;
  }, [members]);

  const filteredTasks = useMemo(() => {
    if (!searchFilter.trim()) return tasks;
    return tasks.filter((t) =>
      t.title.toLowerCase().includes(searchFilter.toLowerCase()) ||
      (t.description && t.description.toLowerCase().includes(searchFilter.toLowerCase())),
    );
  }, [tasks, searchFilter]);

  function openCreateModal(defaultStatus: Status = "TODO") {
    setModalDefaultStatus(defaultStatus);
    setTitle("");
    setDescription("");
    setPriority("MEDIUM");
    // Default deadline to 7 days from now formatted for datetime-local
    const defaultDate = new Date();
    defaultDate.setDate(defaultDate.getDate() + 7);
    defaultDate.setMinutes(0, 0, 0);
    setDeadline(defaultDate.toISOString().slice(0, 16));
    setAssignedTo("");
    setFormError(null);
    setIsModalOpen(true);
  }

  async function handleCreateTask(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setFormError(null);

    try {
      await dispatch(
        createTask({
          projectId,
          title: title.trim(),
          ...(description.trim() ? { description: description.trim() } : {}),
          priority,
          deadline: new Date(deadline).toISOString(),
          ...(assignedTo ? { assignedTo } : {}),
        }),
      ).unwrap();
      setIsModalOpen(false);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : "Failed to create task.");
    } finally {
      setBusy(false);
    }
  }

  function onDragEnd(result: DropResult) {
    const { destination, source, draggableId } = result;

    if (!destination) return;
    if (
      destination.droppableId === source.droppableId &&
      destination.index === source.index
    ) {
      return;
    }

    const newStatus = destination.droppableId as Status;
    dispatch(updateTaskStatus({ id: draggableId, status: newStatus }));
  }

  if (!isMounted) return null;

  return (
    <div className="space-y-6">
      {/* Board Controls Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-2 w-full sm:w-auto">
          <input
            type="text"
            placeholder="Filter tasks by name..."
            value={searchFilter}
            onChange={(e) => setSearchFilter(e.target.value)}
            className="form-input text-xs sm:w-64"
          />
        </div>

        {isAdmin && (
          <button
            type="button"
            onClick={() => openCreateModal("TODO")}
            className="btn btn-primary text-xs w-full sm:w-auto"
          >
            <PlusIcon size={16} />
            <span>Add New Task</span>
          </button>
        )}
      </div>

      {tasksStatus === "failed" && (
        <div className="flex items-center gap-2 rounded-lg bg-rose-50 border border-rose-200 p-3 text-xs text-rose-700">
          <AlertCircleIcon size={16} className="shrink-0 text-rose-600" />
          <span>Could not load tasks for this project. Please refresh the page.</span>
        </div>
      )}

      {/* Kanban 3-Column Grid */}
      <DragDropContext onDragEnd={onDragEnd}>
        <div className="grid gap-6 lg:grid-cols-3 items-start">
          {STATUS_COLUMNS.map((column) => {
            const colTasks = filteredTasks.filter((t) => t.status === column.status);

            return (
              <div
                key={column.status}
                className="flex flex-col rounded-2xl bg-slate-100/70 border border-slate-200 p-4 min-h-[500px]"
              >
                {/* Column Header */}
                <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-200">
                  <div className="flex items-center gap-2.5">
                    <span className={`w-2.5 h-2.5 rounded-full ${column.dotColor}`} />
                    <h3 className="font-heading text-sm font-bold text-slate-900 tracking-tight">
                      {column.label}
                    </h3>
                    <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-white text-slate-700 border border-slate-200 shadow-2xs">
                      {colTasks.length}
                    </span>
                  </div>

                  {isAdmin && (
                    <button
                      type="button"
                      onClick={() => openCreateModal(column.status)}
                      className="p-1 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-white transition-colors"
                      title={`Add task to ${column.label}`}
                      aria-label={`Add task to ${column.label}`}
                    >
                      <PlusIcon size={16} />
                    </button>
                  )}
                </div>

                {/* Tasks List */}
                <Droppable droppableId={column.status}>
                  {(provided, snapshot) => (
                    <div
                      {...provided.droppableProps}
                      ref={provided.innerRef}
                      className={`flex flex-col gap-3 flex-1 rounded-xl transition-colors min-h-[150px] ${
                        snapshot.isDraggingOver ? "bg-indigo-50/50" : ""
                      }`}
                    >
                      {colTasks.length === 0 && !snapshot.isDraggingOver ? (
                        <div className="flex flex-1 flex-col items-center justify-center p-6 border-2 border-dashed border-slate-200 rounded-xl text-center">
                          <span className="text-xs text-slate-400">No tasks in this column</span>
                          {isAdmin && (
                            <button
                              type="button"
                              onClick={() => openCreateModal(column.status)}
                              className="mt-2 text-xs font-semibold text-indigo-600 hover:text-indigo-700"
                            >
                              + Create a task
                            </button>
                          )}
                        </div>
                      ) : (
                        colTasks.map((task, index) => {
                          const dueInfo = formatDueDate(task.deadline);
                          const assignedUser = task.assignedTo
                            ? memberMap.get(task.assignedTo)
                            : null;

                          return (
                            <Draggable key={task.id} draggableId={task.id} index={index}>
                              {(provided, snapshot) => (
                                <div
                                  ref={provided.innerRef}
                                  {...provided.draggableProps}
                                  {...provided.dragHandleProps}
                                  className={`glass-card p-4 rounded-xl space-y-3 bg-white border-slate-200 shadow-xs transition-shadow ${
                                    snapshot.isDragging ? "shadow-xl ring-2 ring-indigo-500/50 rotate-2" : "glass-card-hover"
                                  }`}
                                  style={{
                                    ...provided.draggableProps.style,
                                  }}
                                >
                                  {/* Top row: Priority badge & Due date */}
                                  <div className="flex items-center justify-between gap-2">
                                    <PriorityBadge priority={task.priority} />

                                    <div
                                      className={`flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded-md ${
                                        task.status === "DONE"
                                          ? "text-slate-500 bg-slate-100"
                                          : dueInfo.isOverdue
                                            ? "text-rose-700 bg-rose-50 border border-rose-200 font-semibold"
                                            : dueInfo.isToday
                                              ? "text-amber-700 bg-amber-50 border border-amber-200 font-semibold"
                                              : "text-slate-600 bg-slate-100"
                                      }`}
                                      title={`Due ${new Date(task.deadline).toLocaleString()}`}
                                    >
                                      <CalendarIcon size={12} />
                                      <span>{dueInfo.formatted}</span>
                                      {dueInfo.isOverdue && task.status !== "DONE" && (
                                        <span className="text-[10px] uppercase font-bold text-rose-600">
                                          !
                                        </span>
                                      )}
                                    </div>
                                  </div>

                                  {/* Title link */}
                                  <Link
                                    href={`/tasks/${task.id}`}
                                    className="block font-heading text-sm font-bold text-slate-900 hover:text-indigo-600 transition-colors leading-snug line-clamp-2"
                                  >
                                    {task.title}
                                  </Link>

                                  {/* Description snippet if present */}
                                  {task.description && (
                                    <p className="text-xs text-slate-500 line-clamp-2">
                                      {task.description}
                                    </p>
                                  )}

                                  {/* Footer: Assignee avatar & Quick status shift buttons */}
                                  <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                                    {/* Assignee info */}
                                    <div className="flex items-center gap-2">
                                      {assignedUser ? (
                                        <div
                                          className="flex items-center gap-1.5"
                                          title={`Assigned to ${assignedUser.name}`}
                                        >
                                          <Avatar
                                            name={assignedUser.name}
                                            email={assignedUser.email}
                                            size="sm"
                                          />
                                          <span className="text-[11px] text-slate-600 font-medium truncate max-w-[90px]">
                                            {assignedUser.name.split(" ")[0]}
                                          </span>
                                        </div>
                                      ) : (
                                        <span className="text-[11px] text-slate-400 italic">
                                          Unassigned
                                        </span>
                                      )}
                                    </div>

                                    {/* Navigation & Admin Actions */}
                                    <div className="flex items-center gap-1">
                                      {isAdmin && (
                                        <button
                                          type="button"
                                          onClick={(e) => {
                                            e.preventDefault();
                                            dispatch(deleteTask(task.id));
                                          }}
                                          className="p-1 rounded-md text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                                          title="Delete task"
                                          aria-label="Delete task"
                                        >
                                          <TrashIcon size={14} />
                                        </button>
                                      )}
                                    </div>
                                  </div>
                                </div>
                              )}
                            </Draggable>
                          );
                        })
                      )}
                      {provided.placeholder}
                    </div>
                  )}
                </Droppable>
              </div>
            );
          })}
        </div>
      </DragDropContext>

      {/* New Task Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Create New Task"
        description="Add a task to the project board with priority, deadline, and assignee."
      >
        <form onSubmit={handleCreateTask} className="space-y-4">
          <div>
            <label className="form-label">Task Title *</label>
            <input
              type="text"
              required
              minLength={1}
              maxLength={200}
              placeholder="e.g. Implement user authentication API"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="form-input"
              autoFocus
            />
          </div>

          <div>
            <label className="form-label">Description (Optional)</label>
            <textarea
              rows={3}
              maxLength={5000}
              placeholder="Task details, requirements, acceptance criteria..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="form-textarea"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="form-label">Priority</label>
              <div className="flex items-center gap-2 bg-slate-100 p-1 rounded-lg border border-slate-200">
                {(["LOW", "MEDIUM", "HIGH"] as const).map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => setPriority(p)}
                    className={`flex-1 py-1 px-2 text-xs font-semibold rounded-md transition-all ${
                      priority === p
                        ? p === "HIGH"
                          ? "bg-rose-600 text-white shadow-xs"
                          : p === "MEDIUM"
                            ? "bg-amber-500 text-white shadow-xs"
                            : "bg-emerald-600 text-white shadow-xs"
                        : "text-slate-600 hover:text-slate-900"
                    }`}
                  >
                    {p}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="form-label">Deadline *</label>
              <input
                type="datetime-local"
                required
                value={deadline}
                onChange={(e) => setDeadline(e.target.value)}
                className="form-input text-xs"
              />
            </div>
          </div>

          <div>
            <label className="form-label">Assignee</label>
            <select
              value={assignedTo}
              onChange={(e) => setAssignedTo(e.target.value)}
              className="form-select text-xs"
            >
              <option value="">Unassigned (Open task)</option>
              {members.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name} ({m.email})
                </option>
              ))}
            </select>
            <p className="mt-1 text-[11px] text-slate-400">
              User must be added to project to see this task.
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
              disabled={busy || !title.trim()}
              className="btn btn-primary text-xs"
            >
              {busy ? "Creating..." : "Create Task"}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
