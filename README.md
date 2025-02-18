# Backend

## Branches

- Main : Branche principale du projet.
- Develop : Branche du projet mis en communs.
- SA/dev : Branch du module Stages et Alternances.
- Notes/dev : Branches du Module de notes.
- EDT/dev : Branche du module des Emplois Du Temps.
- Mails/dev : Branche du module de Mails.
- Users/dev : Nranche du module de gestion des utilisateurs.
- Absences/dev : Branche du module d'Absences.
- RE/dev : Branche du module Ressources Enseignants.

## Sommaire
1. [Applications conseillées](#applications-conseillées)
2. [Prérequis](#prérequis)
3. [Clonage](#clonage)
4. [Installation](#installation)
5. [Démarrage du projet](#démarrage-du-projet)
6. [Commandes](#commandes)

## Applications conseillées
<a name="app-cons"></a>
- **IDE** : JetBrain (Intellij IDEA, WebStorm, ...) avec la licence étudiante (gratuite).
- **Git** : Git Fork pour une visualisation graphique.
- **Postman** : Pour faire des requêtes HTTP (GET, POST, ...)

## Prérequis
<a name="prerequis"></a>
- Git
- Node version >= 18
- Docker (optionnel mais recommandé)

## Clonage

<a name="clonage"></a>
```
git clone https://forge.univ-lyon1.fr/ramses2/backend.git
```

## Installation
<a name="installation"></a>

Créer la base de donnée

```
docker compose up -d
```

Dans ce docker compose, il y a:
- MySQL
- Un support de base de donnée ([PhpMyAdmin](http://localhost:8080))

Créer un fichier .env à la racine du projet avec dedans
```
DATABASE_URL=mysql://root:root@localhost:3306/ramses
SESSION_SECRET="un truc secret"
CAS_URL="https://cas.univ-lyon1.fr/cas"
```
Puis faites les commandes suivantes.
- `npm install`
- `npm install -g @nestjs/cli` (La cli nest.js)
- `npx prisma migrate dev` (Met les models prisma dans bd)
- `npx prisma generate` (Synchronise les models au code)
## Démarrage du projet

<a name="demarrage-du-projet"></a>
- **Dev**: `npm run start:dev`
- **Prod**: `npm run start:prod`

## Commandes

<a name="commandes"></a>
- Créer un module : `nest generate module <module>`
- Créer un service : `nest generate service <module>`
- Créer un controller : `nest generate controller <module>`
  