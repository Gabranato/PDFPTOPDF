import { useEffect, useState } from "react";

const CDN_URL = "https://cdnjs.cloudflare.com/ajax/libs/pdf-lib/1.17.1/pdf-lib.min.js";

export function usePdfLib() {
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (window.PDFLib) {
      setReady(true);
      return;
    }
    const script = document.createElement("script");
    script.src = CDN_URL;
    script.onload = () => setReady(true);
    script.onerror = () => setFailed(true);
    document.head.appendChild(script);
  }, []);

  return { ready, failed };
}
