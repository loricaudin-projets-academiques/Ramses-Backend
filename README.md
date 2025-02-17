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

## Installation

Créer le fichier .env à la racine du backend
```
DATABASE_URL=mysql://root:root@localhost:3306/ramses
SESSION_SECRET="un truc secret"
CAS_URL="https://cas.univ-lyon1.fr/cas"
```
Lancer votre serveur mysql. <br>
Puis faites les commandes suivantes.
```
npm install
npx prisma migrate dev
npx prisma generate
npm run start:dev
```

