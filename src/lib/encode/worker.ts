/// <reference lib="webworker" />
import { runOperation, type Request, type Response } from './ops';

/**
 * The encoding worker: the same contract as `json/worker.ts`, except that a
 * failure is an answer too. A file can be deleted between being chosen and being
 * read, and the page has to be able to say so.
 */
self.addEventListener('message', async (event: MessageEvent<{ id: number; request: Request }>) => {
  const { id, request } = event.data;
  let response: Response;
  try {
    response = await runOperation(request);
  } catch {
    const result = { ok: false, fault: 'failed' } as const;
    response =
      request.op === 'url' ? { op: 'url', result, breakdown: null } : { op: 'base64', result };
  }
  const { result } = response;
  const transfer = 'bytes' in result ? [result.bytes.buffer] : [];
  (self as unknown as Worker).postMessage({ id, response }, transfer);
});
