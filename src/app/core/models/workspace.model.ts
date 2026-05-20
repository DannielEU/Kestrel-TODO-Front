export interface WorkspaceUser {
  id: string;
  name: string;
  role: string;
  createdAt: string;
  updatedAt: string;
}

export interface WorkspaceMember {
  id: string;
  name: string;
  nickname: string;
  email: string;
  role: string;
  joinedAt: string;
}

export interface WorkspaceDetail extends WorkspaceUser {
  members: WorkspaceMember[];
}
