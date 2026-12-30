import { useState } from "react";
import { hashPassword } from "./useLinguaState";

export function Login({ state, setState, onSuccess }) {
  const [mode, setMode] = useState("connexion");
  const [err, setErr] = useState("");
  const [loginData, setLoginData] = useState({ email: "", pw: "" });
  const [signupData, setSignupData] = useState({
    name: "",
    email: "",
    pw: "",
    pw2: "",
  });

  async function handleLogin(e) {
    e.preventDefault();
    setErr("");
    const mail = loginData.email.trim().toLowerCase();
    const digest = await hashPassword(loginData.pw);

    if (!state.acc || state.acc.email !== mail || state.acc.h !== digest) {
      setErr("E-mail ou mot de passe incorrect.");
      return;
    }

    setState((prev) => ({
      ...prev,
      name: prev.acc.name,
      email: prev.acc.email,
      in: true,
    }));
    setLoginData({ email: "", pw: "" });
    onSuccess();
  }

  async function handleSignup(e) {
    e.preventDefault();
    setErr("");
    const mail = signupData.email.trim().toLowerCase();

    if (signupData.pw !== signupData.pw2) {
      setErr("Les mots de passe ne correspondent pas.");
      return;
    }
    if (state.acc && state.acc.email === mail) {
      setErr("Ce compte existe déjà.");
      return;
    }

    const acc = {
      name: signupData.name.trim(),
      email: mail,
      h: await hashPassword(signupData.pw),
    };

    setState((prev) => ({
      ...prev,
      acc,
      name: acc.name,
      email: acc.email,
      lvl: "—",
      in: true,
    }));
    setSignupData({ name: "", email: "", pw: "", pw2: "" });
    onSuccess();
  }

  function switchMode(next) {
    setErr("");
    setMode(next);
  }

  return (
    <section>
      {mode === "connexion" ? (
        <div className="ll-card ll-auth">
          <h2>Connexion</h2>
          <p>Content de vous revoir !</p>
          <form onSubmit={handleLogin}>
            <input
              name="email"
              type="email"
              required
              autoComplete="email"
              placeholder="Votre adresse e-mail"
              value={loginData.email}
              onChange={(e) => setLoginData({ ...loginData, email: e.target.value })}
            />
            <input
              name="pw"
              type="password"
              required
              minLength={8}
              autoComplete="current-password"
              placeholder="Mot de passe"
              value={loginData.pw}
              onChange={(e) => setLoginData({ ...loginData, pw: e.target.value })}
            />
            <div className="ll-err" role="alert">{err}</div>
            <button type="submit">Se connecter</button>
          </form>
          <p>
            <span>Pas encore de compte ?</span>{" "}
            <button type="button" className="ll-link" onClick={() => switchMode("inscription")}>
              Créer un compte
            </button>
          </p>
        </div>
      ) : (
        <div className="ll-card ll-auth">
          <h2>Créer un compte</h2>
          <p>Commencez à apprendre dès aujourd’hui.</p>
          <form onSubmit={handleSignup}>
            <input
              name="name"
              required
              autoComplete="name"
              placeholder="Votre nom"
              value={signupData.name}
              onChange={(e) => setSignupData({ ...signupData, name: e.target.value })}
            />
            <input
              name="email"
              type="email"
              required
              autoComplete="email"
              placeholder="Votre adresse e-mail"
              value={signupData.email}
              onChange={(e) => setSignupData({ ...signupData, email: e.target.value })}
            />
            <input
              name="pw"
              type="password"
              required
              minLength={8}
              autoComplete="new-password"
              placeholder="Mot de passe (8 caractères min.)"
              value={signupData.pw}
              onChange={(e) => setSignupData({ ...signupData, pw: e.target.value })}
            />
            <input
              name="pw2"
              type="password"
              required
              minLength={8}
              autoComplete="new-password"
              placeholder="Confirmer le mot de passe"
              value={signupData.pw2}
              onChange={(e) => setSignupData({ ...signupData, pw2: e.target.value })}
            />
            <div className="ll-err" role="alert">{err}</div>
            <button type="submit">Créer mon compte</button>
          </form>
          <p>
            <span>Déjà un compte ?</span>{" "}
            <button type="button" className="ll-link" onClick={() => switchMode("connexion")}>
              Se connecter
            </button>
          </p>
        </div>
      )}
    </section>
  );
}
