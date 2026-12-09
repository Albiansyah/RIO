import { handleRequest } from '../handler.mjs';

export const config = { supportsResponseStreaming: true };

export default function site(req, res) {
  const url = new URL(req.url, 'http://localhost');
  if (url.pathname === '/api/site') {
    const route = url.searchParams.get('__nb_route') ?? '';
    url.pathname = '/' + route.replace(/^\/+/, '');
  }
  url.searchParams.delete('__nb_route');
  req.url = url.pathname + url.search;
  return handleRequest(req, res);
}
