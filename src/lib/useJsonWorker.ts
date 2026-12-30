import { useCallback, useEffect, useRef } from 'react';
import type { Request, Response, ResponseFor } from './json/ops';

/**
 * Starts the JSON worker and exposes a promise-based `run`.
 *
 * Every call gets an id; only the newest reply in a given lane is delivered, so
 * results from superseded keystrokes are dropped instead of flickering into the
 * UI out of order. The worker is terminated on unmount.
 */
export function useJsonWorker() {
  const workerRef = useRef<Worker | null>(null);
  const nextId = useRef(0);
  const pending = useRef(new Map<number, (response: Response) => void>());
  const latestByLane = useRef(new Map<string, number>());

  const ensureWorker = useCallback(() => {
    if (workerRef.current) return workerRef.current;

    const worker = new Worker(new URL('./json/worker.ts', import.meta.url), { type: 'module' });
    worker.addEventListener(
      'message',
      (event: MessageEvent<{ id: number; response: Response }>) => {
        const { id, response } = event.data;
        const resolve = pending.current.get(id);
        pending.current.delete(id);
        resolve?.(response);
      },
    );
    // A worker whose script could not be fetched never answers. Drop it, so the
    // next request starts a new one.
    worker.addEventListener('error', () => {
      worker.terminate();
      if (workerRef.current === worker) workerRef.current = null;
    });
    workerRef.current = worker;
    return worker;
  }, []);

  // On mount, not on first use: the script has to be here before the visitor
  // disconnects, or a tool that has loaded would still be dead offline.
  useEffect(() => {
    ensureWorker();
    return () => {
      workerRef.current?.terminate();
      workerRef.current = null;
      pending.current.clear();
    };
  }, [ensureWorker]);

  /**
   * Resolves with the operation result, or never resolves if a newer request
   * in the same lane supersedes this one. The lane is the op unless given: two
   * editors that use one op must not drop each other's replies.
   */
  const run = useCallback(
    <R extends Request>(request: R, lane: string = request.op): Promise<ResponseFor<R['op']>> => {
      const worker = ensureWorker();

      const id = ++nextId.current;
      latestByLane.current.set(lane, id);

      return new Promise<ResponseFor<R['op']>>((resolve) => {
        pending.current.set(id, (response) => {
          if (latestByLane.current.get(lane) !== id) return; // superseded
          resolve(response as ResponseFor<R['op']>);
        });
        worker.postMessage({ id, request });
      });
    },
    [ensureWorker],
  );

  return run;
}
