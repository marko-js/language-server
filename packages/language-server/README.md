# Marko Language Server

Implements [language-server-protocol](https://github.com/Microsoft/language-server-protocol)

_Marko VSCode_ is the name of the VSCode client consuming this
`marko-language-server`. But any editor that is compatible with the Language
Server Protocol can create clients that can use the features provided by this
language server.

## TypeScript features

This server provides Marko's own features: tag name completion, hover and
definitions, completion of linked file paths in attribute values, formatting,
compiler diagnostics, and the HTML and CSS inside templates. TypeScript
features in templates (hover, completion, including attribute names,
definitions, references, rename and type errors in their script) come from
TypeScript 7's own language server, which reads `.marko` files through the
[`@marko/language-tools` content mapper](../language-tools#type-checking-marko-with-typescript).
An editor runs both servers for `.marko` files.

This server answers renames and document highlights only in the CSS of
templates, and TypeScript answers them in their script. A client that asks
only one server for them (eg Zed, which asks the first that offers them) can
pass `leaveToTypeScript` with the `typescript` option: a list of the features
this server then does not offer, so the client asks TypeScript. `typescript`
says which templates TypeScript serves:

- `"configured"`: those of projects whose tsconfig (or jsconfig) names a
  content mapper for `.marko`.
- `true`: every template, eg VS Code's, which gives TypeScript a mapper for
  templates outside such a project.

What `leaveToTypeScript` lists:

- `"rename"`: prepare rename and rename (`renameProvider`).
- `"documentHighlight"`: document highlights (`documentHighlightProvider`).

It takes effect only with `typescript` set to `true` or `"configured"`. The
server's capabilities are fixed when it starts, so with `"configured"`, a
template outside a project naming the content mapper gets what is listed from
neither server.
