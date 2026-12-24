/**
 * JSON to TypeScript declarations.
 *
 * Every value found at one place in the document is folded into one `Shape`, so
 * the output says what was there and nothing more: a key is optional only if an
 * object lacked it, and a union lists only the types that were seen. It works on
 * the value `JSON.parse` returns, because that is what the types will describe.
 */

import { parseJson } from './parse';
import type { Extras, JsonError } from './types';

export interface TypeScriptOptions {
  /** What to call the whole document. Anything that is not a type name is made into one. */
  root: string;
  style: 'interface' | 'type';
  export: boolean;
}

export type TypeScriptResult =
  | {
      ok: true;
      output: string;
      /** The root name actually used. */
      root: string;
      /** How many types were declared. */
      types: number;
      extras: Extras;
    }
  | { ok: false; fault: 'syntax'; error: JsonError }
  | { ok: false; fault: 'too-large' };

export function toTypeScript(text: string, options: TypeScriptOptions): TypeScriptResult {
  const parsed = parseJson(text);
  if (!parsed.ok) return { ok: false, fault: 'syntax', error: parsed.error };
  try {
    return { ok: true, ...declare(parsed.value, options), extras: parsed.extras };
  } catch (cause) {
    // The engine ran out of stack or of string length.
    if (cause instanceof RangeError) return { ok: false, fault: 'too-large' };
    throw cause;
  }
}

// --- What was found ----------------------------------------------------------

interface Shape {
  string?: true;
  number?: true;
  boolean?: true;
  null?: true;
  object?: ObjectShape;
  /** The items of every array found here, folded together. */
  array?: Shape;
}

interface ObjectShape {
  /** How many objects were folded in. A field seen fewer times than this is optional. */
  seen: number;
  fields: Map<string, { shape: Shape; seen: number }>;
  /** The same for two objects that would get the same declaration. */
  id: number;
}

function add(shape: Shape, value: unknown): void {
  if (value === null) shape.null = true;
  else if (Array.isArray(value)) {
    const items = (shape.array ??= {});
    for (const item of value) add(items, item);
  } else if (typeof value === 'object') {
    const object = (shape.object ??= { seen: 0, fields: new Map(), id: -1 });
    object.seen++;
    for (const key of Object.keys(value as object)) {
      let field = object.fields.get(key);
      if (!field) object.fields.set(key, (field = { shape: {}, seen: 0 }));
      field.seen++;
      add(field.shape, (value as Record<string, unknown>)[key]);
    }
  } else shape[typeof value as 'string' | 'number' | 'boolean'] = true;
}

/** Numbers the objects so that identical ones share an id. Key order is no difference. */
function identify(shape: Shape, ids: Map<string, number>): string {
  let text = `${shape.string ? 's' : ''}${shape.number ? 'n' : ''}${shape.boolean ? 'b' : ''}${shape.null ? '0' : ''}`;
  if (shape.array) text += `[${identify(shape.array, ids)}]`;
  if (shape.object) {
    const { fields, seen } = shape.object;
    const signature = [...fields]
      .map(([key, field]) => {
        const optional = field.seen < seen ? '?' : '';
        return `${JSON.stringify(key)}${optional}:${identify(field.shape, ids)}`;
      })
      .sort()
      .join();
    let id = ids.get(signature);
    if (id === undefined) ids.set(signature, (id = ids.size));
    shape.object.id = id;
    text += `{${id}}`;
  }
  return text;
}

// --- Names -------------------------------------------------------------------

/**
 * Global types a declaration must not take: it would hide the real one from the
 * rest of the file or, in a file with no import or export, merge with it.
 * All of ECMAScript's that JSON keys could spell, and the browser's likelier ones.
 */
const TAKEN = new Set(
  `AggregateError Array ArrayBuffer ArrayBufferLike ArrayBufferTypes ArrayBufferView ArrayIterator
  ArrayLike AsyncDisposable AsyncDisposableStack AsyncGenerator AsyncGeneratorFunction AsyncIterable
  AsyncIterableIterator AsyncIterator AsyncIteratorObject Atomics Awaited BigInt BigInt64Array
  BigIntToLocaleStringOptions BigUint64Array Boolean BuiltinIteratorReturn CallableFunction Capitalize
  ClassDecorator ConcatArray ConstructorParameters DataView Date DecoratorContext DecoratorMetadata
  DecoratorMetadataObject Disposable DisposableStack Error ErrorOptions EvalError Exclude Extract
  FinalizationRegistry FlatArray Float16Array Float32Array Float64Array Function Generator
  GeneratorFunction IArguments ImportAssertions ImportAttributes ImportCallOptions ImportMeta
  InstanceType Int16Array Int32Array Int8Array Intl Iterable IterableIterator Iterator IteratorObject
  IteratorResult IteratorReturnResult IteratorYieldResult JSON Lowercase Map MapIterator Math
  MethodDecorator NewableFunction NoInfer NonNullable Number Object Omit OmitThisParameter
  ParameterDecorator Parameters Partial Pick Promise PromiseFulfilledResult PromiseLike
  PromiseRejectedResult PromiseSettledResult PromiseWithResolvers PropertyDecorator PropertyDescriptor
  PropertyDescriptorMap PropertyKey Proxy ProxyHandler RangeError Readonly ReadonlyArray ReadonlyMap
  ReadonlySet ReadonlySetLike Record ReferenceError Reflect RegExp RegExpExecArray RegExpIndicesArray
  RegExpMatchArray RegExpStringIterator Required ReturnType Set SetIterator SharedArrayBuffer String
  StringIterator SuppressedError Symbol SyntaxError TemplateStringsArray Temporal ThisParameterType
  ThisType TypeError TypedPropertyDescriptor URIError Uint16Array Uint32Array Uint8Array
  Uint8ClampedArray Uncapitalize Uppercase WeakKey WeakKeyTypes WeakMap WeakRef WeakSet
  Algorithm Animatable Animation Attr Blob Body CSS Cache Client Clients Clipboard Comment Console
  Credential Crypto Document Element Enumerator Event External File GPU Gamepad Geolocation Headers
  Highlight History Image Keyframe Location Lock Navigation Navigator Node Notification Option
  Performance Permissions Plugin Range Report Request Response Sanitizer Scheduler Screen Selection
  Slottable Storage Text Touch Transferable Transformer URL Window Worker Worklet
  AudioData CacheStorage ClientTypes ClipboardItem CookieList DocumentType EventSource FileList
  FileSystem FontFace FormData FrameType ImageData KeyType LockInfo LoginStatus MediaDevices MediaError
  MediaImage MediaKeys MediaList MediaMetadata MediaProvider MediaSession MediaSource MediaStream
  MimeType NavigationType NodeList NotificationOptions PaymentAddress PaymentItem PaymentOptions
  PaymentRequest PaymentResponse PerformanceEntry PermissionName PermissionState PermissionStatus
  PhotoSettings PushSubscription ReportBody ReportList RequestInfo RequestInit RequestMode
  RequestPriority ResponseInit ResponseType ScreenOrientation ShareData StyleSheet TaskPriority
  TextTrack TimeRanges TouchList VideoConfiguration WebAssembly`.split(/\s+/),
);

/** Past this a key is a sentence, not a name. */
const MAX_NAME = 60;

/** A key as PascalCase. It may come back empty, or start with a digit. */
function pascal(text: string): string {
  // A key can be megabytes long, and only its start can matter.
  const start = text.slice(0, MAX_NAME * 4);
  const parts = start
    .normalize('NFC')
    .replace(/['’]/g, '')
    // Letters outside the basic plane are not allowed in names for older targets.
    .replace(/[\u{10000}-\u{10ffff}]/gu, ' ')
    .split(/[^\p{ID_Continue}]+|_+/u)
    .filter(Boolean);
  // USER_NAME is UserName, but userID and URL keep their capitals.
  const shouting = parts.length > 1 && !/\p{Ll}/u.test(start);
  let name = '';
  for (const part of parts) {
    const word = shouting ? part.toLowerCase() : part;
    if (name && name.length + word.length > MAX_NAME) break;
    name += word[0]!.toUpperCase() + word.slice(1, MAX_NAME);
  }
  return name;
}

const words = (name: string): string[] => name.match(/[A-Z]+(?![a-z])|[A-Z]?[^A-Z]+/g) ?? [];

const IRREGULAR: Record<string, string> = {
  Aliases: 'Alias', Analyses: 'Analysis', Axes: 'Axis', Bonuses: 'Bonus', Buses: 'Bus', Caches: 'Cache',
  Campuses: 'Campus', Canvases: 'Canvas', Children: 'Child', Cookies: 'Cookie', Criteria: 'Criterion',
  Heroes: 'Hero', Indices: 'Index', Lenses: 'Lens', Matrices: 'Matrix', Men: 'Man', Menus: 'Menu', Movies: 'Movie', People: 'Person',
  Quizzes: 'Quiz', Statuses: 'Status', Vertices: 'Vertex', Viruses: 'Virus', Women: 'Woman',
};
/** These end in s and are not plurals. */
const SINGULAR = /(ss|us|is|Alias|Canvas|Chaos|Goods|News|Sales|Series|Species)$/;

/** What to call one item of a list: `Endpoints` holds an `Endpoint`, `News` a `NewsItem`. */
function itemName(name: string): string {
  const last = words(name).at(-1) ?? '';
  const stem = name.slice(0, name.length - last.length);
  if (Object.hasOwn(IRREGULAR, last)) return stem + IRREGULAR[last];
  if (/[A-Z]{2}s$/.test(name)) return name.slice(0, -1); // IDs
  if (last.length > 3 && last.endsWith('s') && !SINGULAR.test(last)) {
    if (last.endsWith('ies')) return `${name.slice(0, -3)}y`;
    return name.slice(0, /(ss|sh|ch|x|zz)es$/.test(last) ? -2 : -1);
  }
  return `${name}Item`;
}

/**
 * One name for a type found in several places: what the places' names end with.
 * `BillingAddress` and `ShippingAddress` are an `Address`, `User1` and `User2` a `User`.
 */
function sharedName(names: string[], parent: string): string {
  if (names.length === 1) return names[0]!;
  const unnumbered = names.map((name) => words(name.replace(/\d+$/, '')));
  let shared = unnumbered[0]!;
  for (const other of unnumbered) {
    let length = 0;
    while (length < shared.length && shared.at(-1 - length) === other.at(-1 - length)) length++;
    shared = length ? shared.slice(-length) : [];
  }
  const name = shared.join('');
  // Years2024 and Years2025, made from the parent's name because a digit cannot start one.
  if (name === parent) return itemName(parent);
  // Too short to say anything, as with `createdBy` and `updatedBy`.
  return name.length > 2 && /^\p{ID_Start}/u.test(name) ? name : names[0]!;
}

class Names {
  private used = new Set<string>();
  private next = new Map<string, number>();

  private free(name: string) {
    // The regular patterns among the built-ins: MapConstructor, ClassFieldDecoratorContext.
    const base = name.replace(/Constructor(Like)?$/, '');
    return !this.used.has(name) && !TAKEN.has(base) && !/^Class[A-Z]\w*Decorator/.test(name);
  }

  /** The wanted name, or the longer one if that is taken, or a numbered one. */
  take(wanted: string, longer: string): string {
    let name = this.free(wanted) ? wanted : longer;
    if (!this.free(name)) {
      let n = this.next.get(wanted) ?? 2;
      while (!this.free(`${wanted}${n}`)) n++;
      this.next.set(wanted, n + 1);
      name = `${wanted}${n}`;
    }
    this.used.add(name);
    return name;
  }
}

// --- Writing -----------------------------------------------------------------

interface Declared {
  object: ObjectShape;
  /** What each place it was found in would call it. */
  wanted: string[];
  parent: string;
}

/** Object types, breadth first, so that the outermost get the plain names. */
function collect(root: Shape, rootName: string): Map<number, Declared> {
  const found = new Map<number, Declared>();
  const visit = (shape: Shape, name: string, parent: string) => {
    let inside = shape;
    let own = name;
    if (shape.array) {
      own = itemName(name);
      while (inside.array) {
        inside = inside.array;
        if (inside.object) meet(inside.object, own, parent);
      }
    }
    if (shape.object) meet(shape.object, name, parent);
  };
  const meet = (object: ObjectShape, name: string, parent: string) => {
    if (object.fields.size === 0) return;
    const known = found.get(object.id);
    if (!known) found.set(object.id, { object, wanted: [name], parent });
    else if (!known.wanted.includes(name) && known.wanted.length < 100) known.wanted.push(name);
  };

  visit(root, rootName, '');
  // A Map's iterator also reaches what is added while it runs.
  for (const { object, wanted } of found.values()) {
    const parent = wanted[0]!;
    for (const [key, { shape }] of object.fields) {
      if (!shape.object && !shape.array) continue;
      const name = pascal(key);
      const usable = /^\p{ID_Start}/u.test(name);
      const joined = parent + (name || 'Item');
      visit(shape, usable ? name : joined.length > MAX_NAME * 2 ? `Item${name}` : joined, parent);
    }
  }
  return found;
}

function declare(value: unknown, options: TypeScriptOptions) {
  const shape: Shape = {};
  add(shape, value);
  identify(shape, new Map());

  const asked = pascal(options.root);
  const rootName = /^\p{ID_Start}/u.test(asked) ? asked : `Root${asked}`;
  const names = new Names();
  const root = names.take(rootName, `${rootName}Root`);

  const found = collect(shape, rootName);
  const nameOf = new Map<number, string>();
  /* The document itself is a declaration of its own unless it is a plain object
     with keys, whose type is then the root. */
  const direct = shape.object && !shape.array && shape.object.fields.size > 0;
  for (const [id, { wanted, parent }] of found) {
    if (direct && id === shape.object!.id) nameOf.set(id, root);
    else {
      const name = sharedName(wanted, parent);
      nameOf.set(id, names.take(name, parent + name));
    }
  }

  const union = (type: Shape): string[] => {
    const parts: string[] = [];
    if (type.string) parts.push('string');
    if (type.number) parts.push('number');
    if (type.boolean) parts.push('boolean');
    if (type.object) {
      parts.push(type.object.fields.size ? nameOf.get(type.object.id)! : 'Record<string, unknown>');
    }
    if (type.array) {
      const items = union(type.array);
      parts.push(items.length > 1 ? `(${items.join(' | ')})[]` : `${items[0]}[]`);
    }
    if (type.null) parts.push('null');
    return parts.length ? parts : ['unknown'];
  };
  const write = (type: Shape) => union(type).join(' | ');

  const prefix = options.export ? 'export ' : '';
  const blocks: string[] = [];
  if (!direct) blocks.push(`${prefix}type ${root} = ${write(shape)};`);
  for (const [id, { object }] of found) {
    const name = nameOf.get(id)!;
    const lines = [...object.fields].map(
      ([key, field]) => `  ${property(key)}${field.seen < object.seen ? '?' : ''}: ${write(field.shape)};`,
    );
    blocks.push(
      options.style === 'type'
        ? `${prefix}type ${name} = {\n${lines.join('\n')}\n};`
        : `${prefix}interface ${name} {\n${lines.join('\n')}\n}`,
    );
  }
  return { output: blocks.join('\n\n'), root, types: blocks.length };
}

/** Quotes whatever is not plainly an identifier. Other scripts are legal bare, but not everywhere. */
function property(key: string): string {
  if (/^[A-Za-z_$][\w$]*$/.test(key)) return key;
  // Some compilers end the line at these two, even inside quotes.
  return JSON.stringify(key).replace(/[\u2028\u2029]/g, (char) =>
    char === '\u2028' ? '\\u2028' : '\\u2029',
  );
}
