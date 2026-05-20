export type WorkState = 'PENDING' | 'IN_PROGRESS' | 'COMPLETED' | 'BLOCKED';
export type WorkLevel = 'Low' | 'Medium' | 'High';

export interface Tag {
  id: string;
  name: string;
  color: string;
  workspaceId?: string;
}

export interface Comment {
  id: string;
  workId: string;
  content: string;
  createdAt: string;
  author: { id: string; name: string; nickname: string; };
}

export interface AssignedUser {
  id: string;
  name: string;
  nickname: string;
  assignedAt: string;
}

export interface WorkWithAssignees {
  id: string;
  name: string;
  state: WorkState;
  description?: string;
  level: WorkLevel;
  projectId: string;
  timeEstimate?: string;
  points?: number;
  createdAt: string;
  updatedAt: string;
  assignees: AssignedUser[];
  tags: Tag[];
}

export interface MyWork {
  id: string;
  name: string;
  state: WorkState;
  description?: string;
  level: WorkLevel;
  projectId: string;
  createdAt: string;
  updatedAt: string;
  assignedUserName: string;
  projectName: string;
  workspaceName: string;
}

export interface HistoryEntry {
  id: string;
  entityType: string;
  entityId: string;
  userId?: string;
  action: string;
  field?: string;
  oldValue?: string;
  newValue?: string;
  createdAt: string;
}
