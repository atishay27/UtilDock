/// <reference lib="webworker" />
import { buffersOf, runOperation, type Request } from './ops';

/**
 * The JSON worker. Receives a request, runs it, posts the result back.
 * Requests are correlated by id so a stale reply from a superseded keystroke
 * can be discarded by the caller.
 */

interface Envelope {
  id: number;
  request: Request;
}

self.addEventListener('message', (event: MessageEvent<Envelope>) => {
  const { id, request } = event.data;
  const response = runOperation(request);
  (self as unknown as Worker).postMessage({ id, response }, buffersOf(response));
});
