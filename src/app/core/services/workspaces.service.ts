import { inject, Injectable, signal } from '@angular/core';
import { Apollo, gql } from 'apollo-angular';
import { WorkspaceUser, WorkspaceDetail } from '../models/workspace.model';
import { WorkspaceStats } from '../models/project.model';

const GET_WORKSPACES = gql`
  query GetWorkspaces { findAllWorkspaces { id name role createdAt updatedAt } }
`;
const GET_WORKSPACE = gql`
  query GetWorkspace($id: String!) {
    findOneWorkspace(id: $id) {
      id name role createdAt updatedAt
      members { id name nickname email role joinedAt }
    }
  }
`;
const CREATE_WORKSPACE = gql`
  mutation CreateWorkspace($name: String!) {
    createWorkspace(createWorkspaceInput: { name: $name }) { id name createdAt updatedAt }
  }
`;
const UPDATE_WORKSPACE = gql`
  mutation UpdateWorkspace($id: String!, $name: String!) {
    updateWorkspace(id: $id, name: $name) { id name updatedAt }
  }
`;
const DELETE_WORKSPACE = gql`
  mutation DeleteWorkspace($id: String!) { deleteWorkspace(id: $id) }
`;
const ADD_MEMBER = gql`
  mutation AddMember($workspaceId: ID!, $email: String!) {
    addUserToWorkspace(addMemberInput: { workspaceId: $workspaceId, email: $email })
  }
`;
const REMOVE_MEMBER = gql`
  mutation RemoveMember($workspaceId: String!, $userId: String!) {
    removeUserFromWorkspace(workspaceId: $workspaceId, userId: $userId)
  }
`;
const WORKSPACE_STATS = gql`
  query WorkspaceStats($workspaceId: String!) {
    workspaceStats(workspaceId: $workspaceId) {
      totalProjects totalMembers totalWorks completedWorks completionRate
    }
  }
`;

@Injectable({ providedIn: 'root' })
export class WorkspacesService {
  private apollo = inject(Apollo);

  workspaces = signal<WorkspaceUser[]>([]);
  loading = signal(false);
  error = signal<string | null>(null);

  loadWorkspaces() {
    this.loading.set(true);
    return this.apollo
      .query<{ findAllWorkspaces: WorkspaceUser[] }>({ query: GET_WORKSPACES, fetchPolicy: 'network-only' })
      .subscribe({
        next: (r) => { this.workspaces.set(r.data?.findAllWorkspaces ?? []); this.loading.set(false); },
        error: () => this.loading.set(false),
      });
  }

  getWorkspace(id: string) {
    return this.apollo.query<{ findOneWorkspace: WorkspaceDetail }>({
      query: GET_WORKSPACE, variables: { id }, fetchPolicy: 'network-only',
    });
  }

  getStats(workspaceId: string) {
    return this.apollo.query<{ workspaceStats: WorkspaceStats }>({
      query: WORKSPACE_STATS, variables: { workspaceId }, fetchPolicy: 'network-only',
    });
  }

  create(name: string) {
    return this.apollo.mutate<{ createWorkspace: WorkspaceUser }>({
      mutation: CREATE_WORKSPACE, variables: { name },
    });
  }

  update(id: string, name: string) {
    return this.apollo.mutate({ mutation: UPDATE_WORKSPACE, variables: { id, name } });
  }

  delete(id: string) {
    return this.apollo.mutate<{ deleteWorkspace: boolean }>({
      mutation: DELETE_WORKSPACE, variables: { id },
    });
  }

  addMember(workspaceId: string, email: string) {
    return this.apollo.mutate({ mutation: ADD_MEMBER, variables: { workspaceId, email } });
  }

  removeMember(workspaceId: string, userId: string) {
    return this.apollo.mutate({ mutation: REMOVE_MEMBER, variables: { workspaceId, userId } });
  }
}
