import { AlertTriangle } from "lucide-react";

export default function ErrorBox({ message }) {
  return (
    <div className="error-box">
      <AlertTriangle size={15} />
      <span>{message}</span>
    </div>
  );
}
