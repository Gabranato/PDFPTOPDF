import { useRef, useState } from "react";
import { UploadCloud, FileText, X } from "lucide-react";
import { formatBytes } from "../utils/formatBytes";

export default function Dropzone({ file, onFile, onClear }) {
  const inputRef = useRef(null);
  const [dragOver, setDragOver] = useState(false);

  const handleDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    onFile(e.dataTransfer.files?.[0]);
  };

  const handleClear = (e) => {
    e.stopPropagation();
    onClear();
    if (inputRef.current) inputRef.current.value = "";
  };

  return (
    <div
      className={`dropzone ${dragOver ? "dragover" : ""} ${file ? "has-file" : ""}`}
      onClick={() => inputRef.current?.click()}
      onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
      onDragLeave={() => setDragOver(false)}
      onDrop={handleDrop}
    >
      <input
        ref={inputRef}
        type="file"
        accept="application/pdf,.pdf"
        style={{ display: "none" }}
        onChange={(e) => onFile(e.target.files?.[0])}
      />
      {file ? (
        <div className="file-info">
          <FileText size={18} />
          <span className="name">{file.name}</span>
          <span className="size">{formatBytes(file.size)}</span>
          <button onClick={handleClear} aria-label="Remover arquivo">
            <X size={15} />
          </button>
        </div>
      ) : (
        <>
          <UploadCloud size={26} className="upload-icon" />
          <div className="dropzone-label"><b>Clica</b> ou arrasta o PDF aqui</div>
        </>
      )}
    </div>
  );
}
