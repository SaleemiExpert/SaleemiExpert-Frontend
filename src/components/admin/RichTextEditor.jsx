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

const ICONS = [
  "⭐", "✅", "🚀", "💡", "📦", "🛍️", "🛒", "🎓", "📥", "💰",
  "📈", "🔥", "👍", "❤️", "⚠️", "📌", "🔗", "📧", "📱", "💬",
  "🏆", "🎯", "📊", "💳", "🔒", "⏰", "🌍", "✨", "👉", "✔️",
  "❌", "ℹ️", "📝", "🔧", "⚡", "🎁", "👨‍💻", "🏪", "💼", "🤝",
];
const FONTS = ["Inter", "Arial", "Georgia", "Times New Roman", "Verdana", "Courier New"];
const SIZES = [
  { label: "Small", value: "2" },
  { label: "Normal", value: "3" },
  { label: "Medium", value: "4" },
  { label: "Large", value: "5" },
  { label: "Extra Large", value: "6" },
  { label: "Huge", value: "7" },
];
const selectStyle = {
  height: "28px",
  borderRadius: "6px",
  border: "1px solid rgba(255,255,255,0.12)",
  backgroundColor: "#0b1023",
  color: "#e5e7eb",
  fontSize: "0.78rem",
  padding: "0 5px",
  outline: "none",
};

export const RichTextEditor = ({ value, onChange, minHeight = 96 }) => {
  const editorRef = useRef(null);
  const [showHtml, setShowHtml] = useState(false);
  const [showSymbols, setShowSymbols] = useState(false);
  const [showIcons, setShowIcons] = useState(false);
  const fileRef = useRef(null);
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
    document.execCommand("styleWithCSS", false, true);
    document.execCommand(command, false, arg);
    onChange(el.innerHTML);
  };

  const insertHtml = (html) => {
    const el = editorRef.current;
    if (!el || showHtml) return;
    el.focus();
    document.execCommand("insertHTML", false, html);
    onChange(el.innerHTML);
  };

  const addLink = () => {
    const url = window.prompt("Link URL (https://…):", "https://");
    if (url && url !== "https://") exec("createLink", url);
  };

  const addImageUrl = () => {
    const url = window.prompt("Image URL (https://…):", "https://");
    if (url && url !== "https://") {
      insertHtml(`<p><img src="${url}" alt="" style="max-width:100%;border-radius:12px;" /></p><p><br/></p>`);
    }
  };

  const addImageFile = (file) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxW = 1000;
        const scale = Math.min(1, maxW / img.width);
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
        insertHtml(`<p><img src="${canvas.toDataURL("image/jpeg", 0.82)}" alt="" style="max-width:100%;border-radius:12px;" /></p><p><br/></p>`);
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  };

  const addTable = () => {
    const cell = '<td style="border:1px solid rgba(255,255,255,0.25);padding:10px;">Cell</td>';
    const row = `<tr>${cell}${cell}${cell}</tr>`;
    insertHtml(`<table style="width:100%;border-collapse:collapse;margin:1rem 0;">${row}${row}${row}</table><p><br/></p>`);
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
        {btn("H1", "Heading 1", "formatBlock", "h1")}
        {btn("H2", "Heading 2", "formatBlock", "h2")}
        {btn("H3", "Heading 3", "formatBlock", "h3")}
        {btn("❝ Quote", "Block quote", "formatBlock", "blockquote")}
        <span style={divider} />
        <select style={selectStyle} defaultValue="" title="Font" onChange={(e) => { if (e.target.value) exec("fontName", e.target.value); e.target.value = ""; }}>
          <option value="">Font</option>
          {FONTS.map((f) => <option key={f} value={f}>{f}</option>)}
        </select>
        <select style={selectStyle} defaultValue="" title="Font size" onChange={(e) => { if (e.target.value) exec("fontSize", e.target.value); e.target.value = ""; }}>
          <option value="">Size</option>
          {SIZES.map((sz) => <option key={sz.value} value={sz.value}>{sz.label}</option>)}
        </select>
        <label style={{ ...toolbarBtn, display: "inline-flex", alignItems: "center", gap: "4px" }} title="Text colour">
          A
          <input type="color" defaultValue="#1C9BEC" style={{ width: "20px", height: "18px", border: "none", background: "none", cursor: "pointer", padding: 0 }} onChange={(e) => exec("foreColor", e.target.value)} />
        </label>
        <label style={{ ...toolbarBtn, display: "inline-flex", alignItems: "center", gap: "4px" }} title="Highlight colour">
          🖍
          <input type="color" defaultValue="#facc15" style={{ width: "20px", height: "18px", border: "none", background: "none", cursor: "pointer", padding: 0 }} onChange={(e) => exec("hiliteColor", e.target.value)} />
        </label>
        <span style={divider} />
        {btn("• List", "Bullet list", "insertUnorderedList")}
        {btn("1. List", "Numbered list", "insertOrderedList")}
        <span style={divider} />
        <button type="button" title="Add link" onMouseDown={(e) => { e.preventDefault(); addLink(); }} style={toolbarBtn}>🔗 Link</button>
        <button type="button" title="Image from URL" onMouseDown={(e) => { e.preventDefault(); addImageUrl(); }} style={toolbarBtn}>🖼 Image URL</button>
        <button type="button" title="Upload image" onClick={() => fileRef.current?.click()} style={toolbarBtn}>⬆ Upload Image</button>
        <input ref={fileRef} type="file" accept="image/*" style={{ display: "none" }} onChange={(e) => { addImageFile(e.target.files?.[0]); e.target.value = ""; }} />
        <button
          type="button"
          title="Insert icon / emoji"
          onMouseDown={(e) => { e.preventDefault(); setShowIcons((v) => !v); }}
          style={{ ...toolbarBtn, backgroundColor: showIcons ? "rgba(28,155,236,0.2)" : toolbarBtn.backgroundColor, color: showIcons ? "#1C9BEC" : toolbarBtn.color }}
        >
          😀 Icons
        </button>
        <button type="button" title="Insert table" onMouseDown={(e) => { e.preventDefault(); addTable(); }} style={toolbarBtn}>▦ Table</button>
        {btn("― Line", "Horizontal line", "insertHorizontalRule")}
        <span style={divider} />
        {btn("↩", "Undo", "undo")}
        {btn("↪", "Redo", "redo")}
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
              ? "rgba(28,155,236,0.2)"
              : toolbarBtn.backgroundColor,
            color: showSymbols ? "#1C9BEC" : toolbarBtn.color,
            borderColor: showSymbols
              ? "rgba(28,155,236,0.4)"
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
              ? "rgba(28,155,236,0.2)"
              : toolbarBtn.backgroundColor,
            color: showHtml ? "#1C9BEC" : toolbarBtn.color,
            borderColor: showHtml
              ? "rgba(28,155,236,0.4)"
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
      {showIcons && !showHtml && (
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
          {ICONS.map((icon) => (
            <button
              key={icon}
              type="button"
              title={`Insert ${icon}`}
              onMouseDown={(e) => {
                e.preventDefault();
                insertHtml(icon);
              }}
              style={{
                minWidth: "34px",
                height: "34px",
                padding: "2px 6px",
                borderRadius: "6px",
                fontSize: "1.1rem",
                cursor: "pointer",
                backgroundColor: "rgba(255,255,255,0.06)",
                color: "#ffffff",
                border: "1px solid rgba(255,255,255,0.1)",
              }}
            >
              {icon}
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
            color: "#1C9BEC",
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
