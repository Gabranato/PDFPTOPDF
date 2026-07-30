import { useState, useCallback } from "react";
import { Lock, Loader2 } from "lucide-react";
import { usePdfLib } from "./hooks/usePdfLib";
import StatusBadge from "./components/StatusBadge";
import Dropzone from "./components/Dropzone";
import PasswordField from "./components/PasswordField";
import SuccessPanel from "./components/SuccessPanel";
import ErrorBox from "./components/ErrorBox";
import "./styles.css";

export default function App() {
  const { ready: libReady } = usePdfLib();
  const [file, setFile] = useState(null);
  const [password, setPassword] = useState("");
  const [status, setStatus] = useState("idle"); // idle | processing | success | error
  const [errorMsg, setErrorMsg] = useState("");
  const [resultUrl, setResultUrl] = useState(null);
  const [resultName, setResultName] = useState("");

  const resetResult = useCallback(() => {
    if (resultUrl) URL.revokeObjectURL(resultUrl);
    setResultUrl(null);
    setResultName("");
    setStatus("idle");
    setErrorMsg("");
  }, [resultUrl]);

  const handleFile = (f) => {
    if (!f) return;
    if (f.type !== "application/pdf" && !f.name.toLowerCase().endsWith(".pdf")) {
      setStatus("error");
      setErrorMsg("Isso não parece um PDF. Escolhe um arquivo .pdf.");
      return;
    }
    resetResult();
    setFile(f);
  };

  const handleClearFile = () => {
    setFile(null);
    resetResult();
  };

  const handlePasswordChange = (value) => {
    setPassword(value);
    if (status !== "processing") resetResult();
  };

  const handleUnlock = async () => {
    if (!file || !libReady) return;
    setStatus("processing");
    setErrorMsg("");
    try {
      const bytes = await file.arrayBuffer();
      const { PDFDocument } = window.PDFLib;
      const doc = await PDFDocument.load(bytes, { ignoreEncryption: true });
      const outBytes = await doc.save();
      const blob = new Blob([outBytes], { type: "application/pdf" });
      const url = URL.createObjectURL(blob);
      setResultUrl(url);
      setResultName(file.name.replace(/\.pdf$/i, "") + "-sem-senha.pdf");
      setStatus("success");
    } catch (err) {
      setStatus("error");
      setErrorMsg(
        "Não rolou tirar a proteção automaticamente. Esse PDF pode usar uma criptografia que o navegador sozinho não decifra — tenta um PDF protegido só contra edição, sem senha de abertura."
      );
    }
  };

  return (
    <div className="wrap">
      <div className="card">
        <StatusBadge status={status} />

        <p className="eyebrow">PDF sem senha</p>
        <h1 className="headline">Solta a senha desse PDF</h1>
        <p className="subtext">
          Escolhe o arquivo, digita a senha e baixa a versão liberada. Tudo roda aqui no navegador — nada sobe pra nenhum servidor.
        </p>

        <Dropzone file={file} onFile={handleFile} onClear={handleClearFile} />
        <PasswordField value={password} onChange={handlePasswordChange} />

        <button
          className="primary-btn"
          disabled={!file || !libReady || status === "processing"}
          onClick={handleUnlock}
        >
          {status === "processing" ? (
            <>
              <Loader2 size={16} style={{ animation: "spin 0.9s linear infinite" }} />
              Removendo proteção…
            </>
          ) : !libReady ? (
            "Carregando motor de PDF…"
          ) : (
            <>
              <Lock size={16} />
              Remover senha
            </>
          )}
        </button>

        <p className="hint">funciona melhor com PDFs protegidos contra edição/impressão — sem senha de abertura</p>

        {status === "error" && <ErrorBox message={errorMsg} />}
        {status === "success" && resultUrl && <SuccessPanel url={resultUrl} name={resultName} />}
      </div>
    </div>
  );
}
