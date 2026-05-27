import { useState } from "react";

const kpis = [
  {
    id: "inc",
    icon: "⚠️",
    name: "Incidents / mois",
    period: "Mensuel",
    t0: "2–3",
    t0n: 3,
    tgt: "0",
    tgtn: 0,
    unit: "incidents/mois",
    formula: "Nombre = lignes remplies dans le registre incidents ce mois",
    note: "Plus ce chiffre est bas, mieux c'est. Objectif zéro incident à M+6.",
    src: "Registre incidents SST (Action A10)",
    steps: [
      "Ouvrir le registre des incidents créé lors de l'action A10",
      "Compter le nombre de lignes remplies pendant le mois en cours",
      "Si le chiffre est > 0 : analyser la cause et lancer une action corrective",
      "Reporter le résultat dans la colonne 'Mois N' du tableau de bord",
    ],
    sim: "counter",
    sdef: 3,
    smax: 8,
    inv: true,
  },
  {
    id: "act",
    icon: "✅",
    name: "% actions clôturées",
    period: "Mensuel",
    t0: "0 %",
    t0n: 0,
    tgt: "≥ 80 %",
    tgtn: 80,
    unit: "%",
    formula: "(Nombre d'actions réalisées ÷ 20 actions totales) × 100",
    note: "Une action est 'clôturée' quand la preuve est collectée et validée par le responsable.",
    src: "Tableau de suivi plan d'action",
    steps: [
      "Compter les actions dont le statut est 'Réalisé' dans votre tableau de suivi",
      "Diviser ce nombre par 20 (nombre total d'actions prévues)",
      "Multiplier par 100 pour obtenir le pourcentage",
      "Exemple : 8 actions réalisées sur 20 → 8 ÷ 20 × 100 = 40 %",
    ],
    sim: "frac",
    sdef: 0,
    smax: 20,
    denom: 20,
  },
  {
    id: "frm",
    icon: "🎓",
    name: "% personnel formé SST",
    period: "Trimestriel",
    t0: "0 %",
    t0n: 0,
    tgt: "100 %",
    tgtn: 100,
    unit: "%",
    formula: "(Nombre de personnes formées ÷ 5 employés) × 100",
    note: "Une formation est comptée si la feuille de présence signée est archivée.",
    src: "Feuilles de présence des formations",
    steps: [
      "Compter les feuilles de présence signées et archivées",
      "Compter le nombre de personnes distinctes ayant signé au moins une fois",
      "Diviser par 5 (effectif total de MS.ORTHO)",
      "Exemple : 3 personnes formées sur 5 → 3 ÷ 5 × 100 = 60 %",
    ],
    sim: "frac",
    sdef: 0,
    smax: 5,
    denom: 5,
  },
  {
    id: "5s",
    icon: "📋",
    name: "Score audit 5S",
    period: "Mensuel",
    t0: "28 / 100",
    t0n: 28,
    tgt: "≥ 75 / 100",
    tgtn: 75,
    unit: "/ 100",
    formula: "Total des points obtenus sur la checklist 5S (note sur 100)",
    note: "Passez la checklist chaque mois. Chaque critère vaut 0 à 5 points. T0 = 28/100.",
    src: "Checklist 5S terrain (Chapitre 2 du mémoire)",
    steps: [
      "Reprendre la checklist 5S utilisée lors du diagnostic initial (Chapitre 2)",
      "Parcourir l'entrepôt et noter chaque critère de 0 (absent) à 5 (parfait)",
      "Additionner tous les points pour obtenir le score total sur 100",
      "Comparer au score précédent pour mesurer la progression (T0 = 28/100)",
    ],
    sim: "score",
    sdef: 28,
  },
  {
    id: "epi",
    icon: "🦺",
    name: "% port des EPI",
    period: "Mensuel",
    t0: "20 %",
    t0n: 20,
    tgt: "≥ 90 %",
    tgtn: 90,
    unit: "%",
    formula: "(Nb personnes portant leurs EPI ÷ Nb personnes observées) × 100",
    note: "L'observation doit être faite de manière aléatoire, sans prévenir, pendant 10 minutes.",
    src: "Fiche d'observation directe mensuelle",
    steps: [
      "Choisir un moment aléatoire dans la journée (ne pas prévenir à l'avance)",
      "Observer pendant 10 minutes toutes les personnes présentes dans l'entrepôt",
      "Compter combien portent correctement gants + chaussures de sécurité",
      "Exemple : 4 personnes sur 5 observées portent leurs EPI → 80 %",
    ],
    sim: "frac",
    sdef: 1,
    smax: 5,
    denom: 5,
  },
  {
    id: "at",
    icon: "🏥",
    name: "Accidents avec arrêt",
    period: "Annuel",
    t0: "0",
    t0n: 0,
    tgt: "0",
    tgtn: 0,
    unit: "AT / an",
    formula: "Nombre d'accidents ayant entraîné ≥ 1 jour d'arrêt de travail officiel",
    note: "C'est le KPI le plus grave. Tout AT doit déclencher une analyse de cause immédiate.",
    src: "Registre officiel des accidents du travail",
    steps: [
      "Consulter le registre des accidents du travail officiel de MS.ORTHO",
      "Compter les accidents avec au moins 1 jour d'arrêt sur l'année",
      "Si 0 : maintenir toutes les actions préventives en cours",
      "Si ≥ 1 : analyse de cause racine obligatoire + mise à jour du DUERP",
    ],
    sim: "counter",
    sdef: 0,
    smax: 3,
    inv: true,
  },
];

function getProgress(k) {
  if (k.inv) return k.t0n === 0 ? 100 : Math.max(0, Math.round((1 - k.t0n / 5) * 100));
  if (k.tgtn === 0) return 100;
  return Math.min(100, Math.round((k.t0n / k.tgtn) * 100));
}

function getColor(val, target, inv, isScore) {
  let pct = isScore ? val : inv ? (val === 0 ? 100 : 0) : target > 0 ? Math.round((val / target) * 100) : 100;
  if (pct >= 80) return "#15803d";
  if (pct >= 50) return "#b45309";
  return "#b91c1c";
}

export default function App() {
  const [sel, setSel] = useState(0);
  const [simVal, setSimVal] = useState(kpis[0].sdef);
  const [simA, setSimA] = useState(kpis[0].sdef ?? 0);

  const k = kpis[sel];

  function handleSelect(i) {
    setSel(i);
    setSimVal(kpis[i].sdef ?? 0);
    setSimA(kpis[i].sdef ?? 0);
  }

  function calcResult() {
    if (k.sim === "counter") {
      if (k.id === "inc") return simVal === 0 ? { txt: "✓ Objectif atteint", col: "#15803d" } : simVal === 1 ? { txt: "Bon progrès", col: "#b45309" } : { txt: "Amélioration nécessaire", col: "#b91c1c" };
      return simVal === 0 ? { txt: "✓ Objectif maintenu", col: "#15803d" } : { txt: "⚠ Analyser la cause", col: "#b91c1c" };
    }
    if (k.sim === "frac") {
      const p = Math.round((simA / k.denom) * 100);
      const col = p >= k.tgtn ? "#15803d" : p >= k.tgtn * 0.5 ? "#b45309" : "#b91c1c";
      return { txt: p + "%", col };
    }
    if (k.sim === "score") {
      const col = simVal >= 75 ? "#15803d" : simVal >= 50 ? "#b45309" : "#b91c1c";
      const txt = simVal >= 75 ? "✓ Objectif atteint" : simVal >= 50 ? "Bon progrès" : "En dessous de la cible";
      return { txt, col };
    }
    return { txt: "", col: "#666" };
  }

  const result = calcResult();

  return (
    <div style={{ fontFamily: "system-ui, sans-serif", padding: "1.5rem", maxWidth: 860, margin: "0 auto", color: "#111" }}>
      <h1 style={{ fontSize: 20, fontWeight: 600, marginBottom: 4 }}>Tableau de bord SST — MS.ORTHO</h1>
      <p style={{ fontSize: 13, color: "#666", marginBottom: 20 }}>
        6 indicateurs clés de performance · Valeurs initiales T0 vs Cibles M+6
      </p>

      {/* KPI cards */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 10, marginBottom: 20 }}>
        {kpis.map((kk, i) => {
          const prog = getProgress(kk);
          return (
            <div
              key={kk.id}
              onClick={() => handleSelect(i)}
              style={{
                border: i === sel ? "2px solid #2563eb" : "1px solid #e5e7eb",
                borderRadius: 12,
                padding: "12px 14px",
                cursor: "pointer",
                background: i === sel ? "#eff6ff" : "#fff",
                transition: "border-color 0.15s",
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
                <span style={{ fontSize: 18 }}>{kk.icon}</span>
                <span style={{ fontSize: 10, background: "#f3f4f6", padding: "2px 8px", borderRadius: 20, color: "#6b7280" }}>{kk.period}</span>
              </div>
              <div style={{ fontSize: 11, color: "#6b7280", marginBottom: 4 }}>{kk.name}</div>
              <div style={{ display: "flex", alignItems: "baseline", gap: 6 }}>
                <span style={{ fontSize: 18, fontWeight: 600 }}>{kk.t0}</span>
                <span style={{ fontSize: 12, color: "#aaa" }}>→</span>
                <span style={{ fontSize: 13, fontWeight: 600, color: "#15803d" }}>{kk.tgt}</span>
              </div>
              <div style={{ marginTop: 7, height: 4, background: "#e5e7eb", borderRadius: 2, overflow: "hidden" }}>
                <div style={{ width: prog + "%", height: "100%", background: "#1D9E75", borderRadius: 2 }} />
              </div>
            </div>
          );
        })}
      </div>

      {/* Detail panel */}
      <div style={{ border: "1px solid #e5e7eb", borderRadius: 12, padding: "1.25rem", background: "#fff" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 14 }}>
          <span style={{ fontSize: 24 }}>{k.icon}</span>
          <div>
            <div style={{ fontSize: 15, fontWeight: 600 }}>{k.name}</div>
            <div style={{ fontSize: 12, color: "#6b7280" }}>Périodicité : {k.period} · Source : {k.src}</div>
          </div>
        </div>

        {/* Values grid */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 10, marginBottom: 14 }}>
          {[["Valeur initiale (T0)", k.t0, "#111"], ["Cible à M+6", k.tgt, "#15803d"], ["Unité", k.unit, "#111"]].map(([lbl, val, col]) => (
            <div key={lbl} style={{ background: "#f9fafb", borderRadius: 8, padding: "10px 12px" }}>
              <div style={{ fontSize: 11, color: "#6b7280", marginBottom: 3 }}>{lbl}</div>
              <div style={{ fontSize: 16, fontWeight: 600, color: col }}>{val}</div>
            </div>
          ))}
        </div>

        {/* Formula */}
        <div style={{ fontSize: 11, fontWeight: 600, color: "#6b7280", textTransform: "uppercase", letterSpacing: "0.04em", marginBottom: 6 }}>Formule de calcul</div>
        <div style={{ background: "#f0f9ff", borderLeft: "3px solid #2563eb", padding: "8px 12px", borderRadius: "0 8px 8px 0", fontFamily: "monospace", fontSize: 12, marginBottom: 10, color: "#1e3a5f" }}>
          {k.formula}
        </div>
        <p style={{ fontSize: 12, color: "#6b7280", marginBottom: 14 }}>{k.note}</p>

        {/* Steps */}
        <div style={{ fontSize: 11, fontWeight: 600, color: "#6b7280", textTransform: "uppercase", letterSpacing: "0.04em", marginBottom: 8 }}>Comment mesurer ? (étape par étape)</div>
        <ul style={{ listStyle: "none", marginBottom: 14 }}>
          {k.steps.map((s, j) => (
            <li key={j} style={{ display: "flex", gap: 8, padding: "5px 0", borderBottom: "1px solid #f3f4f6", fontSize: 13, lineHeight: 1.5 }}>
              <span style={{ background: "#eff6ff", color: "#2563eb", width: 18, height: 18, borderRadius: "50%", fontSize: 10, fontWeight: 700, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, marginTop: 1 }}>{j + 1}</span>
              <span>{s}</span>
            </li>
          ))}
        </ul>

        {/* Simulator */}
        <div style={{ fontSize: 11, fontWeight: 600, color: "#6b7280", textTransform: "uppercase", letterSpacing: "0.04em", marginBottom: 10 }}>Simulateur — testez votre valeur actuelle</div>
        <div style={{ background: "#f9fafb", borderRadius: 8, padding: "12px 14px" }}>
          {(k.sim === "counter" || k.sim === "score") && (
            <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 10 }}>
              <span style={{ fontSize: 12, color: "#374151", minWidth: 160 }}>{k.sim === "score" ? "Score obtenu ce mois" : k.name}</span>
              <input type="range" min={0} max={k.smax ?? 100} step={1} value={simVal}
                onChange={e => setSimVal(parseInt(e.target.value))}
                style={{ flex: 1 }} />
              <span style={{ fontSize: 15, fontWeight: 600, minWidth: 40, textAlign: "right" }}>{simVal}</span>
            </div>
          )}
          {k.sim === "frac" && (
            <>
              <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 8 }}>
                <span style={{ fontSize: 12, color: "#374151", minWidth: 160 }}>Nombre concerné</span>
                <input type="range" min={0} max={k.smax} step={1} value={simA}
                  onChange={e => setSimA(parseInt(e.target.value))}
                  style={{ flex: 1 }} />
                <span style={{ fontSize: 15, fontWeight: 600, minWidth: 40, textAlign: "right" }}>{simA}</span>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 8 }}>
                <span style={{ fontSize: 12, color: "#374151", minWidth: 160 }}>Total (dénominateur)</span>
                <span style={{ fontSize: 15, fontWeight: 600 }}>{k.denom}</span>
              </div>
            </>
          )}
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <span style={{ fontSize: 12, color: "#374151", minWidth: 160 }}>Résultat calculé</span>
            <span style={{ fontSize: 16, fontWeight: 700, color: result.col }}>{result.txt}</span>
          </div>
        </div>
      </div>

      {/* Legend */}
      <div style={{ marginTop: 14, display: "flex", gap: 20, fontSize: 11, color: "#6b7280" }}>
        <span>🟢 Objectif atteint</span>
        <span>🟡 En progression</span>
        <span>🔴 Amélioration nécessaire</span>
      </div>
    </div>
  );
}
