import React, { useState } from 'react';
import CompteList from './components/CompteList';
import CreateCompte from './components/CreateCompte';
import TransactionForm from './components/TransactionForm';
import TransactionList from './components/TransactionList';

/**
 * Two column layout: accounts on the left, transactions on the right.
 * Selecting an account filters the transaction history.
 */
function App() {
  const [selectedCompte, setSelectedCompte] = useState(null);

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto px-4">
        <h1 className="text-4xl font-bold text-center mb-2 text-gray-800">
          Gestion des Comptes et Transactions
        </h1>
        <p className="text-center text-gray-500 mb-8">
          React + Apollo Client + GraphQL + Tailwind CSS
        </p>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="space-y-6">
            <CreateCompte />
            <CompteList onSelect={setSelectedCompte} />
            {selectedCompte && (
              <button
                type="button"
                onClick={() => setSelectedCompte(null)}
                className="text-sm text-blue-600 hover:underline"
              >
                Afficher toutes les transactions
              </button>
            )}
          </div>
          <div className="space-y-6">
            <TransactionForm />
            <TransactionList compteId={selectedCompte} />
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;