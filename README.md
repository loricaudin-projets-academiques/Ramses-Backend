## PDFMailer - Documentation de l'API

### **Description**

PDFMailer est une API prototype permettant de générer un PDF personnalisé pour chaque étudiant à partir de données stockées temporairement dans des fichiers JSON, puis de l'envoyer en pièce jointe par e-mail via un serveur SMTP.

Stockage des données : Les informations des étudiants et du personnel sont actuellement enregistrées dans des fichiers JSON (students.json et staff.json) en attendant la mise en place d'une base de données.
Serveur SMTP utilisé : Pour les tests, l'application utilise MailHog comme serveur SMTP local. Une intégration avec le serveur SMTP de l'université sera réalisée dès que les accès et informations nécessaires seront disponibles.

### **Auteur**

- **Djibril Fall Groupe Gestion des mails**
- **Contact :** [djibril.fall@etu.univ-lyon1.fr](mailto:djibril.fall@etu.univ-lyon1.fr)

---

### **Pré-requis**

1. **Node.js** : Version 14 ou supérieure.
2. **NestJS** : Framework utilisé pour développer l'API.
3. **Docker** (optionnel) : Pour exécuter MailHog, un serveur SMTP local pour tester les envois d'e-mails.

---

### **Installation**

1. Clonez le projet :

   ```bash
   git clone https://forge.univ-lyon1.fr/ramses2/backend.git
   cd backend
   ```

2. Installez les dépendances :

   ```bash
   npm install
   ```

3. Assurez-vous que MailHog est en cours d'exécution pour capturer les e-mails. Si ce n'est pas le cas, lancez-le avec Docker :

   ```bash
   docker run -d -p 1025:1025 -p 8025:8025 mailhog/mailhog
   ```

4. Lancez l'application NestJS :

   ```bash
   npm run start:dev
   ```

5. L'application sera disponible sur [http://localhost:3000](http://localhost:3000).

---

### **Endpoint : Génération et envoi du PDF**

#### **URL**

```plaintext
POST /pdf-mailer/send
```

#### **Description**

Cet endpoint permet de :

1. Générer un PDF personnalisé pour un étudiant.
2. Envoyer ce PDF par e-mail via le compte d'un membre du staff.

#### **Requête**

##### **Headers**

| Clé            | Valeur             |
| -------------- | ------------------ |
| `Content-Type` | `application/json` |

##### **Body**

Le corps de la requête doit être au format JSON et contenir :

- `studentId` : L'ID de l'étudiant (doit exister dans `students.json`).
- `staffId` : L'ID du membre du staff (doit exister dans `staff.json`).

**Exemple :**

```json
{
  "studentId": 1,
  "staffId": 2
}
```

---

#### **Réponse**

##### **En cas de succès :**

Code HTTP : `200 OK`  
**Exemple :**

```json
{
  "message": "PDF envoyé avec succès de ibrahima.diop@iut.edu à NDIAYE Samba."
}
```

##### **En cas d’erreur :**

- **Étudiant ou staff introuvable :**

  ```json
  {
    "statusCode": 404,
    "message": "Étudiant avec l'ID 99 non trouvé.",
    "error": "Not Found"
  }
  ```

- **Autres erreurs (par exemple, problème SMTP) :**
  ```json
  {
    "statusCode": 500,
    "message": "Erreur lors de l'envoi de l'e-mail.",
    "error": "Internal Server Error"
  }
  ```

---

### **Tester l'API**

#### **Avec cURL :**

```bash
curl -X POST http://localhost:3000/pdf-mailer/send \
-H "Content-Type: application/json" \
-d '{
  "studentId": 1,
  "staffId": 2
}'
```

#### **Avec Postman :**

1. Créez une nouvelle requête **POST**.
2. Utilisez l'URL : `http://localhost:3000/pdf-mailer/send`.
3. Ajoutez le header :
   - `Content-Type` : `application/json`.
4. Ajoutez le corps :
   ```json
   {
     "studentId": 1,
     "staffId": 2
   }
   ```
5. Envoyez la requête.

---

### **Démonstration avec MailHog**

1. Accédez à l'interface web de MailHog : [http://localhost:8025](http://localhost:8025).
2. Vérifiez que l'e-mail envoyé apparaît dans la liste.
3. Téléchargez la pièce jointe PDF et ouvrez-la pour vérifier son contenu.

---

### **Fichiers JSON utilisés**

#### **`students.json`**

Contient les informations des étudiants. Exemple :

```json
[
  {
    "id": 1,
    "student": {
      "name": "NDIAYE",
      "firstName": "Samba",
      "promotion": "2023-2024",
      "apprenticeship": {
        "BUT1": "non",
        "BUT2": "non",
        "BUT3": "oui"
      },
      "pathways": ["BUT2 RA", "BUT3 RA"],
      "mobility": {
        "abroad": false,
        "details": null
      }
    },
    "programs": {
      "BUT1": [
        {
          "name": "Programmation",
          "subjects": ["C", "Web Interfaces", "Java"],
          "average": 10,
          "rank": 50
        }
      ]
    },
    "otherInfo": {
      "absences": 5,
      "headOfDepartment": {
        "name": "Noura Faci",
        "signatureDate": "12 mars 2024"
      }
    }
  }
]
```

#### **`staff.json`**

Contient les informations des membres du staff. Exemple :

```json
[
  {
    "id": 1,
    "name": "Noura Faci",
    "email": "noura.faci@iut.edu",
    "role": "Chef de département",
    "smtpPassword": "securepassword1"
  }
]
```

---

### **Auteur**

- **Nom** : Djibril Fall
- **Contact** : [djibril.fall@etu.univ-lyon1.fr](mailto:djibril.fall@etu.univ-lyon1.fr)
