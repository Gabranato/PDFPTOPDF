import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";

export default function PasswordField({ value, onChange }) {
  const [show, setShow] = useState(false);

  return (
    <div className="field">
      <label htmlFor="pw">Senha do PDF</label>
      <div className="password-wrap">
        <input
          id="pw"
          className="input"
          type={show ? "text" : "password"}
          placeholder="•••••••••"
          value={value}
          onChange={(e) => onChange(e.target.value)}
        />
        <button type="button" className="eye-btn" onClick={() => setShow((v) => !v)} aria-label="Mostrar senha">
          {show ? <EyeOff size={17} /> : <Eye size={17} />}
        </button>
      </div>
    </div>
  );
}
