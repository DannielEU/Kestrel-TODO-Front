import { inject, Injectable, signal } from '@angular/core';
import { Apollo, gql } from 'apollo-angular';
import { Tag } from '../models/work.model';

const WORKSPACE_TAGS = gql`
  query WorkspaceTags($workspaceId: String!) {
    workspaceTags(workspaceId: $workspaceId) { id name color workspaceId }
  }
`;
const CREATE_TAG = gql`
  mutation CreateTag($input: CreateTagInput!) {
    createTag(createTagInput: $input) { id name color workspaceId }
  }
`;
const DELETE_TAG = gql`
  mutation DeleteTag($id: String!) { deleteTag(id: $id) }
`;
const ADD_TAG_TO_WORK = gql`
  mutation AddTagToWork($workId: String!, $tagId: String!) { addTagToWork(workId: $workId, tagId: $tagId) }
`;
const REMOVE_TAG_FROM_WORK = gql`
  mutation RemoveTagFromWork($workId: String!, $tagId: String!) { removeTagFromWork(workId: $workId, tagId: $tagId) }
`;

@Injectable({ providedIn: 'root' })
export class TagsService {
  private apollo = inject(Apollo);

  workspaceTags = signal<Tag[]>([]);

  loadWorkspaceTags(workspaceId: string) {
    return this.apollo
      .query<{ workspaceTags: Tag[] }>({ query: WORKSPACE_TAGS, variables: { workspaceId }, fetchPolicy: 'network-only' })
      .subscribe({ next: (r) => this.workspaceTags.set(r.data?.workspaceTags ?? []) });
  }

  create(name: string, color: string, workspaceId: string) {
    return this.apollo.mutate<{ createTag: Tag }>({
      mutation: CREATE_TAG,
      variables: { input: { name, color, workspaceId } },
    });
  }

  delete(id: string) {
    return this.apollo.mutate({ mutation: DELETE_TAG, variables: { id } });
  }

  addToWork(workId: string, tagId: string) {
    return this.apollo.mutate({ mutation: ADD_TAG_TO_WORK, variables: { workId, tagId } });
  }

  removeFromWork(workId: string, tagId: string) {
    return this.apollo.mutate({ mutation: REMOVE_TAG_FROM_WORK, variables: { workId, tagId } });
  }
}
