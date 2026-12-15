import { types as t } from "@marko/compiler";

import {
  type Node,
  NodeType,
  type Parsed,
  type Range,
  type Repeatable,
  type Repeated,
} from "../../../parser";
import { ScriptParser } from "./script-parser";

export type Scope = ProgramScope | TagScope;

export interface ProgramScope {
  parent: undefined;
  hoists: false;
  bindings: Bindings;
  mutatedVars?: Map<Node.ParentNode, VarBinding[]>;
}

export interface TagScope {
  parent: Scope;
  hoists: boolean;
  bindings: undefined | Bindings;
  /** The variables each tag in the scope declares that are assigned to. */
  mutatedVars?: Map<Node.ParentNode, VarBinding[]>;
}

export type Binding = VarBinding | ParamBinding | HoistedBinding;

export interface VarBinding {
  type: BindingType.var;
  name: string;
  node: Node.ParentNode;
  scope: Scope;
  hoisted: boolean;
  mutated: boolean;
  range: Range;
  sourceName: string | undefined;
  objectPath: string | undefined;
}

export interface ParamBinding {
  type: BindingType.param;
  name: string;
  node: Node.ParentNode;
  scope: Scope;
  hoisted: false;
}

export interface HoistedBinding {
  type: BindingType.hoisted;
  scope: Scope;
  bindings: Repeated<VarBinding>;
  hoisted: false;
}

export enum BindingType {
  var,
  param,
  hoisted,
}

interface Mutation {
  start: number;
  binding: VarBinding;
}

/** A read of a `client` or `server` binding by code the other side may run. */
interface PlatformRead {
  start: number;
  name: string;
  shorthand: boolean;
}

export type Reference = Mutation | PlatformRead;

/** The names a walk resolves, and what it does with each read or write of one. */
interface Track {
  has(name: string): boolean;
  read?(id: t.Identifier, shorthand: boolean): void;
  write?(id: t.Identifier): void;
}

interface Ref {
  id: t.Identifier;
  read: boolean;
  shorthand: boolean;
}

type Bindings = { [name: string]: Binding };

const VISITOR_KEYS = (t as any).VISITOR_KEYS as Record<string, string[]>;
/**
 * The keys to walk in a node: none for the nodes only Babel's parser makes
 * when recovering from an error (eg a `TSTypeCastExpression`).
 */
const getVisitorKeys = (node: t.Node) => VISITOR_KEYS[node.type] || [];
const TS_EXPRESSIONS = new Set([
  "TSAsExpression",
  "TSSatisfiesExpression",
  "TSNonNullExpression",
  "TSTypeAssertion",
  "TSInstantiationExpression",
]);
const ATTR_UNNAMED = "value";
const Scopes = new WeakMap<NonNullable<Node.ParentNode["body"]>, Scope>();
const BoundAttrValueRange = new WeakMap<
  Node.AttrValue,
  {
    value: Range;
    types: undefined | Range;
    member:
      | undefined
      | (Range & {
          computed: boolean;
        });
  }
>();

/**
 * Traverses the Marko tree and analyzes the bindings.
 */
export function crawlProgramScope(
  parsed: Parsed,
  ast: ScriptParser,
  platformBindings: PlatformBinding[],
) {
  const { program } = parsed;
  const references: Reference[] = [];
  const potentialHoists: VarBinding[] = [];
  const potentialMutations = new Map<Scope, Repeated<t.Node>>();
  const analyzeMutations = hasTagVars(program.body);
  const programScope: ProgramScope = {
    parent: undefined,
    hoists: false,
    bindings: {},
  };

  programScope.bindings.input = {
    type: BindingType.param,
    name: "input",
    node: program,
    scope: programScope,
    hoisted: false,
  };

  visit(program.body, programScope);
  Scopes.set(program.body, programScope);

  for (const binding of potentialHoists) {
    const { scope, name } = binding as VarBinding;
    let curParent = scope.parent;

    while (curParent) {
      const parentBinding = curParent.bindings?.[name];

      if (parentBinding) {
        if (parentBinding.type === BindingType.hoisted) {
          binding.hoisted = true;
          parentBinding.bindings.push(binding);
        }

        break;
      }

      if (curParent === programScope) {
        binding.hoisted = true;
        programScope.bindings![name] = {
          type: BindingType.hoisted,
          scope: programScope,
          bindings: [binding],
          hoisted: false,
        };
        break;
      }

      curParent = curParent.parent;
    }

    if (binding.hoisted) {
      scope.hoists = true;
      curParent = scope.parent;
      while (curParent && !curParent.hoists && curParent !== programScope) {
        curParent.hoists = true;
        curParent = curParent.parent;
      }
    }
  }

  for (const [scope, nodes] of potentialMutations) {
    trackAll(nodes, {
      has: (name) => !!resolveWritableVar(scope, name),
      write(id) {
        const binding = resolveWritableVar(scope, id.name);
        if (binding) {
          markMutated(binding);
          references.push({ start: id.start!, binding });
        }
      },
    });
  }

  trackPlatformReads(parsed, ast, platformBindings, references);
  return references.sort(byStart);

  function visit(body: Node.ChildNode[], parentScope: Scope) {
    for (const child of body) {
      switch (child.type) {
        case NodeType.Tag:
        case NodeType.AttrTag: {
          if (child.var) {
            parentScope.bindings ??= {};

            const tagVar = ast.tagVar(child.var);

            if (tagVar) {
              checkForMutations(parentScope, tagVar);

              for (const id of getVarIdentifiers(
                parsed,
                tagVar,
                "",
                ATTR_UNNAMED,
              )) {
                const { name, range, objectPath, sourceName } = id;
                const binding: VarBinding = (parentScope.bindings[name] = {
                  type: BindingType.var,
                  name,
                  node: child,
                  scope: parentScope,
                  hoisted: false,
                  mutated: false,
                  range,
                  objectPath,
                  sourceName,
                });

                potentialHoists.push(binding);
              }
            }
          }

          if (child.body) {
            const bodyScope: Scope = {
              parent: parentScope,
              hoists: false,
              bindings: {},
            };

            if (analyzeMutations && child.params) {
              bodyScope.bindings ??= {};

              const parsedParams = ast.tagParams(child.params);

              if (parsedParams) {
                for (const param of parsedParams) {
                  checkForMutations(bodyScope, param);
                  for (const name of getIdentifiers(param)) {
                    bodyScope.bindings[name] = {
                      type: BindingType.param,
                      name,
                      node: child,
                      scope: bodyScope,
                      hoisted: false,
                    };
                  }
                }
              }
            }

            const scriptBody = analyzeMutations && ast.scriptBody(child);
            if (scriptBody) {
              const nodes = potentialMutations.get(parentScope);
              if (nodes) {
                nodes.push(...scriptBody);
              } else {
                potentialMutations.set(parentScope, [
                  ...scriptBody,
                ] as Repeated<t.Node>);
              }
            } else {
              visit(child.body, bodyScope);
            }
            Scopes.set(child.body, bodyScope);
          }

          if (child.attrs) {
            for (const attr of child.attrs) {
              switch (attr.type) {
                case NodeType.AttrSpread: {
                  if (analyzeMutations) {
                    checkForMutations(parentScope, ast.attrSpread(attr));
                  }
                  break;
                }
                case NodeType.AttrNamed: {
                  switch (attr.value?.type) {
                    case NodeType.AttrValue: {
                      if (!analyzeMutations && !attr.value.bound) break;

                      let parsedValue = ast.attrValue(attr.value);

                      if (parsedValue) {
                        if (!attr.value.bound) {
                          checkForMutations(parentScope, parsedValue);
                        } else {
                          let types: Range | undefined;
                          if (
                            parsedValue.type === "TSAsExpression" ||
                            parsedValue.type === "TSSatisfiesExpression"
                          ) {
                            types = {
                              start: parsedValue.expression.end! + 1,
                              end: parsedValue.end!,
                            };
                            parsedValue = parsedValue.expression;
                          }

                          if (parsedValue.type === "Identifier") {
                            const binding = resolveWritableVar(
                              parentScope,
                              parsedValue.name,
                            );
                            if (binding) markMutated(binding);

                            BoundAttrValueRange.set(attr.value, {
                              types,
                              value: {
                                start: parsedValue.start!,
                                end: parsedValue.end!,
                              },
                              member: undefined,
                            });
                          } else if (parsedValue.type === "MemberExpression") {
                            BoundAttrValueRange.set(attr.value, {
                              types,
                              value: {
                                start: parsedValue.start!,
                                end: parsedValue.property.start! - 1,
                              },
                              member: {
                                start: parsedValue.property.start!,
                                end: parsedValue.property.end!,
                                computed: parsedValue.computed,
                              },
                            });
                          }
                        }
                      }

                      break;
                    }

                    case NodeType.AttrMethod: {
                      if (analyzeMutations) {
                        checkForMutations(
                          parentScope,
                          ast.attrMethod(attr.value),
                        );
                      }
                      break;
                    }
                  }
                  break;
                }
              }
            }
          }

          break;
        }
      }
    }
  }

  function checkForMutations(scope: Scope, node?: t.Node) {
    if (node) {
      traverse(node, (child) => {
        // Since the root will always be an expression it's impossible
        // to hit a "FunctionDeclaration" without first going through
        // a a different function context. So we don't need to track it.
        // case "FunctionDeclaration":
        switch (child.type) {
          case "FunctionDeclaration":
          case "FunctionExpression":
          case "ObjectMethod":
          case "ArrowFunctionExpression":
          case "ClassMethod":
          case "ClassPrivateMethod": {
            const nodes = potentialMutations.get(scope);
            if (nodes) {
              nodes.push(child);
            } else {
              potentialMutations.set(scope, [child]);
            }
            return true;
          }
        }
      });
    }
  }
}

export interface ProgramBinding {
  name: string;
  sources: Repeated<Range>;
}

export function getProgramBindings(node: Node.Program) {
  const { bindings } = Scopes.get(node.body)!;
  let hoists: Repeatable<ProgramBinding>;
  let vars: Repeatable<ProgramBinding>;

  for (const key in bindings) {
    const binding = bindings[key];
    switch (binding.type) {
      case BindingType.hoisted: {
        const hoist: ProgramBinding = {
          name: key,
          sources: binding.bindings.map((it) => it.range) as Repeated<Range>,
        };
        if (hoists) {
          hoists.push(hoist);
        } else {
          hoists = [hoist];
        }
        break;
      }
      case BindingType.var: {
        const tagVar: ProgramBinding = {
          name: key,
          sources: [binding.range],
        };
        if (vars) {
          vars.push(tagVar);
        } else {
          vars = [tagVar];
        }
        break;
      }
    }
  }

  if (hoists || vars) {
    return {
      all: (vars
        ? hoists
          ? [...vars, ...hoists]
          : vars
        : hoists) as Repeated<ProgramBinding>,
      vars,
      hoists,
    };
  }
}

export interface PlatformBinding {
  name: string;
  platform: Platform;
  range: Range;
}

export type Platform = "client" | "server";

/** The bindings of `client` and `server` statements, which the other side leaves `undefined`. */
export function getPlatformBindings(
  { code, program }: Parsed,
  ast: ScriptParser,
) {
  const bindings: PlatformBinding[] = [];

  for (const node of program.static) {
    if (node.type !== NodeType.Static) continue;
    const platform = getPlatform(code, node);
    if (!platform) continue;
    let statements = ast.static(node);
    if (statements?.length === 1 && statements[0].type === "BlockStatement") {
      statements = statements[0].body;
    }

    for (const statement of statements || []) {
      for (const id of Object.values(t.getOuterBindingIdentifiers(statement))) {
        bindings.push({
          name: id.name,
          platform,
          range: { start: id.start!, end: id.end! },
        });
      }
    }
  }

  return bindings;
}

/**
 * The reads of `client` and `server` bindings in module code a side they are
 * not on runs: `static` and `export` statements, and the other side's.
 */
function trackPlatformReads(
  { code, program }: Parsed,
  ast: ScriptParser,
  bindings: PlatformBinding[],
  references: Reference[],
) {
  for (const node of program.static) {
    let statements: t.Statement[] | undefined;
    let platform: Platform | undefined;
    if (node.type === NodeType.Static) {
      statements = ast.static(node);
      platform = getPlatform(code, node);
    } else if (node.type === NodeType.Export) {
      const statement = ast.export(node);
      statements = statement && [statement];
    }
    if (!statements) continue;

    const names = new Set(
      bindings
        .filter((binding) => binding.platform !== platform)
        .map(({ name }) => name),
    );
    trackAll(statements, {
      has: (name) => names.has(name),
      read(id, shorthand) {
        references.push({ start: id.start!, name: id.name, shorthand });
      },
    });
  }
}

function getPlatform(code: string, node: Node.Static) {
  for (const platform of ["client", "server"] as const) {
    if (code.startsWith(platform, node.start)) return platform;
  }
}

export function getMutatedVars(tag: Node.Tag) {
  return Scopes.get(tag.parent.body!)?.mutatedVars?.get(tag);
}

export function getHoistSources(body: Node.ParentNode["body"]) {
  let result: Repeatable<VarBinding>;

  if (body) {
    const { bindings } = Scopes.get(body)!;

    for (const key in bindings) {
      const binding = bindings[key];
      if (binding.hoisted) {
        if (result) {
          result.push(binding as VarBinding);
        } else {
          result = [binding as VarBinding];
        }
      }
    }
  }

  return result;
}

export function isMutatedVar(node: Node.ParentNode, name: string) {
  const scope = Scopes.get(node.body!);
  const binding = scope && resolveWritableVar(scope, name);
  return binding ? binding.mutated : false;
}

export function hasHoists(node: Node.Tag) {
  return node.body ? Scopes.get(node.body)!.hoists : false;
}

export function getBoundAttrRange(value: Node.AttrValue) {
  return BoundAttrValueRange.get(value);
}

function hasTagVars(body: Node.ParentNode["body"]): boolean {
  if (body) {
    for (const child of body) {
      switch (child.type) {
        case NodeType.Tag:
        case NodeType.AttrTag:
          if (child.var || hasTagVars(child.body)) {
            return true;
          }
          break;
      }
    }
  }

  return false;
}

function resolveWritableVar(scope: Scope, name: string) {
  let curScope: Scope | undefined = scope;
  do {
    const binding = curScope.bindings?.[name];
    if (binding) {
      return binding.type === BindingType.var &&
        binding.sourceName !== undefined
        ? binding
        : undefined;
    }
  } while ((curScope = curScope.parent));
}

function* getIdentifiers(
  lVal: t.LVal | t.VoidPattern,
): Generator<string, void> {
  for (const id of getIdentifierNodes(lVal)) {
    yield id.name;
  }
}

function* getIdentifierNodes(lVal: t.Node): Generator<t.Identifier, void> {
  switch (lVal.type) {
    case "Identifier":
      yield lVal;
      break;
    case "ObjectPattern":
      for (const prop of lVal.properties) {
        if (prop.type === "RestElement") {
          yield* getIdentifierNodes(prop.argument);
        } else {
          yield* getIdentifierNodes(prop.value);
        }
      }
      break;
    case "ArrayPattern":
      for (const element of lVal.elements) {
        if (element) {
          if (element.type === "RestElement") {
            yield* getIdentifierNodes(element.argument);
          } else {
            yield* getIdentifierNodes(element);
          }
        }
      }
      break;
    case "AssignmentPattern":
      yield* getIdentifierNodes(lVal.left);
      break;
  }
}

function* getVarIdentifiers(
  parsed: Parsed,
  lVal: t.LVal | t.VoidPattern,
  objectPath: string,
  sourceName?: string,
): Generator<{
  name: string;
  range: Range;
  objectPath: string;
  sourceName: string | undefined;
}> {
  switch (lVal.type) {
    case "Identifier":
      yield {
        name: lVal.name,
        range: { start: lVal.start!, end: lVal.start! + lVal.name.length },
        objectPath,
        sourceName,
      };
      break;
    case "ObjectPattern":
      for (const prop of lVal.properties) {
        if (prop.type === "RestElement") {
          yield* getVarIdentifiers(
            parsed,
            prop.argument,
            objectPath,
            sourceName,
          );
        } else {
          let sourceName: string;
          let accessor: string;

          if (prop.key.type === "Identifier") {
            sourceName = prop.key.name;
            accessor = `.${sourceName}`;
          } else {
            sourceName = parsed.read(prop.key as Range);
            accessor = `[${sourceName}]`;
          }

          yield* getVarIdentifiers(
            parsed,
            prop.value as t.LVal,
            objectPath + accessor,
            sourceName,
          );
        }
      }
      break;
    case "ArrayPattern": {
      let i = -1;
      for (const element of lVal.elements) {
        i++;
        if (element) {
          if (element.type === "RestElement") {
            // TODO: technically this is wrong, but it's not worth the effort to fix it
            // Ideally when destructuring we should handle nested spreads with an array
            // destructuring at the end, eg:
            // const [a, ...[b, ...[c]]] = [1, 2, 3];
            yield* getVarIdentifiers(parsed, element.argument, objectPath);
          } else {
            yield* getVarIdentifiers(parsed, element, objectPath + `[${i}]`);
          }
        }
      }
      break;
    }
    case "AssignmentPattern":
      yield* getVarIdentifiers(parsed, lVal.left, objectPath, sourceName);
      break;
  }
}

function trackAll(nodes: t.Node[], track: Track) {
  const shadows = new Set<string>();
  const refs: Ref[] = [];
  for (const node of nodes) {
    trackReferences(node, undefined, undefined, track, shadows, refs);
  }

  flushReferences(track, shadows, refs);
}

function trackReferences(
  node: t.Node | null | void,
  parent: t.Node | undefined,
  grandparent: t.Node | undefined,
  track: Track,
  parentBlockShadows: Set<string>,
  parentBlockRefs: Ref[],
): void {
  if (!node || (node.type.startsWith("TS") && !TS_EXPRESSIONS.has(node.type))) {
    return;
  }

  let blockShadows = parentBlockShadows;
  let blockRefs = parentBlockRefs;

  switch (node.type) {
    case "BlockStatement":
      if (blockRefs === parentBlockRefs) {
        blockShadows = new Set(blockShadows);
        blockRefs = [];
      }
      break;
    case "ForInStatement":
    case "ForOfStatement":
      if (track.write && node.left.type !== "VariableDeclaration") {
        for (const id of getIdentifierNodes(node.left)) {
          parentBlockRefs.push(write(id));
        }
      }

      blockShadows = new Set(blockShadows);
      blockRefs = [];
      break;
    case "ForStatement":
      blockShadows = new Set(blockShadows);
      blockRefs = [];
      break;
    case "ArrowFunctionExpression":
      blockShadows = new Set(blockShadows);
      blockRefs = [];

      for (const param of node.params) {
        trackShadows(param, track, blockShadows);
      }

      break;
    case "ObjectMethod":
    case "ClassMethod":
    case "ClassPrivateMethod":
      blockShadows = new Set(blockShadows);
      blockRefs = [];

      for (const param of node.params) {
        trackShadows(param, track, blockShadows);
      }

      break;
    case "FunctionExpression":
      blockShadows = new Set(blockShadows);
      blockRefs = [];

      if (node.id) {
        trackShadows(node.id, track, blockShadows);
      }

      for (const param of node.params) {
        trackShadows(param, track, blockShadows);
      }

      break;
    case "FunctionDeclaration":
      if (node.id) {
        trackShadows(node.id, track, parentBlockShadows);
      }

      blockShadows = new Set(blockShadows);
      blockRefs = [];

      for (const param of node.params) {
        trackShadows(param, track, blockShadows);
      }

      break;
    case "ClassExpression":
      blockShadows = new Set(blockShadows);
      blockRefs = [];

      if (node.id) {
        trackShadows(node.id, track, blockShadows);
      }
      break;
    case "ClassDeclaration":
      if (node.id) {
        trackShadows(node.id, track, parentBlockShadows);
      }

      blockShadows = new Set(blockShadows);
      blockRefs = [];

      break;
    case "CatchClause":
      blockShadows = new Set(blockShadows);
      blockRefs = [];

      if (node.param) {
        trackShadows(node.param, track, blockShadows);
      }
      break;
    case "VariableDeclaration":
      for (const decl of node.declarations) {
        trackShadows(decl.id, track, blockShadows);
      }
      break;
    case "UpdateExpression":
      if (track.write && node.argument.type === "Identifier") {
        parentBlockRefs.push(write(node.argument));
      }
      break;
    case "AssignmentExpression":
      if (track.write) {
        for (const id of getIdentifierNodes(node.left)) {
          parentBlockRefs.push(write(id));
        }
      }
      break;
    case "Identifier":
      if (
        track.read &&
        parent &&
        parent.type !== "ExportSpecifier" &&
        track.has(node.name) &&
        t.isReferenced(node, parent, grandparent)
      ) {
        parentBlockRefs.push({
          id: node,
          read: true,
          shorthand:
            parent.type === "ObjectProperty" &&
            parent.shorthand &&
            parent.value === node,
        });
      }
      break;
  }

  for (const key of getVisitorKeys(node)) {
    const child = (node as any)[key] as void | null | t.Node | t.Node[];

    if (Array.isArray(child)) {
      for (const item of child) {
        trackReferences(item, node, parent, track, blockShadows, blockRefs);
      }
    } else {
      trackReferences(child, node, parent, track, blockShadows, blockRefs);
    }
  }

  if (blockRefs !== parentBlockRefs && blockRefs.length) {
    flushReferences(track, blockShadows, blockRefs);
  }
}

function write(id: t.Identifier): Ref {
  return { id, read: false, shorthand: false };
}

function markMutated(binding: VarBinding) {
  if (binding.mutated) return;
  binding.mutated = true;
  // Kept on the scope, which each crawl of a template creates anew.
  const mutatedVars = (binding.scope.mutatedVars ??= new Map());
  const vars = mutatedVars.get(binding.node);
  if (vars) {
    // In the order the tag declares them, whichever is assigned to first.
    let i = vars.length;
    while (i && vars[i - 1].range.start > binding.range.start) i--;
    vars.splice(i, 0, binding);
  } else {
    mutatedVars.set(binding.node, [binding]);
  }
}

function flushReferences(
  track: Track,
  blockShadows: Set<string>,
  blockRefs: Ref[],
) {
  for (const { id, read, shorthand } of blockRefs) {
    if (id.start == null || blockShadows.has(id.name)) continue;
    if (read) track.read!(id, shorthand);
    else track.write!(id);
  }
}

function trackShadows(
  node: t.LVal | t.VoidPattern,
  track: Track,
  shadows: Set<string>,
) {
  for (const name of getIdentifiers(node)) {
    if (track.has(name)) {
      shadows.add(name);
    }
  }
}

/**
 * Traverse a babel AST and calls enter for each node.
 */
function traverse(
  node: t.Node | null | void,
  enter: (node: t.Node) => void | boolean, // return true to stop traversing
): void {
  if (!node) return;
  if (enter(node)) return;
  for (const key of getVisitorKeys(node)) {
    const child = (node as any)[key] as void | null | t.Node | t.Node[];

    if (Array.isArray(child)) {
      for (const item of child) {
        traverse(item, enter);
      }
    } else {
      traverse(child, enter);
    }
  }
}

function byStart(a: { start: number }, b: { start: number }) {
  return a.start - b.start;
}
