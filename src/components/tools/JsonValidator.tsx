import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { ReactCodeMirrorRef } from '@uiw/react-codemirror';

import { FixList } from '../FixList';
import { Icon } from '../Icon';
import { Share } from '../Share';
import { TidyControl } from '../Tidy';
import { JsonEditor, type Marker } from '../JsonEditor';
import { Button, Empty, FileButton, Panel, Status, Toggle } from '../ui';
import { useDebounced, useFileDrop, usePersistentState } from '../../lib/hooks';
import { useJsonWorker } from '../../lib/useJsonWorker';
import { useTidy } from '../../lib/useTidy';
import { errorText, looseNotice } from '../../lib/json/notice';
import { editorOffsets, formatBytes, positionToOffset, type JsonError } from '../../lib/json/types';
import type { SchemaIssue, ValidationResult } from '../../lib/json/validate';
import type { RepairResult } from '../../lib/json/repair';
import { SAMPLE_BROKEN, SAMPLE_DOCUMENT, SAMPLE_SCHEMA } from '../../lib/json/samples';
import { fill, plural } from '../../lib/i18n/format';
import type { IslandStrings } from '../../lib/i18n/ui/en';

export default function JsonValidator({
  lang,
  strings,
}: {
  lang: string;
  strings: IslandStrings;
}) {
  const s = strings.validator;
  const c = strings.common;
  const [input, setInput, inputReady] = usePersistentState('utildock:json-validator:input', '');
  const [schema, setSchema, schemaReady] = usePersistentState('utildock:json-validator:schema', '');
  const [useSchema, setUseSchema, useSchemaReady] = usePersistentState(
    'utildock:json-validator:use-schema',
    false,
  );
  // One setting for both editors.
  const [autoTidy, setAutoTidy] = usePersistentState('utildock:json-validator:autotidy', true);
  const [checked, setChecked] = useState<{ source: string; result: ValidationResult } | null>(null);
  const result = checked?.result ?? null;

  const run = useJsonWorker();
  const editor = useRef<ReactCodeMirrorRef>(null);
  const schemaEditor = useRef<ReactCodeMirrorRef>(null);
  const tidy = useTidy({
    text: input,
    setText: setInput,
    view: () => editor.current?.view,
    run,
    lane: 'document',
    auto: autoTidy,
    options: { indent: '2' },
  });
  const schemaTidy = useTidy({
    text: schema,
    setText: setSchema,
    view: () => schemaEditor.current?.view,
    run,
    lane: 'schema',
    auto: autoTidy,
    options: { indent: '2' },
  });
  const debouncedInput = useDebounced(input, 180);
  const debouncedSchema = useDebounced(schema, 300);

  useEffect(() => {
    if (!debouncedInput.trim()) {
      setChecked(null);
      return;
    }
    void run({
      op: 'validate',
      text: debouncedInput,
      schema: useSchema ? debouncedSchema : undefined,
    }).then((response) => setChecked({ source: debouncedInput, result: response.result }));
  }, [debouncedInput, debouncedSchema, useSchema, run]);

  const syntaxError: JsonError | null =
    result && !result.syntax.ok ? result.syntax.error : null;
  const issues: SchemaIssue[] = result?.schema?.status === 'invalid' ? result.schema.issues : [];

  const toEditor = useMemo(() => editorOffsets(input), [input]);

  const isCurrent = checked?.source === input;
  const markers: Marker[] = useMemo(() => {
    // The places are in the text that was checked, and Tidy can halve or double it.
    if (!isCurrent || syntaxError?.fault) return [];
    if (syntaxError) {
      const from = toEditor(
        syntaxError.offset ?? positionToOffset(input, syntaxError.line, syntaxError.column),
      );
      return [{ from: Math.max(0, from - 1), to: from + 1, message: syntaxError.message }];
    }
    return issues
      .filter((issue) => issue.from && issue.to)
      .map((issue) => ({
        from: toEditor(issue.from!.offset),
        to: toEditor(issue.to!.offset),
        message: `${issue.path} ${issue.message}`,
      }));
  }, [isCurrent, syntaxError, issues, input, toEditor]);

  /** Jump the editor to an issue and put the cursor on it. */
  const revealIssue = useCallback((issue: SchemaIssue) => {
    const view = editor.current?.view;
    if (!view || !issue.from) return;
    const length = view.state.doc.length;
    const from = Math.min(toEditor(issue.from.offset), length);
    const to = issue.to ? Math.min(toEditor(issue.to.offset), length) : from;
    view.dispatch({
      selection: { anchor: from, head: to },
      effects: [],
      scrollIntoView: true,
    });
    view.focus();
  }, [toEditor]);

  const { isOver, dropHandlers } = useFileDrop(tidy.load);
  const isEmpty = !input.trim();
  const notice = isEmpty ? null : looseNotice(lang, c, result?.extras);

  /* A proposal belongs to the text it was made from; edit that and it lapses. */
  const [proposal, setProposal] = useState<{ source: string; result: RepairResult } | null>(null);
  const repair = proposal && proposal.source === input ? proposal.result : null;
  const smartFix = () => {
    void run({ op: 'repair', text: input }).then((response) =>
      setProposal({ source: input, result: response.result }),
    );
  };
  const applyFix = () => {
    if (repair?.ok) tidy.change(repair.output);
    setProposal(null);
  };

  const makeStrict = () => {
    void run({ op: 'strict', text: input }).then((response) => tidy.change(response.output));
  };

  const verdict = (() => {
    if (isEmpty) return { tone: 'idle' as const, text: s.idle };
    if (tidy.error) return { tone: 'error' as const, text: errorText(c, tidy.error, s.invalidAt) };
    if (!result) return { tone: 'idle' as const, text: s.checking };
    if (syntaxError) {
      return { tone: 'error' as const, text: errorText(c, syntaxError, s.invalidAt) };
    }
    if (result.schema?.status === 'schema-error') {
      return { tone: 'warn' as const, text: result.schema.message };
    }
    if (result.schema?.status === 'invalid') {
      return {
        tone: 'error' as const,
        text: notice
          ? `${plural(lang, s.violationsOnly, issues.length)} · ${notice}`
          : plural(lang, s.schemaViolations, issues.length),
      };
    }
    if (result.schema?.status === 'valid') {
      return notice
        ? { tone: 'warn' as const, text: `${s.matchesSchema} · ${notice}` }
        : { tone: 'ok' as const, text: s.validAndMatches };
    }
    return notice
      ? { tone: 'warn' as const, text: notice }
      : { tone: 'ok' as const, text: c.validJson };
  })();

  /** What the list or the verdict below does not say by itself. */
  const notes = isEmpty
    ? []
    : [
        isCurrent && issues.length && tidy.status === 'tidied' ? s.tidiedLines : '',
        result?.inexact ? plural(lang, s.inexact, result.inexact) : '',
      ].filter(Boolean);

  return (
    <div className="grid gap-4 lg:h-[calc(100vh-19rem)] lg:min-h-[460px] lg:grid-cols-2">
      <Panel
        title={s.documentTitle}
        highlighted={isOver}
        dropHandlers={dropHandlers}
        dropLabel={c.dropHere}
        strikeKey={tidy.landed}
        className="min-h-[320px]"
        actions={
          <>
            {notice && (
              <Button icon="convert" onClick={makeStrict} title={s.makeStrictTitle}>
                {s.makeStrict}
              </Button>
            )}
            {syntaxError && !syntaxError.fault && (
              <Button icon="sparkle" variant="primary" onClick={smartFix} title={s.smartFixTitle}>
                {s.smartFix}
              </Button>
            )}
            <Share
              current={{ a: input, b: useSchema && schema.trim() ? schema : undefined }}
              onLoad={(d) => {
                tidy.replace(d.a);
                setUseSchema(d.b !== undefined);
                if (d.b !== undefined) schemaTidy.replace(d.b);
              }}
              ready={inputReady && schemaReady && useSchemaReady}
              strings={strings}
            />
            <FileButton onText={tidy.load} label={c.load} title={c.loadTitle} />
            <Button icon="sparkle" onClick={() => tidy.change(SAMPLE_DOCUMENT)} title={s.sampleValidTitle}>
              {c.sample}
            </Button>
            <Button onClick={() => tidy.change(SAMPLE_BROKEN)} title={s.brokenTitle}>
              {s.broken}
            </Button>
            <Button
              icon="trash"
              variant="danger"
              onClick={() => tidy.replace('')}
              disabled={isEmpty}
              aria-label={c.clear}
              title={c.clear}
            />
          </>
        }
        footer={
          <>
            <span>{formatBytes(new Blob([input]).size)}</span>
            <Status tone={verdict.tone}>{verdict.text}</Status>
            <TidyControl
              tidy={tidy}
              auto={autoTidy}
              onAuto={setAutoTidy}
              name={useSchema ? s.documentTitle : undefined}
              strings={strings}
            />
          </>
        }
      >
        <JsonEditor
          label={s.documentLabel}
          value={input}
          onChange={tidy.change}
          onWholePaste={tidy.pasted}
          markers={markers}
          editorRef={editor}
          placeholder={s.placeholder}
        />
      </Panel>

      <div className="grid min-h-0 gap-4" style={{ gridTemplateRows: useSchema ? '1fr 1fr' : '1fr' }}>
        {useSchema && (
          <Panel
            title={s.schemaTitle}
            strikeKey={schemaTidy.landed}
            className="min-h-[220px]"
            actions={
              <>
                <FileButton onText={schemaTidy.load} label={c.load} title={c.loadTitle} />
                <Button icon="sparkle" onClick={() => schemaTidy.change(SAMPLE_SCHEMA)} title={c.sampleTitle}>
                  {c.sample}
                </Button>
                <Button
                  icon="trash"
                  variant="danger"
                  onClick={() => schemaTidy.replace('')}
                  disabled={!schema.trim()}
                  aria-label={c.clear}
                  title={c.clear}
                />
              </>
            }
            footer={
              <>
                <span>{formatBytes(new Blob([schema]).size)}</span>
                {schemaTidy.error && (
                  <Status tone="error">{errorText(c, schemaTidy.error)}</Status>
                )}
                <TidyControl
                  tidy={schemaTidy}
                  auto={autoTidy}
                  onAuto={setAutoTidy}
                  name={s.schemaTitle}
                  strings={strings}
                />
              </>
            }
          >
            <JsonEditor
              label={s.schemaTitle}
              value={schema}
              onChange={schemaTidy.change}
              onWholePaste={schemaTidy.pasted}
              editorRef={schemaEditor}
              placeholder={s.schemaPlaceholder}
            />
          </Panel>
        )}

        <Panel
          title={s.resultTitle}
          className="min-h-[220px]"
          actions={
            <Toggle checked={useSchema} onChange={setUseSchema} title={s.useSchemaTitle}>
              {s.useSchema}
            </Toggle>
          }
        >
          {repair && syntaxError ? (
            <Proposal
              lang={lang}
              repair={repair}
              onApply={applyFix}
              onCancel={() => setProposal(null)}
              strings={strings}
            />
          ) : (
            <div className="flex h-full flex-col">
              {notes.map((note) => (
                <p
                  key={note}
                  className="shrink-0 border-b border-scribe px-4 py-2 text-sm leading-relaxed text-temper"
                >
                  {note}
                </p>
              ))}
              <div className="min-h-0 flex-1">
                <ResultBody
                  isEmpty={isEmpty}
                  syntaxError={syntaxError}
                  result={result}
                  issues={issues}
                  onSelectIssue={revealIssue}
                  strings={s}
                  common={c}
                />
              </div>
            </div>
          )}
        </Panel>
      </div>
    </div>
  );
}

interface ResultBodyProps {
  isEmpty: boolean;
  syntaxError: JsonError | null;
  result: ValidationResult | null;
  issues: SchemaIssue[];
  onSelectIssue: (issue: SchemaIssue) => void;
  strings: IslandStrings['validator'];
  common: IslandStrings['common'];
}

function ResultBody({
  isEmpty,
  syntaxError,
  result,
  issues,
  onSelectIssue,
  strings,
  common,
}: ResultBodyProps) {
  if (isEmpty) {
    return (
      <Empty icon="check-shield">{strings.emptyBody}</Empty>
    );
  }

  if (syntaxError?.fault) {
    return (
      <div className="h-full overflow-auto p-4">
        <p className="border border-fault/40 bg-fault/8 p-3 text-sm text-chalk">
          {errorText(common, syntaxError)}
        </p>
      </div>
    );
  }

  if (syntaxError) {
    return (
      <div className="h-full overflow-auto p-4">
        <div className="flex items-start gap-3 border border-fault/40 bg-fault/8 p-3">
          <Icon name="x" size={16} className="mt-0.5 shrink-0 text-fault" />
          <div className="min-w-0">
            <p className="text-sm font-medium text-chalk">{syntaxError.message}</p>
            <p className="mt-1 font-mono text-xs text-temper">
              line {syntaxError.line}, column {syntaxError.column}
              {syntaxError.offset !== null && ` · offset ${syntaxError.offset}`}
            </p>
          </div>
        </div>
        <p className="mt-4 text-xs leading-relaxed text-faint">
          {strings.firstProblem}
        </p>
      </div>
    );
  }

  if (result?.schema?.status === 'schema-error') {
    return (
      <div className="h-full overflow-auto p-4">
        <div className="flex items-start gap-3 border border-warn/40 bg-warn/8 p-3">
          <Icon name="x" size={16} className="mt-0.5 shrink-0 text-warn" />
          <p className="text-sm text-chalk">{result.schema.message}</p>
        </div>
      </div>
    );
  }

  if (issues.length > 0) {
    return (
      <ul className="h-full divide-y divide-scribe overflow-auto">
        {issues.map((issue, index) => (
          <li key={`${issue.pointer}-${issue.keyword}-${index}`}>
            <button
              type="button"
              onClick={() => onSelectIssue(issue)}
              disabled={!issue.from}
              className="flex w-full items-start gap-3 px-4 py-3 text-left transition-colors hover:bg-anvil-lit disabled:cursor-default"
            >
              <Icon name="x" size={15} className="mt-0.5 shrink-0 text-fault" />
              <div className="min-w-0 flex-1">
                <p className="font-mono text-xs break-all text-key">{issue.path}</p>
                <p className="mt-1 text-sm text-chalk">{issue.message}</p>
              </div>
              {issue.from && (
                <span className="shrink-0 font-mono text-xs text-faint">
                  {fill(strings.atLine, { line: issue.from.line })}
                </span>
              )}
            </button>
          </li>
        ))}
      </ul>
    );
  }

  return (
    <Empty icon="check">
      {result?.extras?.comments || result?.extras?.trailingCommas
        ? result.schema?.status === 'valid'
          ? strings.okSchemaLoose
          : strings.okPlainLoose
        : result?.schema?.status === 'valid'
          ? strings.okSchema
          : strings.okPlain}
    </Empty>
  );
}

function Proposal({
  lang,
  repair,
  onApply,
  onCancel,
  strings,
}: {
  lang: string;
  repair: RepairResult;
  onApply: () => void;
  onCancel: () => void;
  strings: IslandStrings;
}) {
  const s = strings.validator;
  if (!repair.ok) {
    return (
      <div className="h-full overflow-auto p-4">
        <p className="border border-warn/40 bg-warn/8 p-3 text-sm text-chalk">
          {fill(s.noFix, { line: repair.line, column: repair.column })}
        </p>
        <div className="mt-3">
          <Button onClick={onCancel}>{s.cancel}</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col">
      <div className="flex flex-wrap items-center gap-2 border-b border-scribe px-4 py-2">
        <span className="ud-legend mr-auto text-chalk">
          {plural(lang, s.fixesFound, repair.fixes.length)}
        </span>
        <Button icon="check" variant="primary" onClick={onApply}>
          {s.apply}
        </Button>
        <Button onClick={onCancel}>{s.cancel}</Button>
      </div>
      <div className="min-h-0 flex-1 overflow-auto">
        <FixList fixes={repair.fixes} strings={strings} />
      </div>
    </div>
  );
}
