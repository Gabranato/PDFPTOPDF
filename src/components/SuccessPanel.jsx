import { Unlock, Download } from "lucide-react";

export default function SuccessPanel({ url, name }) {
  return (
    <div className="success-box">
      <div className="row">
        <Unlock size={14} />
        {name}
      </div>
      <a className="download-btn" href={url} download={name}>
        <Download size={16} />
        Baixar PDF liberado
      </a>
    </div>
  );
}
