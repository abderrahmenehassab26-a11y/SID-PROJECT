const LEVELS = [
  {
    code: "A1",
    label: "Débutant",
    topics: [
      "Saluer et se présenter",
      "Nombres, dates, heures",
      "Le présent des verbes",
      "La famille et la maison",
    ],
  },
  {
    code: "A2",
    label: "Élémentaire",
    topics: [
      "Parler du quotidien",
      "Faire des achats",
      "Raconter au passé",
      "Demander son chemin",
    ],
  },
  {
    code: "B1",
    label: "Intermédiaire",
    topics: [
      "Donner son avis",
      "Parler de ses projets",
      "Le futur et le conditionnel",
      "Se débrouiller en voyage",
    ],
  },
  {
    code: "B2",
    label: "Intermédiaire avancé",
    topics: [
      "Débattre et argumenter",
      "Comprendre l’actualité",
      "Rédiger un e-mail formel",
      "Nuancer ses idées",
    ],
  },
];

export function Cours() {
  return (
    <section id="cours">
      <h2>Nos cours par niveau</h2>
      <p>Disponibles en français, en anglais et en espagnol.</p>
      <div className="ll-grid">
        {LEVELS.map((lvl) => (
          <div className="ll-card tint" key={lvl.code}>
            <h3>{lvl.code}</h3>
            <p>{lvl.label}</p>
            <ul>
              {lvl.topics.map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}
