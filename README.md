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
## Fichiers de RA2
- [Suivi des tâches](https://univlyon1fr-my.sharepoint.com/:x:/g/personal/samba-ndojh_ndiaye_365_univ-lyon1_fr/Ed8weQhiR7NGtUJUkjnjxGMB7MNOf1HtiTb2LI-uczBS7Q?rtime=0QfeCjJR3Ug)
- [Présentation](readmefiles/Diapo%20Oral.pptx)
- [Rapport](readmefiles/Dossier%20technique%20RAMSES%202%20(BUT3-RA2).pdf)

### Groupes projet
- Cyril D. (Chef Global et Mails)
- Jason G. (Chef Global et SA)
- Axel R. et Erwan C. (Chefs EDT)
- Lucas, Mathis et Nahil (Membres EDT et RGPD)
- Sami A. et Anis O. (Chef RE)
- Enzo et Touhami (Membres RE)
- Benjamin D. (Chef Mails)
- Djibril F. (Membre Mails)
- Emmanuel A. et Thimothée A. (Chefs Notes)
- Emmanuel A. (Chef Users et Admin)
- Clément C. et Victor V. (Membres Notes)
- Evan B. (Chef SA)
- Lina L. et Khanison (Membres SA)


### Lead développeur global
- Emmanuel ARDOIN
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
- `npx prisma migrate dev` (Met les models prisma dans bd)n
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

## Documentation des modules

<a name="modules-documentation"></a>
- [Notes Reminder](src/modules/notes-reminder/README.md) - Service automatisé de rappel des échéances de dépôt de notes
