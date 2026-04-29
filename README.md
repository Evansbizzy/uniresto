# 🍽️ UniResto — Application de Collecte de Données

**INF 232 EC2 — TP: Application de collecte et analyse descriptive des données**

---

## Structure du projet

```
uniresto/
├── frontend/          ← React + Tailwind + Recharts
│   ├── src/
│   │   ├── App.jsx    ← Formulaire + Dashboard
│   │   ├── main.jsx
│   │   └── index.css
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
├── backend/
│   ├── main.py        ← FastAPI + SQLite
│   └── requirements.txt
├── railway.toml       ← Config déploiement
└── README.md
```

---

## Lancer en local (développement)

### Étape 1 — Backend (Python)

```bash
cd backend
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

> API disponible sur http://localhost:8000

### Étape 2 — Frontend (React)

```bash
cd frontend
npm install
npm run dev
```

> Application disponible sur http://localhost:5173

---

## Déploiement sur Railway (URL publique)

### Prérequis
- Compte Railway gratuit : https://railway.app
- Git installé sur votre machine

### Étapes

**1. Préparer le dépôt**
```bash
git init
git add .
git commit -m "Initial commit - UniResto app"
```

**2. Déployer sur Railway**
```bash
# Installer Railway CLI
npm install -g @railway/cli

# Se connecter
railway login

# Créer et déployer
railway init
railway up
```

**3. Ajouter un volume Railway pour SQLite**
- Dans le service Railway, ajoutez un **Volume**
- Montez-le sur le chemin `/data`
- L'application utilisera automatiquement `/data/uniresto.db`

> Sans volume, SQLite fonctionnera mais les données seront perdues lors des redéploiements.

**4. Obtenir votre URL**
```bash
railway open
```

> Copiez l'URL générée (ex: `https://uniresto-production.up.railway.app`) et envoyez-la au professeur.

### Notes de déploiement
- Le dépôt contient maintenant un `Dockerfile` racine : Railway build automatiquement le frontend React puis démarre FastAPI
- Le healthcheck Railway utilise `GET /stats`

---

## Fonctionnalités

### Formulaire de collecte (4 étapes)
- Informations personnelles (nom, âge, genre, filière)
- Budget alimentaire (budget/jour, montant dépensé au resto, repas/semaine)
- Assiettes & temps (souhaitées vs abordables, temps au resto, moment préféré)
- Satisfaction & suggestions (note 1-5, champ libre)

### Tableau de bord analytique
- **6 KPIs** : total réponses, budget moyen, dépense moyenne, satisfaction, assiettes souhaitées vs abordables
- **Analyse de l'écart** : désir vs pouvoir d'achat
- **Graphiques** : genre (pie), moment préféré (bar), satisfaction (bar), filières (horizontal bar)
- **Temps moyen** au restaurant

### API Endpoints
| Méthode | Route | Description |
|---------|-------|-------------|
| POST | `/submit` | Soumettre une réponse |
| GET | `/stats` | Statistiques descriptives |
| GET | `/responses` | Toutes les réponses brutes |

---

## Stack technique
- **Frontend** : React 18, Tailwind CSS, Recharts, Vite
- **Backend** : Python FastAPI, SQLite, Uvicorn
- **Déploiement** : Railway (gratuit)
