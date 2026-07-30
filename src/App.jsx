import { useState, useCallback } from "react";
import { Lock, Loader2 } from "lucide-react";
import { usePdfEngines } from "./hooks/usePdfEngines";
import StatusBadge from "./components/StatusBadge";
import Dropzone from "./components/Dropzone";
import PasswordField from "./components/PasswordField";
import SuccessPanel from "./components/SuccessPanel";
import ErrorBox from "./components/ErrorBox";
import "./styles.css";

const RENDER_SCALE = 2; // resolução das páginas renderizadas

export default function App() {
  const { ready: enginesReady } = usePdfEngines();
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
    if (!file || !enginesReady) return;
    setStatus("processing");
    setErrorMsg("");
    try {
      const bytes = await file.arrayBuffer();
      const { pdfjsLib, PDFLib } = window;

      // pdf.js decripta de verdade (RC4/AES) desde que a senha esteja certa
      const pdfDoc = await pdfjsLib.getDocument({ data: bytes, password: password || undefined }).promise;

      const outDoc = await PDFLib.PDFDocument.create();

      for (let i = 1; i <= pdfDoc.numPages; i++) {
        const page = await pdfDoc.getPage(i);
        const viewport = page.getViewport({ scale: RENDER_SCALE });

        const canvas = document.createElement("canvas");
        canvas.width = viewport.width;
        canvas.height = viewport.height;
        const ctx = canvas.getContext("2d");
        await page.render({ canvasContext: ctx, viewport }).promise;

        const pngBytes = await new Promise((resolve) => {
          canvas.toBlob((blob) => blob.arrayBuffer().then(resolve), "image/png");
        });

        const img = await outDoc.embedPng(pngBytes);
        const pageWidth = viewport.width / RENDER_SCALE;
        const pageHeight = viewport.height / RENDER_SCALE;
        const outPage = outDoc.addPage([pageWidth, pageHeight]);
        outPage.drawImage(img, { x: 0, y: 0, width: pageWidth, height: pageHeight });
      }

      const outBytes = await outDoc.save();
      const blob = new Blob([outBytes], { type: "application/pdf" });
      const url = URL.createObjectURL(blob);
      setResultUrl(url);
      setResultName(file.name.replace(/\.pdf$/i, "") + "-sem-senha.pdf");
      setStatus("success");
    } catch (err) {
      setStatus("error");
      if (err?.name === "PasswordException") {
        setErrorMsg(
          err.code === 1
            ? "Esse PDF pede senha pra abrir — digita ela no campo acima e tenta de novo."
            : "Senha incorreta. Confere e tenta de novo."
        );
      } else {
        setErrorMsg("Não consegui processar esse PDF no navegador. Confirma se o arquivo não está corrompido.");
      }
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
          disabled={!file || !enginesReady || status === "processing"}
          onClick={handleUnlock}
        >
          {status === "processing" ? (
            <>
              <Loader2 size={16} style={{ animation: "spin 0.9s linear infinite" }} />
              Removendo proteção…
            </>
          ) : !enginesReady ? (
            "Carregando motor de PDF…"
          ) : (
            <>
              <Lock size={16} />
              Remover senha
            </>
          )}
        </button>

        <p className="hint">as páginas viram imagem de alta resolução — funciona até com senha de abertura real, mas o texto deixa de ser selecionável</p>

        {status === "error" && <ErrorBox message={errorMsg} />}
        {status === "success" && resultUrl && <SuccessPanel url={resultUrl} name={resultName} />}
      </div>

      <span className="watermark">create By Gabranato — com Claude papai</span>
    </div>
  );
}
