import { VISITOR_KEYS } from "@marko/compiler/internal/babel/parser";
import type * as t from "@marko/compiler/types";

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
  /** In a pattern, how the object (or array) it is of is read (eg `?.["a"]`). */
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

export interface Mutation {
  start: number;
  binding: VarBinding;
  /** Whether it is also the property read, as in `({ x } = y)`. */
  shorthand: boolean;
}

type AssignedName = Pick<t.Identifier, "name" | "start"> &
  Pick<Mutation, "shorthand">;

type Bindings = { [name: string]: Binding };

/**
 * The keys to walk in a node: none for the nodes only Babel's parser makes
 * when recovering from an error (eg a `TSTypeCastExpression`).
 */
const getVisitorKeys = (node: t.Node): readonly string[] =>
  (VISITOR_KEYS as Record<string, readonly string[]>)[node.type] || [];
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
export function crawlProgramScope(parsed: Parsed, ast: ScriptParser) {
  const { program } = parsed;
  const mutations: Mutation[] = [];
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
    const shadows = new Set<string>();
    const blockMutations: AssignedName[] = [];
    for (const node of nodes) {
      trackMutations(node, scope, mutations, shadows, blockMutations);
    }

    flushMutations(scope, mutations, shadows, blockMutations);
  }

  if (mutations.length) {
    return mutations.sort(byStart) as Repeated<Mutation>;
  }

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
                undefined,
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
  /** Whether a pattern's property has the name too, as in `{ x }`. */
  shorthand: boolean;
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
          shorthand: binding.bindings.some((it) => it.sourceName === it.name),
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
          shorthand: binding.sourceName === key,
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
  for (const id of getAssignedNames(lVal)) {
    yield id.name;
  }
}

function* getAssignedNames(
  lVal: t.Node,
  shorthand = false,
): Generator<AssignedName, void> {
  switch (lVal.type) {
    case "Identifier":
      yield { name: lVal.name, start: lVal.start, shorthand };
      break;
    case "ObjectPattern":
      for (const prop of lVal.properties) {
        if (prop.type === "RestElement") {
          yield* getAssignedNames(prop.argument);
        } else {
          yield* getAssignedNames(prop.value, prop.shorthand);
        }
      }
      break;
    case "ArrayPattern":
      for (const element of lVal.elements) {
        if (element) {
          if (element.type === "RestElement") {
            yield* getAssignedNames(element.argument);
          } else {
            yield* getAssignedNames(element);
          }
        }
      }
      break;
    case "AssignmentPattern":
      yield* getAssignedNames(lVal.left, shorthand);
      break;
  }
}

function* getVarIdentifiers(
  parsed: Parsed,
  lVal: t.LVal | t.VoidPattern,
  objectPath: string | undefined,
  sourceName?: string,
  path = "",
): Generator<{
  name: string;
  range: Range;
  objectPath: string | undefined;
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
          yield* getVarIdentifiers(parsed, prop.argument, path);
        } else {
          let sourceName: string;
          let key: string;

          if (prop.key.type === "Identifier") {
            sourceName = prop.key.name;
            key = JSON.stringify(sourceName);
          } else if (prop.key.type === "StringLiteral") {
            sourceName = prop.key.value;
            key = JSON.stringify(sourceName);
          } else {
            sourceName = parsed.read(prop.key as Range);
            key = sourceName;
          }

          yield* getVarIdentifiers(
            parsed,
            prop.value as t.LVal,
            path,
            sourceName,
            `${path}?.[${key}]`,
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
            yield* getVarIdentifiers(parsed, element.argument, path);
          } else {
            yield* getVarIdentifiers(
              parsed,
              element,
              path,
              undefined,
              `${path}?.[${i}]`,
            );
          }
        }
      }
      break;
    }
    case "AssignmentPattern":
      yield* getVarIdentifiers(parsed, lVal.left, objectPath, sourceName, path);
      break;
  }
}

function trackMutations(
  node: t.Node,
  scope: Scope,
  mutations: Mutation[],
  parentBlockShadows: Set<string>,
  parentBlockMutations: AssignedName[],
): void {
  let blockShadows = parentBlockShadows;
  let blockMutations = parentBlockMutations;

  switch (node.type) {
    case "BlockStatement":
      if (blockMutations === parentBlockMutations) {
        blockShadows = new Set(blockShadows);
        blockMutations = [];
      }
      break;
    case "ForInStatement":
    case "ForOfStatement":
      if (node.left.type !== "VariableDeclaration") {
        parentBlockMutations.push(...getAssignedNames(node.left));
      }

      blockShadows = new Set(blockShadows);
      blockMutations = [];
      break;
    case "ForStatement":
      blockShadows = new Set(blockShadows);
      blockMutations = [];
      break;
    case "ArrowFunctionExpression":
      blockShadows = new Set(blockShadows);
      blockMutations = [];

      for (const param of node.params) {
        trackShadows(param, scope, blockShadows);
      }

      break;
    case "ObjectMethod":
    case "ClassMethod":
    case "ClassPrivateMethod":
      blockShadows = new Set(blockShadows);
      blockMutations = [];

      for (const param of node.params) {
        trackShadows(param, scope, blockShadows);
      }

      break;
    case "FunctionExpression":
      blockShadows = new Set(blockShadows);
      blockMutations = [];

      if (node.id) {
        trackShadows(node.id, scope, blockShadows);
      }

      for (const param of node.params) {
        trackShadows(param, scope, blockShadows);
      }

      break;
    case "FunctionDeclaration":
      if (node.id) {
        trackShadows(node.id, scope, parentBlockShadows);
      }

      blockShadows = new Set(blockShadows);
      blockMutations = [];

      for (const param of node.params) {
        trackShadows(param, scope, blockShadows);
      }

      break;
    case "ClassExpression":
      blockShadows = new Set(blockShadows);
      blockMutations = [];

      if (node.id) {
        trackShadows(node.id, scope, blockShadows);
      }
      break;
    case "ClassDeclaration":
      if (node.id) {
        trackShadows(node.id, scope, parentBlockShadows);
      }

      blockShadows = new Set(blockShadows);
      blockMutations = [];

      break;
    case "CatchClause":
      blockShadows = new Set(blockShadows);
      blockMutations = [];

      if (node.param) {
        trackShadows(node.param, scope, blockShadows);
      }
      break;
    case "VariableDeclaration":
      for (const decl of node.declarations) {
        trackShadows(decl.id, scope, blockShadows);
      }
      break;
    case "UpdateExpression":
      parentBlockMutations.push(...getAssignedNames(node.argument));
      break;
    case "AssignmentExpression":
      parentBlockMutations.push(...getAssignedNames(node.left));
      break;
  }

  for (const key of getVisitorKeys(node)) {
    const child = (node as any)[key] as
      void | null | t.Node | (t.Node | null)[];

    if (Array.isArray(child)) {
      for (const item of child) {
        if (item) {
          trackMutations(item, scope, mutations, blockShadows, blockMutations);
        }
      }
    } else if (child) {
      trackMutations(child, scope, mutations, blockShadows, blockMutations);
    }
  }

  if (blockMutations !== parentBlockMutations && blockMutations.length) {
    flushMutations(scope, mutations, blockShadows, blockMutations);
  }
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

function flushMutations(
  scope: Scope,
  mutations: Mutation[],
  blockShadows: Set<string>,
  blockMutations: AssignedName[],
) {
  for (const { name, start, shorthand } of blockMutations) {
    if (start == null || blockShadows.has(name)) continue;
    const binding = resolveWritableVar(scope, name);
    // One above its tag, which Marko does not allow, is left as it is: an
    // assignment to a hoisted variable, which TypeScript reports.
    if (binding && start >= binding.range.start) {
      markMutated(binding);
      mutations.push({ start, binding, shorthand });
    }
  }
}

function trackShadows(
  node: t.LVal | t.VoidPattern,
  scope: Scope,
  shadows: Set<string>,
) {
  for (const name of getIdentifiers(node)) {
    if (resolveWritableVar(scope, name)) {
      shadows.add(name);
    }
  }
}

/**
 * Traverse a babel AST and calls enter for each node.
 */
function traverse(
  node: t.Node,
  enter: (node: t.Node) => void | boolean, // return true to stop traversing
): void {
  if (enter(node)) return;
  for (const key of getVisitorKeys(node)) {
    const child = (node as any)[key] as
      void | null | t.Node | (t.Node | null)[];

    if (Array.isArray(child)) {
      for (const item of child) {
        if (item) traverse(item, enter);
      }
    } else if (child) {
      traverse(child, enter);
    }
  }
}

function byStart(a: { start: number }, b: { start: number }) {
  return a.start - b.start;
}
