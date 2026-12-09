import { useEffect, useRef, useState } from "react";

// Small rich-text editor for admin long-text fields (timeline descriptions).
// No new dependency: contentEditable + document.execCommand, admin-only.
// Value is HTML; plain-text values render exactly as before.
const toolbarBtn = {
  padding: "5px 10px",
  borderRadius: "6px",
  fontSize: "0.8rem",
  fontWeight: 700,
  cursor: "pointer",
  backgroundColor: "rgba(255,255,255,0.06)",
  color: "#d1d5db",
  border: "1px solid rgba(255,255,255,0.1)",
  whiteSpace: "nowrap",
};

const divider = {
  width: "1px",
  alignSelf: "stretch",
  backgroundColor: "rgba(255,255,255,0.12)",
  margin: "2px 2px",
};

const SYMBOLS = [
  "✓", "✔", "✅", "❌", "→", "←", "↑", "↓", "•", "●", "○", "★", "☆",
  "♥", "♦", "©", "®", "™", "—", "–", "…", "“", "”", "‘", "’", "§",
  "¶", "€", "£", "¥", "×", "÷", "±", "≠", "≤", "≥", "☑", "☐", "➜",
  "►", "◆", "■", "▲", "⚠", "°", "½", "¼", "¾",
];

export const RichTextEditor = ({ value, onChange, minHeight = 96 }) => {
  const editorRef = useRef(null);
  const [showHtml, setShowHtml] = useState(false);
  const [showSymbols, setShowSymbols] = useState(false);
  const [html, setHtml] = useState(value || "");

  // Keep the editable area in sync with the outside value, without
  // clobbering the caret while the user is typing.
  useEffect(() => {
    const el = editorRef.current;
    if (el && !showHtml && el.innerHTML !== (value || "")) {
      el.innerHTML = value || "";
    }
    setHtml(value || "");
  }, [value, showHtml]);

  const exec = (command, arg = null) => {
    const el = editorRef.current;
    if (!el || showHtml) return;
    el.focus();
    document.execCommand(command, false, arg);
    onChange(el.innerHTML);
  };

  const handleInput = () => {
    const el = editorRef.current;
    if (el) onChange(el.innerHTML);
  };

  const insertSymbol = (char) => {
    const el = editorRef.current;
    if (!el || showHtml) return;
    el.focus();
    document.execCommand("insertText", false, char);
    onChange(el.innerHTML);
  };

  const toggleHtml = () => {
    if (showHtml) {
      // Back to visual view: push the edited HTML into the editor.
      if (editorRef.current) editorRef.current.innerHTML = html;
      onChange(html);
    } else {
      setHtml(editorRef.current ? editorRef.current.innerHTML : value || "");
    }
    setShowHtml((s) => !s);
  };

  const btn = (label, title, command, arg = null, extraStyle = {}) => (
    <button
      key={label}
      type="button"
      title={title}
      onMouseDown={(e) => {
        e.preventDefault();
        exec(command, arg);
      }}
      style={{ ...toolbarBtn, ...extraStyle }}
    >
      {label}
    </button>
  );

  return (
    <div>
      <div
        style={{
          display: "flex",
          gap: "6px",
          flexWrap: "wrap",
          alignItems: "center",
          padding: "6px",
          borderRadius: "10px 10px 0 0",
          backgroundColor: "rgba(255,255,255,0.05)",
          border: "1px solid rgba(255,255,255,0.1)",
          borderBottom: "none",
        }}
      >
        {btn("B", "Bold", "bold", null, { fontWeight: 800 })}
        {btn("I", "Italic", "italic", null, { fontStyle: "italic" })}
        {btn("U", "Underline", "underline", null, {
          textDecoration: "underline",
        })}
        {btn("S", "Strikethrough", "strikeThrough", null, {
          textDecoration: "line-through",
        })}
        <span style={divider} />
        {btn("Left", "Align left", "justifyLeft")}
        {btn("Center", "Align center", "justifyCenter")}
        {btn("Right", "Align right", "justifyRight")}
        {btn("Justify", "Justify", "justifyFull")}
        <span style={divider} />
        {btn("¶", "Paragraph", "formatBlock", "p")}
        {btn("H3", "Heading", "formatBlock", "h3")}
        <span style={divider} />
        {btn("• List", "Bullet list", "insertUnorderedList")}
        {btn("1. List", "Numbered list", "insertOrderedList")}
        <span style={divider} />
        {btn("Clear", "Clear formatting", "removeFormat")}
        <button
          type="button"
          title="Insert special character"
          onMouseDown={(e) => {
            e.preventDefault();
            setShowSymbols((s) => !s);
          }}
          style={{
            ...toolbarBtn,
            backgroundColor: showSymbols
              ? "rgba(34,211,238,0.2)"
              : toolbarBtn.backgroundColor,
            color: showSymbols ? "#22d3ee" : toolbarBtn.color,
            borderColor: showSymbols
              ? "rgba(34,211,238,0.4)"
              : toolbarBtn.border,
          }}
        >
          Ω Symbols
        </button>
        <span style={divider} />
        <button
          type="button"
          title="Edit raw HTML"
          onMouseDown={(e) => {
            e.preventDefault();
            toggleHtml();
          }}
          style={{
            ...toolbarBtn,
            marginLeft: "auto",
            backgroundColor: showHtml
              ? "rgba(34,211,238,0.2)"
              : toolbarBtn.backgroundColor,
            color: showHtml ? "#22d3ee" : toolbarBtn.color,
            borderColor: showHtml
              ? "rgba(34,211,238,0.4)"
              : toolbarBtn.border,
          }}
        >
          {"</> HTML"}
        </button>
      </div>
      {showSymbols && !showHtml && (
        <div
          style={{
            display: "flex",
            gap: "4px",
            flexWrap: "wrap",
            padding: "8px",
            backgroundColor: "rgba(255,255,255,0.04)",
            border: "1px solid rgba(255,255,255,0.1)",
            borderTop: "none",
          }}
        >
          {SYMBOLS.map((ch) => (
            <button
              key={ch}
              type="button"
              title={`Insert ${ch}`}
              onMouseDown={(e) => {
                e.preventDefault();
                insertSymbol(ch);
              }}
              style={{
                minWidth: "30px",
                height: "30px",
                padding: "2px 6px",
                borderRadius: "6px",
                fontSize: "1rem",
                cursor: "pointer",
                backgroundColor: "rgba(255,255,255,0.06)",
                color: "#ffffff",
                border: "1px solid rgba(255,255,255,0.1)",
              }}
            >
              {ch}
            </button>
          ))}
        </div>
      )}
      {showHtml ? (
        <textarea
          rows="5"
          value={html}
          onChange={(e) => {
            setHtml(e.target.value);
            onChange(e.target.value);
          }}
          spellCheck={false}
          style={{
            width: "100%",
            padding: "12px 16px",
            backgroundColor: "rgba(255,255,255,0.05)",
            border: "1px solid rgba(255,255,255,0.1)",
            borderRadius: "0 0 10px 10px",
            color: "#22d3ee",
            fontSize: "0.8rem",
            fontFamily: "monospace",
            resize: "vertical",
            outline: "none",
            boxSizing: "border-box",
          }}
        />
      ) : (
        <div
          ref={editorRef}
          contentEditable
          suppressContentEditableWarning
          onInput={handleInput}
          style={{
            width: "100%",
            minHeight,
            padding: "12px 16px",
            backgroundColor: "rgba(255,255,255,0.05)",
            border: "1px solid rgba(255,255,255,0.1)",
            borderRadius: "0 0 10px 10px",
            color: "#ffffff",
            fontSize: "0.875rem",
            lineHeight: 1.7,
            outline: "none",
            overflowWrap: "anywhere",
            boxSizing: "border-box",
          }}
        />
      )}
    </div>
  );
};
