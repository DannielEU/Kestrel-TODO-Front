import { inject, Injectable, signal } from '@angular/core';
import { Apollo, gql } from 'apollo-angular';
import { Project, ProjectStats } from '../models/project.model';

const GET_PROJECTS = gql`
  query GetProjects($workspaceId: String!) {
    projects(workspaceId: $workspaceId) { id name description workspaceId createdBy createdAt updatedAt }
  }
`;
const GET_PROJECT = gql`
  query GetProject($id: String!) {
    project(id: $id) { id name description workspaceId createdBy createdAt updatedAt }
  }
`;
const CREATE_PROJECT = gql`
  mutation CreateProject($input: CreateProjectInput!) {
    createProject(createProjectInput: $input) { id name description workspaceId createdAt updatedAt }
  }
`;
const UPDATE_PROJECT = gql`
  mutation UpdateProject($id: String!, $input: UpdateProjectInput!) {
    updateProject(id: $id, updateProjectInput: $input) { id name description updatedAt }
  }
`;
const DELETE_PROJECT = gql`
  mutation DeleteProject($id: String!) { deleteProject(id: $id) }
`;
const PROJECT_STATS = gql`
  query ProjectStats($projectId: String!) {
    projectStats(projectId: $projectId) {
      total assigneeCount avgPoints
      byState { pending inProgress completed blocked }
    }
  }
`;

@Injectable({ providedIn: 'root' })
export class ProjectsService {
  private apollo = inject(Apollo);

  projects = signal<Project[]>([]);
  loading  = signal(false);

  loadProjects(workspaceId: string) {
    this.loading.set(true);
    return this.apollo
      .query<{ projects: Project[] }>({ query: GET_PROJECTS, variables: { workspaceId }, fetchPolicy: 'network-only' })
      .subscribe({
        next: (r) => { this.projects.set(r.data?.projects ?? []); this.loading.set(false); },
        error: () => this.loading.set(false),
      });
  }

  getProject(id: string) {
    return this.apollo.query<{ project: Project }>({ query: GET_PROJECT, variables: { id }, fetchPolicy: 'network-only' });
  }

  getStats(projectId: string) {
    return this.apollo.query<{ projectStats: ProjectStats }>({
      query: PROJECT_STATS, variables: { projectId }, fetchPolicy: 'network-only',
    });
  }

  create(input: { name: string; description?: string; workspaceId: string }) {
    return this.apollo.mutate<{ createProject: Project }>({ mutation: CREATE_PROJECT, variables: { input } });
  }

  update(id: string, input: { name?: string; description?: string }) {
    return this.apollo.mutate<{ updateProject: Project }>({ mutation: UPDATE_PROJECT, variables: { id, input } });
  }

  delete(id: string) {
    return this.apollo.mutate<{ deleteProject: boolean }>({ mutation: DELETE_PROJECT, variables: { id } });
  }
}
