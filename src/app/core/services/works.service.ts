import { inject, Injectable, signal } from '@angular/core';
import { Apollo, gql } from 'apollo-angular';
import { MyWork, WorkLevel, WorkState, WorkWithAssignees, HistoryEntry } from '../models/work.model';

const MY_WORKS = gql`
  query MyWorks {
    myWorks {
      id name state description level projectId
      createdAt updatedAt assignedUserName projectName workspaceName
    }
  }
`;

const WORKS_BY_PROJECT = gql`
  query WorksByProject($projectId: String!) {
    worksByProject(projectId: $projectId) {
      id name state description level projectId timeEstimate points createdAt updatedAt
      assignees { id name nickname assignedAt }
      tags { id name color }
    }
  }
`;

const CREATE_WORK = gql`
  mutation CreateWork($input: CreateWorkInput!) {
    createWork(createWorkInput: $input) {
      id name state description level projectId timeEstimate points createdAt updatedAt
    }
  }
`;

const UPDATE_WORK = gql`
  mutation UpdateWork($id: String!, $input: UpdateWorkInput!) {
    updateWork(id: $id, updateWorkInput: $input) {
      id name state description level projectId timeEstimate points updatedAt
    }
  }
`;

const DELETE_WORK = gql`
  mutation DeleteWork($id: String!) { deleteWork(id: $id) }
`;

const ASSIGN_USER = gql`
  mutation AssignUser($workId: String!, $userId: String!) {
    assignUserToWork(workId: $workId, userId: $userId)
  }
`;

const UNASSIGN_USER = gql`
  mutation UnassignUser($workId: String!, $userId: String!) {
    unassignUserFromWork(workId: $workId, userId: $userId)
  }
`;

const HISTORY = gql`
  query History($entityId: String!, $entityType: String!) {
    history(entityId: $entityId, entityType: $entityType) {
      id entityType entityId userId action field oldValue newValue createdAt
    }
  }
`;

@Injectable({ providedIn: 'root' })
export class WorksService {
  private apollo = inject(Apollo);

  myWorks = signal<MyWork[]>([]);
  projectWorks = signal<WorkWithAssignees[]>([]);
  loading = signal(false);

  loadMyWorks() {
    this.loading.set(true);
    return this.apollo
      .query<{ myWorks: MyWork[] }>({ query: MY_WORKS, fetchPolicy: 'network-only' })
      .subscribe({
        next: (r) => { this.myWorks.set(r.data?.myWorks ?? []); this.loading.set(false); },
        error: () => this.loading.set(false),
      });
  }

  loadProjectWorks(projectId: string) {
    this.loading.set(true);
    return this.apollo
      .query<{ worksByProject: WorkWithAssignees[] }>({ query: WORKS_BY_PROJECT, variables: { projectId }, fetchPolicy: 'network-only' })
      .subscribe({
        next: (r) => { this.projectWorks.set(r.data?.worksByProject ?? []); this.loading.set(false); },
        error: () => this.loading.set(false),
      });
  }

  create(input: { name: string; state: WorkState; level: WorkLevel; description?: string; projectId: string; timeEstimate?: string; points?: number }) {
    return this.apollo.mutate({ mutation: CREATE_WORK, variables: { input } });
  }

  update(id: string, input: { name?: string; state?: WorkState; level?: WorkLevel; description?: string; timeEstimate?: string; points?: number }) {
    return this.apollo.mutate({ mutation: UPDATE_WORK, variables: { id, input } });
  }

  delete(id: string) {
    return this.apollo.mutate<{ deleteWork: boolean }>({ mutation: DELETE_WORK, variables: { id } });
  }

  assignUser(workId: string, userId: string) {
    return this.apollo.mutate({ mutation: ASSIGN_USER, variables: { workId, userId } });
  }

  unassignUser(workId: string, userId: string) {
    return this.apollo.mutate({ mutation: UNASSIGN_USER, variables: { workId, userId } });
  }

  loadHistory(entityId: string, entityType: string) {
    return this.apollo.query<{ history: HistoryEntry[] }>({
      query: HISTORY,
      variables: { entityId, entityType },
      fetchPolicy: 'network-only',
    });
  }
}
