import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../state/AuthContext";
import { api } from "../api";

export default function Login() {
  const nav = useNavigate();
  const { loginSuccess } = useAuth();
  const [mode, setMode] = useState("login");
  const [email, setEmail] = useState("admin@example.com");
  const [password, setPassword] = useState("123456");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function onSubmit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await api(`/auth/${mode}`, {
        method: "POST",
        body: { email, password },
      });
      loginSuccess(res.access_token, res.user);
      nav("/tasks", { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen grid place-items-center p-4">
      <div className="w-full max-w-md bg-white rounded-2xl shadow p-6">
        <h1 className="text-2xl font-semibold mb-2">
          {mode === "login" ? "Iniciar sesión" : "Crear cuenta"}
        </h1>
        <p className="text-sm text-gray-500 mb-6">Tasks App</p>
        <form onSubmit={onSubmit} className="space-y-4">
          <div>
            <label className="text-sm">Email</label>
            <input
              className="mt-1 w-full border rounded-lg px-3 py-2"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
          <div>
            <label className="text-sm">Contraseña</label>
            <input
              className="mt-1 w-full border rounded-lg px-3 py-2"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>
          {error && <div className="text-red-600 text-sm">{error}</div>}
          <button
            disabled={loading}
            className="w-full rounded-lg py-2 bg-black text-white disabled:opacity-50"
          >
            {loading ? "Procesando…" : mode === "login" ? "Entrar" : "Registrarme"}
          </button>
        </form>
        <div className="mt-4 text-sm text-center">
          {mode === "login" ? (
            <span>
              ¿No tienes cuenta?{" "}
              <button className="text-blue-600" onClick={() => setMode("register")}>
                Regístrate
              </button>
            </span>
          ) : (
            <span>
              ¿Ya tienes cuenta?{" "}
              <button className="text-blue-600" onClick={() => setMode("login")}>
                Inicia sesión
              </button>
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
