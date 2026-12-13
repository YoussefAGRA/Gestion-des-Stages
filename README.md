# Gestion des stages (front-end)

Application web de suivi des stages d'un établissement. L'étudiant déclare son stage, demande un encadrant et suit ses demandes. L'enseignant valide ou refuse les stages qui lui sont soumis. L'administration voit tous les stages et leur statut dans un tableau de bord.

Ce dépôt contient l'interface. L'API (Node.js, Express, MySQL) est dans le dépôt [Gestion-des-Stages-Back-End](https://github.com/YoussefAGRA/Gestion-des-Stages-Back-End).

## Fonctionnalités

- **Comptes** : inscription et connexion, avec un espace par rôle (étudiant, enseignant, administrateur).
- **Espace étudiant** : nouvelle demande de stage, suivi de la réponse de l'encadrant, historique des demandes, notifications.
- **Espace enseignant** : liste des stages en attente, validation ou refus.
- **Espace administrateur** : statistiques des stages (en cours, validés, refusés) et liste complète.
- **Site public** : page d'accueil et page de contact.

## Stack

| Partie | Technologies |
|---|---|
| Front-end (ce dépôt) | React 18, Vite, React Router 6, Ant Design, Axios, TanStack Query, Framer Motion |
| Back-end ([dépôt séparé](https://github.com/YoussefAGRA/Gestion-des-Stages-Back-End)) | Node.js, Express, MySQL, authentification JWT, bcrypt, Multer |

## Installation

### Prérequis

- Node.js 18 ou plus récent
- MySQL (par exemple via XAMPP)
- L'API du dépôt back-end, lancée sur le port 5001

### 1. Lancer l'API

```bash
git clone https://github.com/YoussefAGRA/Gestion-des-Stages-Back-End.git
cd Gestion-des-Stages-Back-End
npm install
cp .env.example .env    # renseignez l'accès MySQL et un JWT_SECRET
npm run migrate         # crée les tables
npm run dev             # API sur http://localhost:5001
```

### 2. Lancer l'interface

```bash
git clone https://github.com/YoussefAGRA/Gestion-des-Stages.git
cd Gestion-des-Stages
npm install
npm run dev
```

Ouvrez http://localhost:5173.

> L'adresse de l'API (`http://localhost:5001`) est pour l'instant fixée dans le code (`src/config/api.js` et quelques composants). L'API doit donc tourner sur ce port.

## Scripts

| Commande | Rôle |
|---|---|
| `npm run dev` | serveur de développement |
| `npm run build` | build de production dans `dist/` |
| `npm run preview` | sert le build localement |
| `npm run lint` | ESLint |

## Structure

```
src/
  components/
    student/     espace étudiant
    teacher/     espace enseignant
    admin/       espace administrateur
  api/           appels à l'API (Axios)
  config/        URL de l'API
  pages/, routes/
```

## Équipe

Projet réalisé en équipe en 2025 :

- Youssef Agra : [portfolio](https://youssef-agra.vercel.app) · [LinkedIn](https://www.linkedin.com/in/youssef-agra)
- Ayoub Errechaki
- sabiir-ux
