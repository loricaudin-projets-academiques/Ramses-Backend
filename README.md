# RAMSES 12 - Back-End

Projet réalisé dans le cadre de la SAÉ S6.A.01 - Évolution d'une application

Projet initial réalisé par le BUT3 RA2, avancé par le BUT3 RA1 (2024-2025)

## Équipe projet

| Étudiant               | Module / Poste                 | Éventuel pseudo        |
| :---------------------:|:------------------------------:|:----------------------:|
| Corentin ALBERT        | EDT                            |                        |
| Loric AUDIN            | Users                          |                        |
| Gatta BA               | Stages & Alternances           | byodd                  |
| Thomas BIABIANY        | Stages & Alternances - Mailing | claquetteuuuh          |
| Christopher BONDIER    | Notes                          | Nuggets                |
| Lomé BORDES            | Absences                       |                        |
| Yacine BOUANANI        | Notes                          |                        |
| Mehdi BOURBON          | EDT - Mailing - Chef de projet |                        |
| Astrid DÉLÉPINE        | EDT                            |                        |
| David DOUANGMARATH     | Absences                       |                        |
| Abd-El-Rahmen GHERIBI  | Mailing - Ressources           |                        |
| Hugo MAYRAND           | Absences                       |                        |
| Camille MORFIN         | Ressources                     |                        |
| Baptiste ROUSSELOT     | RGPD                           | photo de profil tortue |
| Eliott SAUVAGET        | Users                          | p2203596               |
| Valentin SONNEY        | EDT                            |                        |
| Rayan TAIL             | Stages & Alternances           | Nid77                  |
| TEWELDE HABTAY Felmon  | Notes                          |                        |
| Baptiste TRICOT        | Absences                       |                        |

## Sommaire
1. [Applications conseillées](#applications-conseillées)
2. [Prérequis](#prérequis)
3. [Clonage](#clonage)
4. [Installation](#installation)
5. [Démarrage du projet](#démarrage-du-projet)
6. [Commandes](#commandes)
7. [Documentation des modules](#documentation-des-modules)

## Applications conseillées

- **IDE** : JetBrains (IntelliJ IDEA, WebStorm, ...) avec la licence étudiante (gratuite).
- **Git** : Git Fork pour une visualisation graphique.
- **Postman** : Pour faire des requêtes HTTP (GET, POST, ...)

## Prérequis

- Git
- Node.js version >= 18
- Docker (optionnel mais recommandé)

## Clonage

<a name="clonage"></a>
```
git clone https://forge.univ-lyon1.fr/ramses2/backend.git
```

## Installation
<a name="installation"></a>

### Créer la base de données 

Pour lancer le back :

```
docker compose up -d
```

Dans ce docker compose, il y a:
- PostgreSQL
- Un support de base de données ([Prisma](http://localhost:5555)) à lancer avec la commande suivante (avec le back lancé):

```
docker compose exec api npx prisma studio
```

Créer un fichier .env à la racine du projet avec dedans : 

```
DATABASE_URL=postgresql://root:root@localhost:3306/ramses
SESSION_SECRET="un truc secret"
CAS_URL="https://cas.univ-lyon1.fr/cas"
```

Puis faire les commandes suivantes.
- `npm install`
- `npm install -g @nestjs/cli` (la CLI nest.js)
- `docker compose exec api npm install` (avec le back lancé dans un autre terminal)
- `npx prisma migrate dev` (met les models prisma dans la base de données)
- `npx prisma generate` (synchronise les models au code)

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
