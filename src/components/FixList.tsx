import { useState } from 'react';

import { Button } from './ui';
import type { Fix } from '../lib/json/repair';
import { fill } from '../lib/i18n/format';
import type { IslandStrings } from '../lib/i18n/ui/en';

/** A generated file can need tens of thousands of fixes; draw them in batches. */
const BATCH = 200;

/** Every edit a repair made: its line, what changed, and whether it was a guess. */
export function FixList({ fixes, strings }: { fixes: Fix[]; strings: IslandStrings }) {
  const s = strings.validator;
  const [limit, setLimit] = useState(BATCH);
  const hidden = fixes.length - limit;

  return (
    <>
      <ul className="divide-y divide-scribe">
        {fixes.slice(0, limit).map((fix, index) => (
          <li key={index} className="flex items-baseline gap-3 px-4 py-2 text-sm">
            <span className="shrink-0 font-mono text-xs text-faint">
              {fill(s.atLine, { line: fix.line })}
            </span>
            <span className="min-w-0 flex-1 break-words text-chalk">
              {fill(s.fixes[fix.kind], { detail: fix.detail })}
            </span>
            {fix.guess && <span className="ud-legend shrink-0 text-warn">{s.guess}</span>}
          </li>
        ))}
      </ul>
      {hidden > 0 && (
        <div className="border-t border-scribe px-4 py-3">
          <Button onClick={() => setLimit(limit + BATCH)}>
            {fill(strings.common.showMore, { count: Math.min(BATCH, hidden), total: hidden })}
          </Button>
        </div>
      )}
    </>
  );
}
