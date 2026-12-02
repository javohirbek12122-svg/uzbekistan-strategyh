import CodeMirror from "@uiw/react-codemirror";
import { html as htmlLanguage } from "@codemirror/lang-html";
import { javascript } from "@codemirror/lang-javascript";
import { css } from "@codemirror/lang-css";
import { json as jsonLanguage } from "@codemirror/lang-json";
import { oneDark } from "@codemirror/theme-one-dark";

function languageFor(path) {
  const ext = path.split(".").pop()?.toLowerCase();
  if (ext === "html" || ext === "htm" || ext === "svg" || ext === "xml") return htmlLanguage();
  if (["js","jsx","ts","tsx"].includes(ext)) return javascript({ jsx: true, typescript: ext === "ts" || ext === "tsx" });
  if (ext === "css") return css();
  if (ext === "json") return jsonLanguage();
  return [];
}

export default function WorkbenchCodeEditor({ value, path, onChange, onCopy }) {
  return (
    <>
      <CodeMirror
        value={value}
        height="520px"
        theme={oneDark}
        extensions={languageFor(path)}
        onChange={onChange}
        basicSetup={{ lineNumbers:true, foldGutter:true, highlightActiveLine:true, autocompletion:true }}
      />
      <div className="workbench-editor-footer">
        <button type="button" onClick={onCopy}>Copy file</button>
      </div>
    </>
  );
}
