export type Role = "ADMIN" | "MEMBER";
export type Priority = "LOW" | "MEDIUM" | "HIGH";
export type Status = "TODO" | "IN_PROGRESS" | "DONE";

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  avatarUrl?: string | null;
  createdAt?: string;
  deletedAt?: string | null;
}

export interface Project {
  id: string;
  name: string;
  description: string | null;
  createdBy: string;
  createdAt: string;
  deletedAt: string | null;
}

export interface ProjectProgress {
  totalTasks: number;
  todoTasks: number;
  inProgressTasks: number;
  completedTasks: number;
  progressPercentage: number;
}

export interface ProjectWithProgress extends Project {
  progress: ProjectProgress;
}

export interface ProjectMember {
  id: string;
  projectId: string;
  userId: string;
  user: User;
}

export interface Task {
  id: string;
  projectId: string;
  title: string;
  description: string | null;
  priority: Priority;
  status: Status;
  deadline: string;
  assignedTo: string | null;
  createdBy: string;
  createdAt: string;
  deletedAt: string | null;
}

export interface CommentAuthor {
  id: string;
  name: string;
  email: string;
}

export interface TaskComment {
  id: string;
  taskId: string;
  userId: string;
  content: string;
  createdAt: string;
  user: CommentAuthor;
}

export interface DeadlineChange {
  id: string;
  taskId: string;
  oldDeadline: string;
  newDeadline: string;
  changedBy: string;
  changedAt: string;
}

export interface ProjectMessage {
  id: string;
  projectId: string;
  userId: string;
  content: string;
  createdAt: string;
  user: CommentAuthor;
}
