import { useState, useEffect } from "react";
import {
  AlertTriangle,
  CheckCircle,
  GraduationCap,
  ClipboardList,
  ShieldCheck,
  Activity,
  Calendar,
  Layers,
  BookOpen,
  TrendingUp,
  Target,
  FileText,
  Sparkles,
  Info,
  ArrowRight,
  Sun,
  Moon,
  Zap,
  Download,
  Flame,
  Award
} from "lucide-react";

// KPI definitions mapping to original ones but with refined assets and types
const kpis = [
  {
    id: "inc",
    iconName: "inc",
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
    iconName: "act",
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
    iconName: "frm",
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
    iconName: "5s",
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
    iconName: "epi",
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
    iconName: "at",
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

// Mapping IDs to Lucide components for high-quality SVG icons
const IconMap = {
  inc: AlertTriangle,
  act: CheckCircle,
  frm: GraduationCap,
  "5s": ClipboardList,
  epi: ShieldCheck,
  at: Activity
};

function getProgress(k) {
  if (k.inv) return k.t0n === 0 ? 100 : Math.max(0, Math.round((1 - k.t0n / 5) * 100));
  if (k.tgtn === 0) return 100;
  return Math.min(100, Math.round((k.t0n / k.tgtn) * 100));
}

function getColor(val, target, inv, isScore) {
  let pct = isScore ? val : inv ? (val === 0 ? 100 : 0) : target > 0 ? Math.round((val / target) * 100) : 100;
  if (pct >= 80) return "var(--success)";
  if (pct >= 50) return "var(--warning)";
  return "var(--danger)";
}

function getBgColorLight(val, target, inv, isScore) {
  let pct = isScore ? val : inv ? (val === 0 ? 100 : 0) : target > 0 ? Math.round((val / target) * 100) : 100;
  if (pct >= 80) return "var(--success-light)";
  if (pct >= 50) return "var(--warning-light)";
  return "var(--danger-light)";
}

function getTextColorClass(val, target, inv, isScore) {
  let pct = isScore ? val : inv ? (val === 0 ? 100 : 0) : target > 0 ? Math.round((val / target) * 100) : 100;
  if (pct >= 80) return "var(--success-text)";
  if (pct >= 50) return "var(--warning-text)";
  return "var(--danger-text)";
}

export default function App() {
  const [sel, setSel] = useState(0);
  const [filter, setFilter] = useState("Tous");
  const [simVal, setSimVal] = useState(kpis[0].sdef);
  const [simA, setSimA] = useState(kpis[0].sdef ?? 0);
  
  // Custom states for premium feel
  const [isCopied, setIsCopied] = useState(false);
  const [overallScore, setOverallScore] = useState(0);
  const [overallColor, setOverallColor] = useState("var(--warning)");
  
  const k = kpis[sel];

  // Calculate global dashboard health score
  useEffect(() => {
    let scores = kpis.map(kk => getProgress(kk));
    let avg = Math.round(scores.reduce((a, b) => a + b, 0) / scores.length);
    setOverallScore(avg);
    if (avg >= 85) setOverallColor("var(--success)");
    else if (avg >= 55) setOverallColor("var(--warning)");
    else setOverallColor("var(--danger)");
  }, []);

  function handleSelect(i) {
    setSel(i);
    setSimVal(kpis[i].sdef ?? 0);
    setSimA(kpis[i].sdef ?? 0);
  }

  function calcResult() {
    if (k.sim === "counter") {
      if (k.id === "inc") {
        return simVal === 0
          ? { txt: "✓ Objectif atteint", col: "var(--success)", desc: "Excellente situation. Conservez la vigilance.", level: "success" }
          : simVal <= 2
          ? { txt: "Bon progrès", col: "var(--warning)", desc: "Des incidents mineurs, analysez les causes.", level: "warning" }
          : { txt: "Amélioration nécessaire", col: "var(--danger)", desc: "Alerte : Le nombre d'incidents est trop élevé !", level: "danger" };
      }
      return simVal === 0
        ? { txt: "✓ Objectif maintenu", col: "var(--success)", desc: "Aucun accident de travail enregistré. Parfait.", level: "success" }
        : { txt: "⚠ Analyser la cause", col: "var(--danger)", desc: "Action obligatoire : Réunion SST immédiate et mise à jour DUERP.", level: "danger" };
    }
    if (k.sim === "frac") {
      const p = Math.round((simA / k.denom) * 100);
      const col = p >= k.tgtn ? "var(--success)" : p >= k.tgtn * 0.5 ? "var(--warning)" : "var(--danger)";
      const level = p >= k.tgtn ? "success" : p >= k.tgtn * 0.5 ? "warning" : "danger";
      return { 
        txt: p + "%", 
        col, 
        desc: p >= k.tgtn ? "Félicitations, l'objectif cible est validé." : p >= k.tgtn * 0.5 ? "Sur la bonne voie, persévérez." : "Résultat critique. Relancez les actions associées.",
        level
      };
    }
    if (k.sim === "score") {
      const col = simVal >= 75 ? "var(--success)" : simVal >= 50 ? "var(--warning)" : "var(--danger)";
      const txt = simVal >= 75 ? "✓ Objectif atteint" : simVal >= 50 ? "Bon progrès" : "En dessous de la cible";
      const level = simVal >= 75 ? "success" : simVal >= 50 ? "warning" : "danger";
      return { 
        txt, 
        col, 
        desc: simVal >= 75 ? "Excellent niveau de conformité 5S sur le terrain." : simVal >= 50 ? "Moyenne correcte, maintenez les efforts d'organisation." : "Entrepôt non conforme. Réorganisez un audit flash.",
        level
      };
    }
    return { txt: "", col: "#666", desc: "", level: "warning" };
  }

  const result = calcResult();

  // Filters KPIs
  const filteredKpis = kpis.filter(kk => filter === "Tous" || kk.period === filter);

  const copyFormula = () => {
    navigator.clipboard.writeText(k.formula);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
  };

  const handleExport = () => {
    alert("Exportation des données au format PDF (Simulé) - Rapport SST MS.ORTHO généré avec succès !");
  };

  return (
    <div className="animate-fade-in" style={{ paddingBottom: "2rem" }}>
      {/* Premium Header Dashboard */}
      <header style={{
        display: "flex",
        flexDirection: "column",
        gap: "1.5rem",
        marginBottom: "2rem",
        background: "linear-gradient(135deg, var(--bg-secondary) 0%, rgba(30, 41, 59, 0.05) 100%)",
        padding: "1.75rem 2rem",
        borderRadius: "16px",
        border: "1px solid var(--border-color)",
        boxShadow: "var(--shadow-sm)",
        position: "relative",
        overflow: "hidden"
      }}>
        {/* Decorative background lights */}
        <div style={{
          position: "absolute",
          top: "-50px",
          right: "-50px",
          width: "150px",
          height: "150px",
          background: "radial-gradient(circle, rgba(37,99,255,0.08) 0%, rgba(0,0,0,0) 70%)",
          pointerEvents: "none"
        }}></div>

        <div style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: "1rem"
        }}>
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "0.5rem" }}>
              <span style={{
                background: "linear-gradient(135deg, var(--primary) 0%, #1e4ed8 100%)",
                color: "#fff",
                padding: "4px 10px",
                borderRadius: "6px",
                fontSize: "12px",
                fontWeight: "bold",
                letterSpacing: "0.05em",
                fontFamily: "var(--font-heading)"
              }}>MS.ORTHO</span>
              <span style={{ fontSize: "12px", color: "var(--text-tertiary)", fontWeight: "500" }}>PILOTAGE DE PERFORMANCE</span>
            </div>
            <h1 style={{
              fontSize: "28px",
              fontWeight: "800",
              color: "var(--text-primary)",
              fontFamily: "var(--font-heading)",
              letterSpacing: "-0.02em"
            }}>
              Tableau de bord SST
            </h1>
            <p style={{ fontSize: "14px", color: "var(--text-secondary)", marginTop: "2px" }}>
              Suivi des 6 indicateurs SST stratégiques · Valeurs initiales T0 vs Cibles M+6
            </p>
          </div>

          {/* Health index card */}
          <div style={{
            background: "var(--bg-primary)",
            padding: "10px 18px",
            borderRadius: "12px",
            border: "1px solid var(--border-color)",
            display: "flex",
            alignItems: "center",
            gap: "1rem",
            boxShadow: "var(--shadow-sm)"
          }}>
            <div style={{
              width: "48px",
              height: "48px",
              borderRadius: "50%",
              background: `conic-gradient(${overallColor} ${overallScore * 3.6}deg, var(--border-color) 0deg)`,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              position: "relative"
            }}>
              <div style={{
                width: "38px",
                height: "38px",
                borderRadius: "50%",
                background: "var(--bg-primary)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: "13px",
                fontWeight: "700",
                color: "var(--text-primary)"
              }}>
                {overallScore}%
              </div>
            </div>
            <div>
              <div style={{ fontSize: "11px", color: "var(--text-tertiary)", textTransform: "uppercase", fontWeight: "600", letterSpacing: "0.04em" }}>Index global SST</div>
              <div style={{ fontSize: "14px", fontWeight: "600", color: overallColor, display: "flex", alignItems: "center", gap: "4px" }}>
                <TrendingUp size={14} /> En progression constante
              </div>
            </div>
          </div>
        </div>

        {/* Dynamic Controls / Filters */}
        <div style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          borderTop: "1px solid var(--border-color)",
          paddingTop: "1.25rem",
          marginTop: "0.25rem",
          flexWrap: "wrap",
          gap: "1rem"
        }}>
          {/* Quick filters */}
          <div style={{ display: "flex", gap: "0.5rem" }}>
            {["Tous", "Mensuel", "Trimestriel", "Annuel"].map(item => (
              <button
                key={item}
                onClick={() => setFilter(item)}
                style={{
                  background: filter === item ? "var(--primary)" : "transparent",
                  color: filter === item ? "#fff" : "var(--text-secondary)",
                  border: filter === item ? "1px solid var(--primary)" : "1px solid var(--border-color)",
                  padding: "6px 14px",
                  borderRadius: "8px",
                  fontSize: "13px",
                  fontWeight: "600",
                  cursor: "pointer",
                  transition: "all 0.2s ease"
                }}
              >
                {item}
              </button>
            ))}
          </div>

          {/* Export Report Actions */}
          <button
            onClick={handleExport}
            style={{
              background: "var(--bg-primary)",
              color: "var(--text-primary)",
              border: "1px solid var(--border-color)",
              padding: "7px 14px",
              borderRadius: "8px",
              fontSize: "13px",
              fontWeight: "600",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              gap: "6px",
              transition: "all 0.15s ease"
            }}
            onMouseOver={e => e.currentTarget.style.background = "var(--bg-tertiary)"}
            onMouseOut={e => e.currentTarget.style.background = "var(--bg-primary)"}
          >
            <Download size={14} /> Exporter le rapport
          </button>
        </div>
      </header>

      {/* KPI Cards Grid */}
      <div style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
        gap: "1rem",
        marginBottom: "2rem"
      }}>
        {kpis.map((kk, i) => {
          const SelectedIcon = IconMap[kk.iconName] || ShieldCheck;
          const prog = getProgress(kk);
          const isSelected = kk.id === k.id;
          const isFilterMatch = filter === "Tous" || kk.period === filter;
          
          return (
            <div
              key={kk.id}
              onClick={() => handleSelect(i)}
              style={{
                background: isSelected ? "var(--bg-secondary)" : "var(--bg-secondary)",
                border: isSelected ? "2px solid var(--primary)" : "1px solid var(--border-color)",
                borderRadius: "14px",
                padding: "1.25rem",
                cursor: "pointer",
                position: "relative",
                transition: "all 0.25s cubic-bezier(0.4, 0, 0.2, 1)",
                boxShadow: isSelected ? "var(--shadow-glow)" : "var(--shadow-sm)",
                opacity: isFilterMatch ? 1 : 0.4,
                pointerEvents: isFilterMatch ? "auto" : "none",
                transform: isSelected ? "translateY(-4px)" : "none",
              }}
              onMouseOver={e => {
                if (!isSelected) {
                  e.currentTarget.style.borderColor = "var(--text-tertiary)";
                  e.currentTarget.style.boxShadow = "var(--shadow-md)";
                }
              }}
              onMouseOut={e => {
                if (!isSelected) {
                  e.currentTarget.style.borderColor = "var(--border-color)";
                  e.currentTarget.style.boxShadow = "var(--shadow-sm)";
                }
              }}
            >
              {/* Dynamic badge indicator for select status */}
              {isSelected && (
                <div style={{
                  position: "absolute",
                  top: "-8px",
                  right: "12px",
                  background: "var(--primary)",
                  color: "#fff",
                  fontSize: "10px",
                  fontWeight: "700",
                  padding: "2px 8px",
                  borderRadius: "20px",
                  letterSpacing: "0.03em"
                }}>ACTIF</div>
              )}

              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.75rem" }}>
                <div style={{
                  width: "40px",
                  height: "40px",
                  borderRadius: "10px",
                  background: isSelected ? "var(--primary-light)" : "var(--bg-primary)",
                  color: isSelected ? "var(--primary)" : "var(--text-secondary)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  transition: "all 0.2s ease"
                }}>
                  <SelectedIcon size={20} />
                </div>
                <span style={{
                  fontSize: "11px",
                  background: "var(--bg-primary)",
                  border: "1px solid var(--border-color)",
                  padding: "2px 8px",
                  borderRadius: "20px",
                  color: "var(--text-secondary)",
                  fontWeight: "600"
                }}>{kk.period}</span>
              </div>

              <div style={{ fontSize: "14px", fontWeight: "700", color: "var(--text-primary)", marginBottom: "0.5rem" }}>{kk.name}</div>
              
              <div style={{ display: "flex", alignItems: "baseline", gap: "8px", marginBottom: "1rem" }}>
                <span style={{ fontSize: "20px", fontWeight: "700", color: "var(--text-primary)", fontFamily: "var(--font-heading)" }}>{kk.t0}</span>
                <span style={{ fontSize: "13px", color: "var(--text-tertiary)" }}>cible</span>
                <span style={{ fontSize: "16px", fontWeight: "700", color: "var(--success)", fontFamily: "var(--font-heading)" }}>{kk.tgt}</span>
              </div>

              {/* Enhanced Progress Indicator */}
              <div>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: "11px", marginBottom: "4px", fontWeight: "600" }}>
                  <span style={{ color: "var(--text-tertiary)" }}>Progrès initial</span>
                  <span style={{ color: prog >= 80 ? "var(--success)" : prog >= 50 ? "var(--warning)" : "var(--danger)" }}>{prog}%</span>
                </div>
                <div style={{ height: "6px", background: "var(--bg-tertiary)", borderRadius: "999px", overflow: "hidden" }}>
                  <div style={{
                    width: prog + "%",
                    height: "100%",
                    background: prog >= 80 ? "var(--success)" : prog >= 50 ? "var(--warning)" : "var(--danger)",
                    borderRadius: "999px",
                    transition: "width 0.6s cubic-bezier(0.4, 0, 0.2, 1)"
                  }} />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Detail / Simulation Panel */}
      <div style={{
        background: "var(--bg-secondary)",
        border: "1px solid var(--border-color)",
        borderRadius: "16px",
        padding: "2rem",
        boxShadow: "var(--shadow-md)"
      }}>
        {/* Icon & Title */}
        <div style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-start",
          borderBottom: "1px solid var(--border-color)",
          paddingBottom: "1.25rem",
          marginBottom: "1.5rem",
          flexWrap: "wrap",
          gap: "1rem"
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
            <div style={{
              width: "48px",
              height: "48px",
              borderRadius: "12px",
              background: "var(--primary-light)",
              color: "var(--primary)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center"
            }}>
              {(() => {
                const ActiveIcon = IconMap[k.iconName] || ShieldCheck;
                return <ActiveIcon size={24} />;
              })()}
            </div>
            <div>
              <h2 style={{ fontSize: "18px", fontWeight: "800", color: "var(--text-primary)", fontFamily: "var(--font-heading)" }}>{k.name}</h2>
              <div style={{ fontSize: "13px", color: "var(--text-tertiary)" }}>
                Périodicité : <strong style={{ color: "var(--text-secondary)" }}>{k.period}</strong> · Source : <strong style={{ color: "var(--text-secondary)" }}>{k.src}</strong>
              </div>
            </div>
          </div>
          <div style={{ display: "flex", gap: "6px" }}>
            <span style={{
              background: "var(--bg-primary)",
              border: "1px solid var(--border-color)",
              padding: "4px 10px",
              borderRadius: "6px",
              fontSize: "12px",
              fontWeight: "600",
              color: "var(--text-secondary)"
            }}>ID: {k.id.toUpperCase()}</span>
          </div>
        </div>

        {/* Dual Column Layout (Info vs Simulator) */}
        <div style={{
          display: "grid",
          gridTemplateColumns: "1.1fr 0.9fr",
          gap: "2rem",
        }} className="details-grid-responsive">
          
          {/* Left Column: Metadata, Calculation, Action steps */}
          <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
            
            {/* Stats Grid */}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "0.75rem" }}>
              {[
                { label: "Valeur Initiale (T0)", val: k.t0, color: "var(--text-primary)" },
                { label: "Cible à M+6", val: k.tgt, color: "var(--success)" },
                { label: "Unité", val: k.unit, color: "var(--primary)" }
              ].map((item, idx) => (
                <div key={idx} style={{
                  background: "var(--bg-primary)",
                  border: "1px solid var(--border-color)",
                  borderRadius: "10px",
                  padding: "10px 14px",
                  boxShadow: "var(--shadow-sm)"
                }}>
                  <div style={{ fontSize: "11px", color: "var(--text-tertiary)", textTransform: "uppercase", fontWeight: "600", letterSpacing: "0.02em", marginBottom: "4px" }}>{item.label}</div>
                  <div style={{ fontSize: "16px", fontWeight: "700", color: item.color, fontFamily: "var(--font-heading)" }}>{item.val}</div>
                </div>
              ))}
            </div>

            {/* Formula Block */}
            <div>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "6px" }}>
                <span style={{ fontSize: "12px", color: "var(--text-secondary)", fontWeight: "700", textTransform: "uppercase", letterSpacing: "0.04em" }}>Formule de calcul</span>
                <button 
                  onClick={copyFormula}
                  style={{
                    background: "none",
                    border: "none",
                    color: "var(--primary)",
                    fontSize: "11px",
                    fontWeight: "600",
                    cursor: "pointer",
                    display: "flex",
                    alignItems: "center",
                    gap: "4px"
                  }}
                >
                  <FileText size={12} /> {isCopied ? "Copié !" : "Copier la formule"}
                </button>
              </div>
              <div style={{
                background: "var(--bg-primary)",
                border: "1px solid var(--border-color)",
                borderLeft: "4px solid var(--primary)",
                padding: "12px 14px",
                borderRadius: "0 8px 8px 0",
                fontSize: "12px",
                fontFamily: "var(--font-mono)",
                color: "var(--text-primary)",
                lineHeight: "1.6",
                wordBreak: "break-all"
              }}>
                {k.formula}
              </div>
              <div style={{ display: "flex", alignItems: "flex-start", gap: "6px", marginTop: "8px" }}>
                <Info size={14} style={{ color: "var(--text-tertiary)", marginTop: "2px", flexShrink: "0" }} />
                <p style={{ fontSize: "12px", color: "var(--text-tertiary)", fontStyle: "italic" }}>
                  {k.note}
                </p>
              </div>
            </div>

            {/* Action Steps Checklist */}
            <div>
              <div style={{ fontSize: "12px", color: "var(--text-secondary)", fontWeight: "700", textTransform: "uppercase", letterSpacing: "0.04em", marginBottom: "10px" }}>
                Protocole de mesure étape par étape
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                {k.steps.map((step, idx) => (
                  <div key={idx} style={{
                    display: "flex",
                    gap: "10px",
                    alignItems: "flex-start",
                    background: "var(--bg-primary)",
                    padding: "10px 12px",
                    borderRadius: "8px",
                    border: "1px solid var(--border-color)"
                  }}>
                    <span style={{
                      background: "var(--primary-light)",
                      color: "var(--primary)",
                      width: "22px",
                      height: "22px",
                      borderRadius: "50%",
                      fontSize: "11px",
                      fontWeight: "700",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      flexShrink: 0
                    }}>{idx + 1}</span>
                    <span style={{ fontSize: "13px", color: "var(--text-primary)", lineHeight: "1.4" }}>{step}</span>
                  </div>
                ))}
              </div>
            </div>

          </div>

          {/* Right Column: Interactive Simulator */}
          <div style={{
            background: "var(--bg-primary)",
            border: "1px solid var(--border-color)",
            borderRadius: "14px",
            padding: "1.5rem",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            boxShadow: "var(--shadow-sm)",
            height: "100%"
          }}>
            <div>
              <div style={{ display: "flex", alignItems: "center", gap: "6px", marginBottom: "12px" }}>
                <Sparkles size={16} style={{ color: "var(--primary)" }} />
                <span style={{ fontSize: "12px", color: "var(--text-secondary)", fontWeight: "700", textTransform: "uppercase", letterSpacing: "0.04em" }}>
                  Simulateur de performance
                </span>
              </div>
              
              <p style={{ fontSize: "13px", color: "var(--text-secondary)", marginBottom: "1.5rem" }}>
                Ajustez les valeurs ci-dessous pour prévisualiser instantanément l'atteinte de la cible.
              </p>

              {/* Slider Inputs based on simulator type */}
              <div style={{ display: "flex", flexDirection: "column", gap: "1.25rem", marginBottom: "1.5rem" }}>
                {(k.sim === "counter" || k.sim === "score") && (
                  <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", fontSize: "13px", fontWeight: "600" }}>
                      <span style={{ color: "var(--text-primary)" }}>{k.sim === "score" ? "Score obtenu" : "Valeur actuelle"}</span>
                      <span style={{ color: "var(--primary)" }}>{simVal} {k.sim === "counter" ? k.unit : ""}</span>
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                      <input 
                        type="range" 
                        min={0} 
                        max={k.smax ?? 100} 
                        step={1} 
                        value={simVal}
                        onChange={e => setSimVal(parseInt(e.target.value))}
                        style={{ flex: 1 }} 
                      />
                    </div>
                  </div>
                )}

                {k.sim === "frac" && (
                  <div style={{ display: "flex", flexDirection: "column", gap: "1.25rem" }}>
                    <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                      <div style={{ display: "flex", justifyContent: "space-between", fontSize: "13px", fontWeight: "600" }}>
                        <span style={{ color: "var(--text-primary)" }}>Nombre d'éléments vérifiés</span>
                        <span style={{ color: "var(--primary)" }}>{simA} sur {k.denom}</span>
                      </div>
                      <input 
                        type="range" 
                        min={0} 
                        max={k.smax} 
                        step={1} 
                        value={simA}
                        onChange={e => setSimA(parseInt(e.target.value))}
                        style={{ flex: 1 }} 
                      />
                    </div>

                    <div style={{ 
                      display: "flex", 
                      justifyContent: "space-between", 
                      alignItems: "center",
                      background: "var(--bg-secondary)",
                      border: "1px solid var(--border-color)",
                      padding: "8px 12px",
                      borderRadius: "8px"
                    }}>
                      <span style={{ fontSize: "12px", color: "var(--text-tertiary)", fontWeight: "600" }}>Dénominateur Fixe (Total)</span>
                      <span style={{ fontSize: "14px", fontWeight: "700", color: "var(--text-primary)" }}>{k.denom}</span>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Calculated Simulation Output Indicator */}
            <div style={{
              background: result.level === "success" ? "var(--success-light)" : result.level === "warning" ? "var(--warning-light)" : "var(--danger-light)",
              border: `1px solid ${result.col}`,
              borderRadius: "10px",
              padding: "1rem",
              marginTop: "auto"
            }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "6px" }}>
                <span style={{ fontSize: "12px", color: "var(--text-tertiary)", fontWeight: "600" }}>Résultat calculé</span>
                <span style={{
                  fontSize: "16px",
                  fontWeight: "800",
                  color: result.col,
                  fontFamily: "var(--font-heading)"
                }}>{result.txt}</span>
              </div>
              <div style={{ fontSize: "12px", color: result.col, fontWeight: "700" }}>
                {result.desc}
              </div>
            </div>

          </div>

        </div>

      </div>

      {/* Styled Grid Legend Footer */}
      <footer style={{
        marginTop: "1.5rem",
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        flexWrap: "wrap",
        gap: "1rem",
        padding: "1rem 2rem",
        background: "var(--bg-secondary)",
        border: "1px solid var(--border-color)",
        borderRadius: "12px"
      }}>
        <div style={{ display: "flex", gap: "1.5rem", fontSize: "12px", fontWeight: "600" }}>
          <span style={{ display: "flex", alignItems: "center", gap: "4px", color: "var(--success)" }}>
            <span style={{ width: "8px", height: "8px", borderRadius: "50%", background: "var(--success)", display: "inline-block" }}></span> Cible Atteinte (≥ 80%)
          </span>
          <span style={{ display: "flex", alignItems: "center", gap: "4px", color: "var(--warning)" }}>
            <span style={{ width: "8px", height: "8px", borderRadius: "50%", background: "var(--warning)", display: "inline-block" }}></span> En Progression (50% - 79%)
          </span>
          <span style={{ display: "flex", alignItems: "center", gap: "4px", color: "var(--danger)" }}>
            <span style={{ width: "8px", height: "8px", borderRadius: "50%", background: "var(--danger)", display: "inline-block" }}></span> Amélioration Nécessaire (&lt; 50%)
          </span>
        </div>
        
        <div style={{ fontSize: "11px", color: "var(--text-tertiary)", display: "flex", alignItems: "center", gap: "4px" }}>
          <span>© 2026 MS.ORTHO · Systèmes de Sécurité Qualité Intégrés</span>
        </div>
      </footer>
    </div>
  );
}
