# Notes Reminder - Documentation

## Présentation

Le module Notes Reminder est un service automatisé qui surveille les dates limites de dépôt des notes et envoie des rappels par email aux enseignants concernés lorsque ces échéances approchent.

## Fonctionnement

### Principe général

Le système vérifie régulièrement (tous les jours à 1h du matin par défaut) s'il existe des groupes dont la date limite de dépôt des notes (`notesDeadline`) arrive dans les 7 prochains jours. Pour chaque groupe concerné, le système identifie les notes qui n'ont pas encore été déposées (`isDeposited = false`) et envoie un email de rappel aux enseignants responsables de ces notes.

### Implémentation technique

Le service utilise le système de tâches planifiées (cron jobs) de NestJS via le décorateur `@Cron` du package `@nestjs/schedule`. Ce décorateur permet d'exécuter automatiquement une méthode à intervalles réguliers selon une expression cron.

```typescript
@Cron(CronExpression.EVERY_DAY_AT_1AM)
async checkDeadlinesAndSendReminders(): Promise<number> {
  // Logique de vérification et d'envoi des rappels
}
```

## Utilisation

### Configuration

Le service est configuré par défaut pour s'exécuter tous les jours. Cette configuration est définie au niveau du code via le décorateur `@Cron(CronExpression.EVERY_DAY_AT_1AM)`.

> **Note importante**: Avec l'approche basée sur le décorateur `@Cron`, l'intervalle est défini au moment de la compilation et ne peut pas être modifié dynamiquement pendant l'exécution de l'application.

### API disponible

Le module expose les endpoints suivants:

#### Déclencher manuellement les rappels

```
POST /notes-reminder/trigger
```

Cette route permet de déclencher manuellement la vérification des échéances et l'envoi des rappels, sans attendre la prochaine exécution planifiée.

**Réponse**:
```json
{
  "message": "Notes deadline reminders triggered manually",
  "teachersNotified": 3
}
```

#### Vérifier le statut du service

```
GET /notes-reminder/status
```

Cette route permet de vérifier si le service de rappel est actif.

**Réponse**:
```json
{
  "status": "active",
  "message": "Notes reminder service is running"
}
```

#### Mettre à jour l'intervalle (pour compatibilité API uniquement)

```
POST /notes-reminder/interval/:minutes
```

Cette route est maintenue pour la compatibilité API, mais n'a pas d'effet réel sur l'intervalle d'exécution en raison des limitations du décorateur `@Cron`.

**Paramètres**:
- `minutes`: Nombre de minutes entre chaque vérification (doit être ≥ 1)

**Réponse**:
```json
{
  "success": true,
  "message": "Reminder interval updated to 15 minutes"
}
```

## Format des emails de rappel

Les emails de rappel envoyés aux enseignants contiennent:
- Le nom du groupe concerné
- La date limite de dépôt des notes
- La liste des notes en attente avec leurs matières et dates de test

Exemple de contenu d'email:

```
Bonjour [Prénom] [Nom],

Nous vous rappelons que vous avez des notes à déposer pour le groupe [Nom du groupe] avant le [Date limite].

Voici la liste des notes en attente:
- [Matière 1] (Test du [Date du test 1])
- [Matière 2] (Test du [Date du test 2])

Merci de déposer ces notes dès que possible.

Cordialement,
L'équipe pédagogique
```

## Dépendances

Le module Notes Reminder dépend des modules suivants:
- `PrismaModule`: Pour l'accès à la base de données
- `MailModule`: Pour l'envoi des emails
- `ScheduleModule`: Pour la gestion des tâches planifiées

## Schéma de la base de données

Le service utilise principalement les tables suivantes:
- `Group`: Pour récupérer les groupes avec leur date limite de dépôt des notes (`notesDeadline`)
- `Note`: Pour identifier les notes non déposées (`isDeposited = false`)
- `User`: Pour obtenir les informations des enseignants (email, nom, prénom)
- `ResourceApogee`: Pour obtenir les informations sur les matières