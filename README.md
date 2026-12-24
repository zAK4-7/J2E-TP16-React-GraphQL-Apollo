# TP16 — Projet React avec GraphQL et Apollo Client

Application React consommant une API GraphQL (Spring Boot) via **Apollo Client** + **Tailwind CSS**.

## Fonctionnalités

![Application](docs/01-app-initial.png)

- Liste des comptes avec solde total agrégé (`totalSolde`)
- Création d'un compte (mutation `saveCompte`)
- Ajout de transactions — dépôts / retraits (mutation `addTransaction`)
- Historique des transactions filtrable par compte
- Suppression d'un compte et de ses transactions (mutation `deleteCompte`)

## Mutations vérifiées en réel

![Création d'un compte](docs/02-create-compte.png)

Compte `#4` créé via l'interface : le total passe de `7 000,00 €` à `11 200,00 €`.

![Ajout d'une transaction](docs/03-transaction.png)

Transaction `DEPOT +750,00 €` sur le compte `#4` : l'agrégat passe à `2 250,00 €` de dépôts.

## Structure

```
J2E-TP16-React-GraphQL-Apollo/
├── src/main/java/com/example/banque/     # API GraphQL Spring Boot (port 8082)
│   ├── controllers/CompteControllerGraphQL.java
│   └── resources/graphql/schema.graphqls
└── frontend/                             # React + Vite (port 3000)
    └── src/
        ├── apollo/client.js              # ApolloClient + InMemoryCache
        ├── graphql/{queries,mutations,types}.js
        └── components/{CompteList,CreateCompte,TransactionForm,TransactionList}.jsx
```

## Installation

```bash
# 1. Backend GraphQL
mvn spring-boot:run              # http://localhost:8082/graphql

# 2. Frontend
cd frontend
npm install
npm run dev                      # http://localhost:3000
```

Vite proxifie `/graphql` vers `localhost:8082`, ce qui évite tout problème CORS en développement.

## Schéma GraphQL

```graphql
type Query {
  allComptes: [Compte]
  compteById(id: ID): Compte
  findCompteByType(type: TypeCompte): [Compte]
  totalSolde: SoldeStats
  allTransactions: [Transaction]
  compteTransactions(id: ID): [Transaction]
  transactionStats: TransactionStats
}

type Mutation {
  saveCompte(compte: CompteRequest): Compte
  deleteCompte(id: ID): Boolean
  addTransaction(transaction: TransactionRequest): Transaction
}
```

## Tests

- **Backend** : 13 tests `HttpGraphQlTester` (`mvn test`) — requêtes, mutations, cas d'erreur (compte inexistant, date invalide)
- **Frontend** : 4 tests Vitest + Testing Library + `MockedProvider` (`npm test`)

## Points durs rencontrés

- **`create-react-app` est déprécié** et refuse les majuscules dans le nom du projet → projet initialisé avec **Vite**, qui reprend exactement la même API React.
- **`@apollo/client@4.x` supprime `MockedProvider`** : version 4.3.12 installée par défaut, tests impossibles. Épinglé en **3.11+** (`MockedProvider` toujours exporté) pour correspondre au TP et à la documentation.
- **Tailwind v4 casse la configuration `npx tailwindcss init`** du TP → épinglé en **Tailwind 3.4** avec `tailwind.config.js` + `postcss.config.js`.
- **`Transaction.compte` manquait** au schéma d'origine : le client React ne pouvait pas afficher le compte d'une transaction → ajout du champ et d'un `@SchemaMapping`.
- **`deleteCompte` doit supprimer les transactions d'abord**, sinon violation de clé étrangère → suppression explicite dans la couche transactionnelle.
- **Clic Playwright intercepté par `<label>`** englobant le bouton submit → soumission via `form.requestSubmit()`.
