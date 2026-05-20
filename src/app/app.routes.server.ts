import { RenderMode, ServerRoute } from '@angular/ssr';

export const serverRoutes: ServerRoute[] = [
  { path: 'app/workspaces/:id',                         renderMode: RenderMode.Client },
  { path: 'app/workspaces/:wsId/projects/:projectId',   renderMode: RenderMode.Client },
  { path: 'app/**',                                     renderMode: RenderMode.Client },
  { path: '**',                                         renderMode: RenderMode.Prerender },
];
