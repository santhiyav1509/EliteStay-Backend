import { RenderMode, ServerRoute } from '@angular/ssr';

export const serverRoutes: ServerRoute[] = [
  {
    path: '**',
    renderMode: RenderMode.Client
  }
];
// import { RenderMode, ServerRoute } from '@angular/ssr';

// // Every page depends on the browser (token in localStorage), so render on the client only.
// export const serverRoutes: ServerRoute[] = [
//   { path: '**', renderMode: RenderMode.Client }
// ];