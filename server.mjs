import http from 'node:http';
import { handleRequest } from './handler.mjs';

export const server = http.createServer(handleRequest)
  .listen(Number(process.env.PORT ?? 3000), process.env.HOST ?? '127.0.0.1');
