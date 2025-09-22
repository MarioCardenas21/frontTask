import React, { useEffect, useState } from "react";
import { useAuth } from "../state/AuthContext";
import { api } from "../api";

function TaskRow({ t, onToggle, onDelete }) {
  return (
    <li
      className="card p-4 md:p-5 group border-l-4"
      style={{ borderLeftColor: t.done ? "#22c55e" : "#cbcbcbff" }}
    >
      <div className="flex md:items-start md:justify-between gap-3 md:gap-4">
        {/* Contenido */}
        <div className="flex-1 pr-0 md:pr-4">
          <h3 className={"font-semibold text-base md:text-lg " + (t.done ? "line-through text-gray-400" : "text-gray-900")}>
            {t.title}
          </h3>
          {t.description && (
            <p className="text-gray-600 text-sm md:text-base mt-1">{t.description}</p>
          )}
          <div className="mt-2">
            <span
              className={
                "badge " +
                (t.done
                  ? "border-green-200 text-green-700 bg-green-50"
                  : "border-gray-200 text-gray-600")
              }
            >
              {t.done ? "Completada" : "Pendiente"}
            </span>
          </div>
        </div>

        {/* Acciones en desktop (a la derecha) */}
        <div className="hidden md:flex items-center gap-2 shrink-0">
          <button
            onClick={() => onToggle(t)}
            className={
              "btn min-h-[44px] min-w-[44px] btn-ghost " +
              (t.done ? "bg-green-50 border-green-200 text-green-700" : "")
            }
            aria-label={t.done ? "Desmarcar tarea" : "Completar tarea"}
            title={t.done ? "Desmarcar" : "Completar"}
          >
            {t.done ? "Desmarcar" : "Completar"}
          </button>
          <button
            onClick={() => onDelete(t.id)}
            className="btn min-h-[44px] min-w-[44px] btn-danger"
            aria-label="Eliminar tarea"
            title="Eliminar"
          >
            Eliminar
          </button>
        </div>
      </div>

      {/* Acciones en móvil (debajo, a todo el ancho) */}
      <div className="mt-3 grid grid-cols-2 gap-2 md:hidden">
        <button
          onClick={() => onToggle(t)}
          className={
            "btn min-h-[44px] " +
            (t.done
              ? "bg-green-50 border-green-200 text-green-700"
              : "btn-ghost")
          }
          aria-label={t.done ? "Desmarcar tarea" : "Completar tarea"}
        >
          {t.done ? "Desmarcar" : "Completar"}
        </button>
        <button
          onClick={() => onDelete(t.id)}
          className="btn min-h-[44px] btn-danger"
          aria-label="Eliminar tarea"
        >
          Eliminar
        </button>
      </div>
    </li>
  );
}

export default function Tasks() {
  const { token, logout, user } = useAuth();
  const [items, setItems] = useState([]);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function load() {
    setLoading(true); setError("");
    try { setItems(await api("/tasks", { token })); }
    catch (e) { setError(e.message); }
    finally { setLoading(false); }
  }
  useEffect(() => { load(); }, []);

  async function addTask(e) {
    e.preventDefault();
    if (!title.trim()) return;
    setSaving(true);
    try {
      const created = await api("/tasks", { method: "POST", body: { title, description }, token });
      setItems((prev) => [created, ...prev]);
      setTitle(""); setDescription("");
    } catch (e) { setError(e.message); }
    finally { setSaving(false); }
  }

  async function toggleTask(t) {
    try {
      const updated = await api(`/tasks/${t.id}`, { method: "PATCH", body: { done: !t.done }, token });
      setItems((prev) => prev.map((i) => (i.id === t.id ? updated : i)));
    } catch (e) { setError(e.message); }
  }

  async function removeTask(id) {
    try {
      await api(`/tasks/${id}`, { method: "DELETE", token });
      setItems((prev) => prev.filter((i) => i.id !== id));
    } catch (e) { setError(e.message); }
  }

  return (
    <div className="min-h-screen">
      {/* Header sticky */}
      <header className="sticky top-0 z-10 bg-white/80 backdrop-blur supports-[backdrop-filter]:bg-white/60 border-b border-gray-100">
        <div className="mx-auto w-full max-w-4xl px-3 sm:px-4 py-2.5 sm:py-3 flex items-center justify-between">
          <h1 className="text-lg sm:text-xl md:text-2xl font-semibold">Mis tareas</h1>
          <div className="flex items-center gap-2 sm:gap-3 text-xs sm:text-sm">
            <span className="hidden sm:inline text-gray-600 truncate max-w-[40vw]">{user?.email}</span>
            <button className="btn btn-ghost min-h-[40px]" onClick={logout}>Salir</button>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-4xl px-3 sm:px-4 py-4 sm:py-6 space-y-5 sm:space-y-6 pb-[calc(16px+env(safe-area-inset-bottom))]">
        {/* Formulario */}
        <form onSubmit={addTask} className="card p-3 sm:p-4 grid gap-2.5 sm:gap-3">
          <input
            className="input text-base sm:text-[15px] min-h-[44px]"
            placeholder="Título de la tarea"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            inputMode="text"
          />
          <textarea
            className="input min-h-[96px] resize-y"
            placeholder="Descripción (opcional)"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
          <div className="flex items-center gap-2 sm:gap-3">
            <button disabled={saving} className="btn btn-primary w-full sm:w-auto min-h-[44px] disabled:opacity-60">
              {saving ? "Creando…" : "Crear tarea"}
            </button>
            {error && <span className="text-red-600 text-sm">{error}</span>}
          </div>
        </form>

        {/* Estados */}
        {loading && (
          <ul className="space-y-2.5 sm:space-y-3">
            {[...Array(3)].map((_, i) => (
              <li key={i} className="card p-4 animate-pulse">
                <div className="h-4 bg-gray-200 rounded w-1/3 mb-2" />
                <div className="h-3 bg-gray-200 rounded w-2/3" />
              </li>
            ))}
          </ul>
        )}

        {!loading && items.length === 0 && (
          <div className="card p-8 sm:p-10 text-center">
            <div className="mx-auto mb-3 w-12 h-12 rounded-full bg-gray-100 grid place-items-center">🗂️</div>
            <h2 className="font-semibold">Sin tareas aún</h2>
            <p className="text-gray-600 text-sm mt-1">
              Crea tu primera tarea usando el formulario de arriba.
            </p>
          </div>
        )}

        {/* Lista */}
        {!loading && items.length > 0 && (
          <ul className="space-y-2.5 sm:space-y-3">
            {items.map((t) => (
              <TaskRow key={t.id} t={t} onToggle={toggleTask} onDelete={removeTask} />
            ))}
          </ul>
        )}
      </main>
    </div>
  );
}
