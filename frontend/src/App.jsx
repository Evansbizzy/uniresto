import { useEffect, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

const API_BASE = (import.meta.env.VITE_API_URL ?? "").replace(/\/$/, "");
const COLORS = ["#f59e0b", "#10b981", "#3b82f6", "#ef4444", "#8b5cf6", "#ec4899"];
const TEXT_FIELDS = new Set([
  "name",
  "gender",
  "faculty",
  "preferred_meal_time",
  "suggestions",
]);
const INITIAL_FORM = {
  name: "",
  age: "",
  gender: "",
  faculty: "",
  daily_budget: "",
  willing_to_spend: "",
  plates_wanted: "",
  plates_affordable: "",
  meals_per_week: "",
  time_at_resto: "",
  preferred_meal_time: "",
  satisfaction: "",
  suggestions: "",
};

const apiUrl = (path) => `${API_BASE}${path}`;

async function requestJson(path, options) {
  const response = await fetch(apiUrl(path), options);
  if (!response.ok) {
    throw new Error(`Le serveur a répondu avec une erreur (${response.status}).`);
  }
  return response.status === 204 ? null : response.json();
}

function toPayload(form) {
  return Object.fromEntries(
    Object.entries(form).map(([key, value]) => {
      if (value === "") {
        return [key, null];
      }
      if (TEXT_FIELDS.has(key)) {
        return [key, value];
      }
      return [key, Number(value)];
    }),
  );
}

function formatInteger(value) {
  return new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 0 }).format(Number(value ?? 0));
}

function StepShell({ children }) {
  return (
    <div className="min-h-screen bg-[#0a0a0f] text-white">
      <div className="mx-auto flex min-h-screen w-full max-w-3xl flex-col px-4 pb-8 pt-6 sm:px-6">
        {children}
      </div>
    </div>
  );
}

function Field({ label, children }) {
  return (
    <div>
      <label className="mb-1.5 block text-sm font-semibold text-white/70">{label}</label>
      {children}
    </div>
  );
}

function FormPage({ onSubmitted }) {
  const [step, setStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");
  const [form, setForm] = useState(INITIAL_FORM);

  const setField = (key, value) => {
    setForm((current) => ({ ...current, [key]: value }));
  };

  const resetForm = () => {
    setDone(false);
    setStep(0);
    setError("");
    setForm(INITIAL_FORM);
  };

  const steps = [
    {
      title: "Qui êtes-vous ?",
      subtitle: "Informations personnelles de base",
      fields: (
        <div className="space-y-4">
          <Field label="Prénom (optionnel)">
            <input
              className="inp"
              placeholder="Ex: Jean"
              value={form.name}
              onChange={(event) => setField("name", event.target.value)}
            />
          </Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Âge">
              <input
                className="inp"
                type="number"
                min="15"
                max="40"
                placeholder="Ex: 21"
                value={form.age}
                onChange={(event) => setField("age", event.target.value)}
                required
              />
            </Field>
            <Field label="Genre">
              <select
                className="inp"
                value={form.gender}
                onChange={(event) => setField("gender", event.target.value)}
                required
              >
                <option value="">Choisir...</option>
                <option>Homme</option>
                <option>Femme</option>
                <option>Autre</option>
              </select>
            </Field>
          </div>
          <Field label="Filière / Département">
            <input
              className="inp"
              placeholder="Ex: Informatique, Médecine..."
              value={form.faculty}
              onChange={(event) => setField("faculty", event.target.value)}
              required
            />
          </Field>
        </div>
      ),
      valid: () => form.age && form.gender && form.faculty,
    },
    {
      title: "Budget alimentaire",
      subtitle: "Vos dépenses liées à la nourriture",
      fields: (
        <div className="space-y-4">
          <Field label="Budget alimentaire journalier total (FCFA)">
            <input
              className="inp"
              type="number"
              min="0"
              placeholder="Ex: 1500"
              value={form.daily_budget}
              onChange={(event) => setField("daily_budget", event.target.value)}
              required
            />
          </Field>
          <Field label="Montant prêt à dépenser au resto universitaire (FCFA)">
            <div className="relative">
              <input
                className="inp pr-20"
                type="number"
                min="0"
                placeholder="Ex: 300"
                value={form.willing_to_spend}
                onChange={(event) => setField("willing_to_spend", event.target.value)}
                required
              />
              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-sm font-bold text-amber-400">
                FCFA
              </span>
            </div>
            {form.willing_to_spend && (
              <p className="mt-1 text-xs text-amber-300">
                ≈ {Math.floor(Number(form.willing_to_spend) / 100)} plat(s) à 100 FCFA
              </p>
            )}
          </Field>
          <Field label="Nombre de repas par semaine au resto">
            <input
              className="inp"
              type="number"
              min="0"
              max="21"
              placeholder="Ex: 5"
              value={form.meals_per_week}
              onChange={(event) => setField("meals_per_week", event.target.value)}
              required
            />
          </Field>
        </div>
      ),
      valid: () => form.daily_budget && form.willing_to_spend && form.meals_per_week,
    },
    {
      title: "Assiettes & temps",
      subtitle: "Votre consommation réelle au restaurant",
      fields: (
        <div className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Assiettes souhaitées par repas">
              <input
                className="inp"
                type="number"
                min="1"
                max="10"
                placeholder="Ex: 2"
                value={form.plates_wanted}
                onChange={(event) => setField("plates_wanted", event.target.value)}
                required
              />
            </Field>
            <Field label="Assiettes réellement abordables">
              <input
                className="inp"
                type="number"
                min="1"
                max="10"
                placeholder="Ex: 1"
                value={form.plates_affordable}
                onChange={(event) => setField("plates_affordable", event.target.value)}
                required
              />
            </Field>
          </div>
          {form.plates_wanted &&
            form.plates_affordable &&
            Number(form.plates_affordable) < Number(form.plates_wanted) && (
              <div className="rounded-lg border border-amber-500/30 bg-amber-500/10 p-3 text-sm text-amber-300">
                ⚠️ Écart de {Number(form.plates_wanted) - Number(form.plates_affordable)} assiette(s)
                entre désir et pouvoir d&apos;achat.
              </div>
            )}
          <Field label="Temps disponible au restaurant (minutes)">
            <input
              className="inp"
              type="number"
              min="5"
              max="120"
              placeholder="Ex: 30"
              value={form.time_at_resto}
              onChange={(event) => setField("time_at_resto", event.target.value)}
              required
            />
          </Field>
          <Field label="Moment préféré pour manger">
            <div className="grid grid-cols-3 gap-2">
              {["Matin", "Midi", "Soir"].map((time) => (
                <button
                  key={time}
                  type="button"
                  className={`rounded-lg border py-2 text-sm font-semibold transition-all ${
                    form.preferred_meal_time === time
                      ? "border-amber-400 bg-amber-400 text-black"
                      : "border-white/20 text-white/70 hover:border-amber-400/50"
                  }`}
                  onClick={() => setField("preferred_meal_time", time)}
                >
                  {time}
                </button>
              ))}
            </div>
          </Field>
        </div>
      ),
      valid: () =>
        form.plates_wanted &&
        form.plates_affordable &&
        form.time_at_resto &&
        form.preferred_meal_time,
    },
    {
      title: "Votre avis",
      subtitle: "Satisfaction et suggestions",
      fields: (
        <div className="space-y-6">
          <Field label="Satisfaction du prix à 100 FCFA/assiette">
            <div className="mt-1 flex flex-wrap gap-3">
              {[1, 2, 3, 4, 5].map((score) => (
                <button
                  key={score}
                  type="button"
                  className={`h-10 w-10 rounded-full border-2 font-bold transition-all ${
                    form.satisfaction === score
                      ? "scale-110 border-amber-400 bg-amber-400 text-black"
                      : "border-white/30 text-white/60 hover:border-amber-400"
                  }`}
                  onClick={() => setField("satisfaction", score)}
                >
                  {score}
                </button>
              ))}
            </div>
            <div className="mt-1 flex justify-between px-1 text-xs text-white/40">
              <span>Pas satisfait</span>
              <span>Très satisfait</span>
            </div>
          </Field>
          <Field label="Suggestions pour améliorer le restaurant (optionnel)">
            <textarea
              className="inp h-28 resize-none"
              placeholder="Ex: Augmenter les portions, proposer des menus variés..."
              value={form.suggestions}
              onChange={(event) => setField("suggestions", event.target.value)}
            />
          </Field>
        </div>
      ),
      valid: () => form.satisfaction,
    },
  ];

  const next = () => {
    if (!steps[step].valid()) {
      return;
    }
    setError("");
    setStep((current) => current + 1);
  };

  const back = () => {
    setError("");
    setStep((current) => current - 1);
  };

  const submit = async () => {
    if (!steps[step].valid()) {
      return;
    }

    setLoading(true);
    setError("");

    try {
      await requestJson("/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(toPayload(form)),
      });
      setDone(true);
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Impossible d'enregistrer les données pour le moment.",
      );
    } finally {
      setLoading(false);
    }
  };

  if (done) {
    return (
      <StepShell>
        <div className="flex flex-1 items-center justify-center py-12">
          <div className="w-full max-w-sm space-y-6 text-center">
            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-amber-400 text-4xl animate-bounce">
              ✓
            </div>
            <h2 className="text-3xl font-black text-white">Merci !</h2>
            <p className="text-white/60">Vos données ont été enregistrées avec succès.</p>
            <button onClick={resetForm} className="btn-amber w-full">
              Soumettre une autre réponse
            </button>
            <button onClick={onSubmitted} className="btn-ghost w-full">
              Voir le tableau de bord →
            </button>
          </div>
        </div>
      </StepShell>
    );
  }

  const progress = ((step + 1) / steps.length) * 100;

  return (
    <StepShell>
      <div className="pb-6">
        <div className="mb-6 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-400 text-xl">
            🍽️
          </div>
          <div>
            <h1 className="text-lg font-black leading-none text-white">UniResto</h1>
            <p className="text-xs text-white/40">Collecte de données alimentaires</p>
          </div>
        </div>
        <div className="h-1 overflow-hidden rounded-full bg-white/10">
          <div
            className="h-full rounded-full bg-amber-400 transition-all duration-500"
            style={{ width: `${progress}%` }}
          />
        </div>
        <div className="mt-1 flex justify-between text-xs text-white/30">
          <span>
            Étape {step + 1} / {steps.length}
          </span>
          <span>{Math.round(progress)}%</span>
        </div>
      </div>

      <div className="flex-1">
        <div className="mb-6">
          <h2 className="text-2xl font-black text-white">{steps[step].title}</h2>
          <p className="mt-1 text-sm text-white/50">{steps[step].subtitle}</p>
        </div>
        <div className="space-y-4">{steps[step].fields}</div>
      </div>

      {error && (
        <div className="mt-6 rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">
          {error}
        </div>
      )}

      <div className="mt-6 flex flex-col gap-3 sm:flex-row">
        {step > 0 && (
          <button onClick={back} className="btn-ghost flex-1">
            ← Retour
          </button>
        )}
        {step < steps.length - 1 ? (
          <button onClick={next} disabled={!steps[step].valid()} className="btn-amber flex-1">
            Suivant →
          </button>
        ) : (
          <button
            onClick={submit}
            disabled={loading || !steps[step].valid()}
            className="btn-amber flex-1"
          >
            {loading ? "Envoi..." : "Soumettre ✓"}
          </button>
        )}
      </div>
    </StepShell>
  );
}

function KPI({ label, value, icon }) {
  return (
    <div className="card flex items-center gap-3">
      <span className="text-2xl">{icon}</span>
      <div>
        <div className="text-xl font-black text-white">{value}</div>
        <div className="text-xs text-white/40">{label}</div>
      </div>
    </div>
  );
}

function Dashboard({ onBack }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadToken, setReloadToken] = useState(0);

  useEffect(() => {
    let ignore = false;

    const load = async () => {
      setLoading(true);
      setError("");

      try {
        const response = await requestJson("/stats");
        if (!ignore) {
          setData(response);
        }
      } catch (requestError) {
        if (!ignore) {
          setError(
            requestError instanceof Error
              ? requestError.message
              : "Impossible de charger les statistiques.",
          );
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    };

    load();
    return () => {
      ignore = true;
    };
  }, [reloadToken]);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#0a0a0f] text-xl font-black text-amber-400 animate-pulse">
        Chargement des données...
      </div>
    );
  }

  if (error) {
    return (
      <StepShell>
        <div className="flex flex-1 items-center justify-center py-12">
          <div className="card w-full max-w-lg space-y-4 text-center">
            <div className="text-5xl">⚠️</div>
            <h2 className="text-2xl font-black">Connexion impossible</h2>
            <p className="text-sm text-white/60">{error}</p>
            <div className="flex flex-col gap-3 sm:flex-row">
              <button onClick={() => setReloadToken((current) => current + 1)} className="btn-amber flex-1">
                Réessayer
              </button>
              <button onClick={onBack} className="btn-ghost flex-1">
                ← Retour au formulaire
              </button>
            </div>
          </div>
        </div>
      </StepShell>
    );
  }

  if (!data || data.total === 0) {
    return (
      <StepShell>
        <div className="flex flex-1 flex-col items-center justify-center gap-4 py-12 text-center">
          <div className="text-6xl">📭</div>
          <p className="text-white/60">Aucune donnée collectée pour l&apos;instant.</p>
          <button onClick={onBack} className="btn-amber">
            ← Retour au formulaire
          </button>
        </div>
      </StepShell>
    );
  }

  const genderData = Object.entries(data.gender_distribution).map(([name, value]) => ({ name, value }));
  const mealTimeData = Object.entries(data.meal_time_distribution).map(([name, value]) => ({ name, value }));
  const satisfactionData = Object.entries(data.satisfaction_distribution).map(([name, value]) => ({
    name: `Note ${name}`,
    value,
  }));
  const facultyData = Object.entries(data.faculty_distribution)
    .sort(([, left], [, right]) => right - left)
    .slice(0, 6)
    .map(([name, value]) => ({ name, value }));
  const averageGap = (data.avg_plates_wanted - data.avg_plates_affordable).toFixed(1);

  return (
    <div className="min-h-screen bg-[#0a0a0f] text-white">
      <div className="border-b border-white/10 px-4 py-5 sm:px-6">
        <div className="mx-auto flex max-w-6xl flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-xl font-black">📊 Tableau de bord</h1>
            <p className="text-xs text-white/40">Analyse descriptive — Restaurant universitaire</p>
          </div>
          <button onClick={onBack} className="btn-ghost text-sm sm:w-auto">
            + Soumettre
          </button>
        </div>
      </div>

      <div className="mx-auto max-w-6xl space-y-6 px-4 py-6 sm:px-6">
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          <KPI label="Réponses" value={formatInteger(data.total)} icon="👥" />
          <KPI label="Budget moyen / jour" value={`${formatInteger(data.avg_daily_budget)} FCFA`} icon="💰" />
          <KPI
            label="Dépense moyenne au resto"
            value={`${formatInteger(data.avg_willing_to_spend)} FCFA`}
            icon="🍽️"
          />
          <KPI label="Satisfaction moyenne" value={`${data.avg_satisfaction}/5`} icon="⭐" />
          <KPI label="Assiettes souhaitées" value={data.avg_plates_wanted.toFixed(1)} icon="🤩" />
          <KPI label="Assiettes abordables" value={data.avg_plates_affordable.toFixed(1)} icon="💸" />
        </div>

        <div className="card">
          <h3 className="mb-3 font-black text-amber-400">⚡ Écart désir vs pouvoir d&apos;achat</h3>
          <div className="grid gap-4 lg:grid-cols-2">
            <div>
              <div className="mb-1 flex justify-between text-sm">
                <span className="text-white/60">Assiettes souhaitées</span>
                <span className="font-bold">{data.avg_plates_wanted.toFixed(1)}</span>
              </div>
              <div className="h-3 overflow-hidden rounded-full bg-white/10">
                <div
                  className="h-full rounded-full bg-amber-400"
                  style={{ width: `${Math.min((data.avg_plates_wanted / 5) * 100, 100)}%` }}
                />
              </div>
            </div>
            <div>
              <div className="mb-1 flex justify-between text-sm">
                <span className="text-white/60">Assiettes abordables</span>
                <span className="font-bold">{data.avg_plates_affordable.toFixed(1)}</span>
              </div>
              <div className="h-3 overflow-hidden rounded-full bg-white/10">
                <div
                  className="h-full rounded-full bg-emerald-400"
                  style={{ width: `${Math.min((data.avg_plates_affordable / 5) * 100, 100)}%` }}
                />
              </div>
            </div>
          </div>
          <p className="mt-3 text-xs text-white/40">
            Écart moyen : <span className="font-bold text-amber-400">{averageGap} assiette(s)</span> par
            étudiant
          </p>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <div className="card">
            <h3 className="mb-4 font-black text-amber-400">Genre des répondants</h3>
            <ResponsiveContainer width="100%" height={260}>
              <PieChart>
                <Pie
                  data={genderData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="48%"
                  outerRadius={82}
                  labelLine={false}
                >
                  {genderData.map((entry, index) => (
                    <Cell key={entry.name} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ background: "#1a1a2e", border: "1px solid #333", borderRadius: 8 }} />
                <Legend wrapperStyle={{ color: "#fff", fontSize: 12 }} />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="card">
            <h3 className="mb-4 font-black text-amber-400">Moment préféré pour manger</h3>
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={mealTimeData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" />
                <XAxis dataKey="name" stroke="#ffffff50" tick={{ fill: "#ffffff80", fontSize: 12 }} />
                <YAxis stroke="#ffffff50" tick={{ fill: "#ffffff80", fontSize: 12 }} />
                <Tooltip contentStyle={{ background: "#1a1a2e", border: "1px solid #333", borderRadius: 8 }} />
                <Bar dataKey="value" fill="#f59e0b" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="card">
            <h3 className="mb-4 font-black text-amber-400">Distribution de satisfaction (1→5)</h3>
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={satisfactionData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" />
                <XAxis dataKey="name" stroke="#ffffff50" tick={{ fill: "#ffffff80", fontSize: 11 }} />
                <YAxis stroke="#ffffff50" tick={{ fill: "#ffffff80", fontSize: 12 }} />
                <Tooltip contentStyle={{ background: "#1a1a2e", border: "1px solid #333", borderRadius: 8 }} />
                <Bar dataKey="value" fill="#10b981" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="card">
            <h3 className="mb-4 font-black text-amber-400">Temps moyen au restaurant</h3>
            <div className="text-5xl font-black text-white">
              {formatInteger(data.avg_time_at_resto)}{" "}
              <span className="text-lg font-normal text-white/40">min</span>
            </div>
            <p className="mt-2 text-sm text-white/40">
              Temps moyen que les étudiants sont prêts à passer au resto.
            </p>
          </div>
        </div>

        {facultyData.length > 0 && (
          <div className="card">
            <h3 className="mb-4 font-black text-amber-400">Répartition par filière (top 6)</h3>
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={facultyData} layout="vertical" margin={{ left: 20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" />
                <XAxis type="number" stroke="#ffffff50" tick={{ fill: "#ffffff80", fontSize: 11 }} />
                <YAxis
                  dataKey="name"
                  type="category"
                  stroke="#ffffff50"
                  tick={{ fill: "#ffffff80", fontSize: 11 }}
                  width={130}
                />
                <Tooltip contentStyle={{ background: "#1a1a2e", border: "1px solid #333", borderRadius: 8 }} />
                <Bar dataKey="value" fill="#3b82f6" radius={[0, 6, 6, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}

        <p className="pb-4 text-center text-xs text-white/20">
          INF 232 EC2 — UniResto Data Collector · {new Date().getFullYear()}
        </p>
      </div>
    </div>
  );
}

export default function App() {
  const [page, setPage] = useState("form");

  return page === "form" ? (
    <FormPage onSubmitted={() => setPage("dashboard")} />
  ) : (
    <Dashboard onBack={() => setPage("form")} />
  );
}
