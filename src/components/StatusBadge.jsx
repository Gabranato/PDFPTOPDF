import { Lock, Unlock, Loader2, AlertTriangle } from "lucide-react";

export default function StatusBadge({ status }) {
  return (
    <div className={`badge ${status}`}>
      {status === "processing" && <Loader2 size={22} />}
      {status === "success" && <Unlock size={22} />}
      {status === "error" && <AlertTriangle size={20} />}
      {status === "idle" && <Lock size={22} />}
    </div>
  );
}
