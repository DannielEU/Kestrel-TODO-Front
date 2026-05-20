import { inject, Injectable, signal } from '@angular/core';
import { Apollo, gql } from 'apollo-angular';
import { Comment } from '../models/work.model';

const WORK_COMMENTS = gql`
  query WorkComments($workId: String!) {
    workComments(workId: $workId) {
      id workId content createdAt
      author { id name nickname }
    }
  }
`;
const CREATE_COMMENT = gql`
  mutation CreateComment($input: CreateCommentInput!) {
    createComment(createCommentInput: $input) {
      id workId content createdAt
      author { id name nickname }
    }
  }
`;

@Injectable({ providedIn: 'root' })
export class CommentsService {
  private apollo = inject(Apollo);

  comments = signal<Comment[]>([]);
  loading  = signal(false);

  loadComments(workId: string) {
    this.loading.set(true);
    return this.apollo
      .query<{ workComments: Comment[] }>({ query: WORK_COMMENTS, variables: { workId }, fetchPolicy: 'network-only' })
      .subscribe({
        next: (r) => { this.comments.set(r.data?.workComments ?? []); this.loading.set(false); },
        error: () => this.loading.set(false),
      });
  }

  create(workId: string, content: string) {
    return this.apollo.mutate<{ createComment: Comment }>({
      mutation: CREATE_COMMENT,
      variables: { input: { workId, content } },
    });
  }
}
