import { useEffect, useState } from "react";

export function Profil({ state, setState, onLogout }) {
  const [form, setForm] = useState({
    name: state.name || "",
    email: state.email || "",
    lang: state.lang || "Anglais",
  });
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    setForm({
      name: state.name || "",
      email: state.email || "",
      lang: state.lang || "Anglais",
    });
  }, [state.name, state.email, state.lang]);

  function handleSubmit(e) {
    e.preventDefault();
    setState((prev) => ({ ...prev, ...form }));
    setSaved(true);
    setTimeout(() => setSaved(false), 1500);
  }

  return (
    <section id="profil">
      <h2>Profil</h2>
      <form className="ll-card ll-profile-form" onSubmit={handleSubmit}>
        <input
          name="name"
          placeholder="Votre nom"
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
        />
        <input
          name="email"
          type="email"
          placeholder="Votre adresse e-mail"
          value={form.email}
          onChange={(e) => setForm({ ...form, email: e.target.value })}
        />
        <select
          name="lang"
          value={form.lang}
          onChange={(e) => setForm({ ...form, lang: e.target.value })}
        >
          <option value="Anglais">Anglais</option>
          <option value="Français">Français</option>
          <option value="Espagnol">Espagnol</option>
        </select>
        <p>
          <span>Niveau</span> : <b>{state.lvl || "—"}</b>
        </p>
        <div className="ll-actions">
          <button type="submit">{saved ? "✓" : "Enregistrer"}</button>
          {state.in && (
            <button type="button" onClick={onLogout}>
              Se déconnecter
            </button>
          )}
        </div>
      </form>
    </section>
  );
}
