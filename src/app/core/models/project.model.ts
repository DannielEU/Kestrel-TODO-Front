export interface Project {
  id: string;
  name: string;
  description?: string;
  workspaceId: string;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

export interface StateBreakdown {
  pending: number;
  inProgress: number;
  completed: number;
  blocked: number;
}

export interface ProjectStats {
  total: number;
  byState: StateBreakdown;
  avgPoints: number | null;
  assigneeCount: number;
}

export interface WorkspaceStats {
  totalProjects: number;
  totalMembers: number;
  totalWorks: number;
  completedWorks: number;
  completionRate: number;
}
