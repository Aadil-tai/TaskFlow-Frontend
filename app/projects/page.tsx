"use client";

import Link from "next/link";
import { useEffect, useState, useMemo, type FormEvent } from "react";
import { AppShell } from "@/components/app-shell";
import { SegmentedBar } from "@/components/segmented-bar";
import {
  FolderIcon,
  PlusIcon,
  SearchIcon,
  CheckCircleIcon,
  ClockIcon,
  TrendingUpIcon,
  ArrowRightIcon,
  LayersIcon,
  AlertCircleIcon,
} from "@/components/icons";
import { Modal } from "@/components/ui/modal";
import { StatCard } from "@/components/ui/stat-card";
import { useAppDispatch, useAppSelector } from "@/store";
import { useRequireSession } from "@/store/hooks";
import { createProject, fetchDashboard } from "@/store/slices/projectsSlice";

function formatDate(value: string) {
  return new Date(value).toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export default function ProjectsPage() {
  const dispatch = useAppDispatch();
  const { user, initializing } = useRequireSession();
  const isAdmin = user?.role === "ADMIN";

  const { dashboard: projects, status, error: loadError } = useAppSelector(
    (state) => state.projects,
  );

  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [filterProgress, setFilterProgress] = useState<"all" | "active" | "completed">("all");
  const [formError, setFormError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!user) return;
    dispatch(fetchDashboard());
  }, [user, dispatch]);

  // Aggregate metrics
  const metrics = useMemo(() => {
    const totalProjects = projects.length;
    let totalTasks = 0;
    let inProgressTasks = 0;
    let completedTasks = 0;

    for (const p of projects) {
      totalTasks += p.progress.totalTasks;
      inProgressTasks += p.progress.inProgressTasks;
      completedTasks += p.progress.completedTasks;
    }

    const completionRate =
      totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

    return { totalProjects, totalTasks, inProgressTasks, completedTasks, completionRate };
  }, [projects]);

  // Filtered projects
  const filteredProjects = useMemo(() => {
    return projects.filter((p) => {
      const matchesSearch =
        p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (p.description && p.description.toLowerCase().includes(searchQuery.toLowerCase()));

      if (!matchesSearch) return false;

      if (filterProgress === "completed") {
        return p.progress.progressPercentage === 100;
      }
      if (filterProgress === "active") {
        return p.progress.progressPercentage < 100;
      }
      return true;
    });
  }, [projects, searchQuery, filterProgress]);

  async function handleCreateProject(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setFormError(null);

    try {
      await dispatch(
        createProject({
          name: name.trim(),
          ...(description.trim() ? { description: description.trim() } : {}),
        }),
      ).unwrap();
      setName("");
      setDescription("");
      setIsCreateModalOpen(false);
      dispatch(fetchDashboard());
    } catch (err) {
      setFormError(err instanceof Error ? err.message : "Failed to create project.");
    } finally {
      setBusy(false);
    }
  }

  if (initializing || !user || (status === "loading" && projects.length === 0)) {
    return (
      <AppShell>
        <div className="flex flex-1 items-center justify-center py-32">
          <div className="flex flex-col items-center gap-3">
            <div className="h-8 w-8 animate-spin rounded-full border-2 border-indigo-500 border-t-transparent" />
            <span className="text-sm font-medium text-slate-400">Loading workspace...</span>
          </div>
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell
      headerAction={
        isAdmin ? (
          <button
            type="button"
            onClick={() => {
              setIsCreateModalOpen(true);
              setFormError(null);
            }}
            className="btn btn-primary"
          >
            <PlusIcon size={16} />
            <span className="hidden sm:inline">New Project</span>
          </button>
        ) : undefined
      }
    >
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Welcome & Overview Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="font-heading text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
              Projects Dashboard
            </h1>
            <p className="text-sm text-slate-400 mt-1">
              Overview of all active projects, deadlines, and task completions.
            </p>
          </div>

          {isAdmin && (
            <button
              type="button"
              onClick={() => {
                setIsCreateModalOpen(true);
                setFormError(null);
              }}
              className="btn btn-primary self-start sm:self-auto shadow-md shadow-indigo-600/20"
            >
              <PlusIcon size={16} />
              <span>Create Project</span>
            </button>
          )}
        </div>

        {/* Top Metric Cards */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard
            title="Total Projects"
            value={metrics.totalProjects}
            subtitle="Active workspace projects"
            icon={<FolderIcon size={22} />}
            tone="indigo"
          />
          <StatCard
            title="In-Progress Tasks"
            value={metrics.inProgressTasks}
            subtitle="Currently under development"
            icon={<ClockIcon size={22} />}
            tone="amber"
          />
          <StatCard
            title="Completed Tasks"
            value={metrics.completedTasks}
            subtitle="Tasks successfully finished"
            icon={<CheckCircleIcon size={22} />}
            tone="emerald"
          />
          <StatCard
            title="Completion Rate"
            value={`${metrics.completionRate}%`}
            subtitle="Across all workspace tasks"
            icon={<TrendingUpIcon size={22} />}
            tone="cyan"
          />
        </div>

        {/* Filter & Search Bar */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 p-3 glass-card rounded-xl">
          <div className="relative w-full sm:w-80">
            <SearchIcon
              size={16}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              type="text"
              placeholder="Search projects..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="form-input pl-9 text-sm"
            />
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <span className="text-xs text-slate-400 font-medium hidden sm:inline">Status:</span>
            <div className="flex items-center gap-1 bg-slate-900/90 p-1 rounded-lg border border-slate-800 w-full sm:w-auto">
              {(
                [
                  { key: "all", label: "All" },
                  { key: "active", label: "In Progress" },
                  { key: "completed", label: "Completed" },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setFilterProgress(tab.key)}
                  className={`flex-1 sm:flex-none px-3 py-1 text-xs font-medium rounded-md transition-colors ${filterProgress === tab.key
                      ? "bg-indigo-600 text-white shadow-xs"
                      : "text-slate-400 hover:text-slate-200"
                    }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Error notification if load failed */}
        {loadError && (
          <div className="flex items-center gap-3 rounded-xl bg-rose-500/10 border border-rose-500/30 p-4 text-sm text-rose-300">
            <AlertCircleIcon size={20} className="shrink-0 text-rose-400" />
            <span>{typeof loadError === "string" ? loadError : "Failed to load projects."}</span>
          </div>
        )}

        {/* Projects Grid */}
        {filteredProjects.length === 0 ? (
          <div className="glass-card flex flex-col items-center justify-center p-12 text-center">
            <div className="p-4 rounded-2xl bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 mb-4">
              <FolderIcon size={36} />
            </div>
            <h3 className="font-heading text-lg font-semibold text-white">
              {searchQuery ? "No matching projects found" : "No projects in workspace yet"}
            </h3>
            <p className="mt-1 text-sm text-slate-400 max-w-md">
              {searchQuery
                ? "Try adjusting your search query or status filter."
                : isAdmin
                  ? "Get started by creating your first project to organize tasks and team workflows."
                  : "Projects assigned by your workspace administrator will appear here."}
            </p>
            {isAdmin && !searchQuery && (
              <button
                type="button"
                onClick={() => {
                  setIsCreateModalOpen(true);
                  setFormError(null);
                }}
                className="btn btn-primary mt-6"
              >
                <PlusIcon size={16} />
                <span>Create Your First Project</span>
              </button>
            )}
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filteredProjects.map((project) => {
              const isDone = project.progress.progressPercentage === 100;
              return (
                <Link
                  key={project.id}
                  href={`/projects/${project.id}`}
                  className="glass-card glass-card-hover flex flex-col justify-between p-6 group cursor-pointer"
                >
                  <div className="space-y-4">
                    {/* Top row: Icon & Status */}
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="p-2.5 rounded-xl bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 group-hover:bg-indigo-500/20 transition-colors">
                          <LayersIcon size={20} />
                        </div>
                        <span className="text-xs font-mono text-slate-400">
                          {formatDate(project.createdAt)}
                        </span>
                      </div>

                      <span
                        className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium border ${isDone
                            ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/30"
                            : "bg-indigo-500/10 text-indigo-400 border-indigo-500/30"
                          }`}
                      >
                        <span
                          className={`w-1.5 h-1.5 rounded-full ${isDone ? "bg-emerald-400" : "bg-indigo-400 animate-pulse"
                            }`}
                        />
                        {isDone ? "Complete" : "In Progress"}
                      </span>
                    </div>

                    {/* Title & Description */}
                    <div>
                      <h2 className="font-heading text-lg font-bold text-white group-hover:text-indigo-300 transition-colors line-clamp-1">
                        {project.name}
                      </h2>
                      <p className="mt-1.5 text-xs text-slate-400 line-clamp-2 min-h-[32px]">
                        {project.description || "No description provided."}
                      </p>
                    </div>
                  </div>

                  {/* Progress Meter & Task Breakdown */}
                  <div className="mt-6 pt-4 border-t border-slate-800/80 space-y-3">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-slate-400">Progress</span>
                      <span className="font-bold text-white">
                        {project.progress.progressPercentage}%
                      </span>
                    </div>

                    <SegmentedBar
                      value={project.progress.progressPercentage}
                      tone={isDone ? "good" : "indigo"}
                    />

                    <div className="flex items-center justify-between pt-1 text-[11px] text-slate-400">
                      <span>{project.progress.totalTasks} Tasks</span>
                      <span>{project.progress.inProgressTasks} Active</span>
                      <span className="text-emerald-400 font-medium">
                        {project.progress.completedTasks} Done
                      </span>
                    </div>

                    <div className="flex items-center justify-end gap-1 text-xs font-medium text-indigo-400 pt-2 group-hover:translate-x-1 transition-transform">
                      <span>View Kanban</span>
                      <ArrowRightIcon size={14} />
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>

      {/* Create Project Modal */}
      <Modal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        title="Create New Project"
        description="Initialize a new project board to organize and track tasks."
      >
        <form onSubmit={handleCreateProject} className="space-y-4">
          <div>
            <label className="form-label">Project Name *</label>
            <input
              type="text"
              required
              minLength={1}
              maxLength={120}
              placeholder="e.g. Website Redesign & Migration"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="form-input"
              autoFocus
            />
          </div>

          <div>
            <label className="form-label">Description (Optional)</label>
            <textarea
              rows={3}
              maxLength={500}
              placeholder="Brief description of the project goals and deliverables..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="form-textarea"
            />
          </div>

          {formError && (
            <div className="flex items-center gap-2 rounded-lg bg-rose-500/10 border border-rose-500/30 p-3 text-xs text-rose-300">
              <AlertCircleIcon size={16} className="shrink-0 text-rose-400" />
              <span>{formError}</span>
            </div>
          )}

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-800">
            <button
              type="button"
              onClick={() => setIsCreateModalOpen(false)}
              className="btn btn-ghost text-xs"
              disabled={busy}
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={busy || !name.trim()}
              className="btn btn-primary text-xs"
            >
              {busy ? "Creating..." : "Create Project"}
            </button>
          </div>
        </form>
      </Modal>
    </AppShell>
  );
}
