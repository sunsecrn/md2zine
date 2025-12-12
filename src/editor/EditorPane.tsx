import Editor, { useMonaco } from "@monaco-editor/react";
import * as Monaco from "monaco-editor";
import { useEffect, useMemo } from "react";
import { useDocStore } from "../state/store";
import { debounce } from "../utils/debounce";
import { editorOptions } from "./monacoConfig";

export default function EditorPane() {
  const source = useDocStore((s) => s.source);
  const setSource = useDocStore((s) => s.setSource);
  const monaco = useMonaco();

  const handleChange = useMemo(
    () =>
      debounce((value?: string) => {
        setSource(value ?? "");
      }, 180),
    [setSource],
  );

  const characters = source.length;
  const lines = source.split("\n").length;

  useEffect(() => {
    if (!monaco) return;
    const provider = monaco.languages.registerCompletionItemProvider("markdown", {
      triggerCharacters: [":"],
      provideCompletionItems: (model, position) => {
        const textUntil = model.getValueInRange({
          startLineNumber: position.lineNumber,
          startColumn: 1,
          endLineNumber: position.lineNumber,
          endColumn: position.column,
        });
        const trimmed = textUntil.trimStart();
        const hasPrefix = trimmed.startsWith(":::");
        const replaceRange: Monaco.IRange = hasPrefix
          ? {
              startLineNumber: position.lineNumber,
              startColumn: position.column,
              endLineNumber: position.lineNumber,
              endColumn: position.column,
            }
          : {
              startLineNumber: position.lineNumber,
              startColumn: Math.max(1, position.column - 1),
              endLineNumber: position.lineNumber,
              endColumn: position.column,
            };

        const suggestions: Monaco.languages.CompletionItem[] = [
          {
            label: "center-quote",
            kind: Monaco.languages.CompletionItemKind.Snippet,
            insertText: hasPrefix
              ? "center-quote\n${1:Centered quote}\n:::"
              : ":::center-quote\n${1:Centered quote}\n:::",
            insertTextRules: Monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
            detail: "Insert a centered quote block",
            documentation: "Creates a :::center-quote block.\nContent is centered in the preview.",
            range: replaceRange,
          },
          {
            label: "ascii-text",
            kind: Monaco.languages.CompletionItemKind.Snippet,
            insertText: hasPrefix
              ? "ascii-text font=${1|Big,Poison,Slant,Standard,Banner,Bloody,Bubble,Cyberlarge,Patorjk-HeX,Univers,Bracket,Paren,Bars,Underline,Equals,Bracket-Center,Paren-Center,Bars-Center,Underline-Center,Equals-Center|} align=${2|left,center,right|} ${3:Your Title}"
              : ":::ascii-text font=${1|Big,Poison,Slant,Standard,Banner,Bloody,Bubble,Cyberlarge,Patorjk-HeX,Univers,Bracket,Paren,Bars,Underline,Equals,Bracket-Center,Paren-Center,Bars-Center,Underline-Center,Equals-Center|} align=${2|left,center,right|} ${3:Your Title}",
            insertTextRules: Monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
            detail: "Insert an ascii-text block",
            documentation:
              "Renders ASCII text with figlet or simple styles.\nParams:\n- font (figlet or simple)\n- align (left, center, right)",
            range: replaceRange,
          },
        ];
        return { suggestions };
      },
    });
    return () => provider.dispose();
  }, [monaco]);

  return (
    <>
      <div className="pane-header">
        <div className="pane-title">Editor</div>
        <div className="meta">
          {lines} lines • {characters} chars
        </div>
      </div>
      <div className="editor-container">
        <Editor
          height="100%"
          defaultLanguage="markdown"
          theme="vs-dark"
          value={source}
          onChange={handleChange}
          options={editorOptions}
        />
      </div>
    </>
  );
}
