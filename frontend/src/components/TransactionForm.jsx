import React, { useState } from 'react';
import { useMutation, useQuery } from '@apollo/client';
import { ADD_TRANSACTION } from '../graphql/mutations';
import { GET_ALL_COMPTES, GET_ALL_TRANSACTIONS, GET_TRANSACTION_STATS, GET_TOTAL_SOLDE } from '../graphql/queries';
import { TypeTransaction } from '../graphql/types';

const emptyForm = { compteId: '', montant: '', type: TypeTransaction.DEPOT };

/**
 * Adds a deposit or a withdrawal to an existing account.
 * The backend rejects an unknown account, so the error is surfaced to the user.
 */
const TransactionForm = () => {
  const [form, setForm] = useState(emptyForm);
  const [feedback, setFeedback] = useState(null);

  const { data: comptesData } = useQuery(GET_ALL_COMPTES);
  const [addTransaction, { loading }] = useMutation(ADD_TRANSACTION, {
    refetchQueries: [
      { query: GET_ALL_TRANSACTIONS },
      { query: GET_TRANSACTION_STATS },
      { query: GET_ALL_COMPTES },
      { query: GET_TOTAL_SOLDE },
    ],
  });

  const comptes = comptesData ? comptesData.allComptes : [];

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((previous) => ({ ...previous, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setFeedback(null);

    const montant = Number.parseFloat(form.montant);
    if (!form.compteId) {
      setFeedback({ kind: 'error', text: 'Sélectionnez un compte.' });
      return;
    }
    if (Number.isNaN(montant) || montant <= 0) {
      setFeedback({ kind: 'error', text: 'Le montant doit être supérieur à zéro.' });
      return;
    }

    try {
      await addTransaction({
        variables: {
          transactionRequest: {
            compteId: Number.parseInt(form.compteId, 10),
            montant,
            type: form.type,
          },
        },
      });
      setForm({ ...emptyForm, compteId: form.compteId });
      setFeedback({ kind: 'success', text: 'Transaction enregistrée.' });
    } catch (error) {
      setFeedback({ kind: 'error', text: `Erreur : ${error.message}` });
    }
  };

  return (
    <section className="bg-white rounded-lg shadow p-6">
      <h2 className="text-xl font-semibold text-gray-800 mb-4">Nouvelle transaction</h2>
      <form onSubmit={handleSubmit} className="space-y-4" data-testid="transaction-form">
        <label className="block">
          <span className="block text-sm font-medium text-gray-700 mb-1">Compte</span>
          <select
            name="compteId"
            value={form.compteId}
            onChange={handleChange}
            required
            className="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">-- Choisir un compte --</option>
            {comptes.map((compte) => (
              <option key={compte.id} value={compte.id}>
                #{compte.id} - {compte.type} - {compte.solde} EUR
              </option>
            ))}
          </select>
        </label>

        <label className="block">
          <span className="block text-sm font-medium text-gray-700 mb-1">Montant</span>
          <input
            type="number"
            name="montant"
            step="0.01"
            min="0"
            value={form.montant}
            onChange={handleChange}
            required
            placeholder="Montant de l'opération"
            className="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </label>

        <label className="block">
          <span className="block text-sm font-medium text-gray-700 mb-1">Type</span>
          <select
            name="type"
            value={form.type}
            onChange={handleChange}
            required
            className="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value={TypeTransaction.DEPOT}>Dépôt</option>
            <option value={TypeTransaction.RETRAIT}>Retrait</option>
          </select>
        </label>

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-emerald-600 hover:bg-emerald-700 disabled:bg-emerald-300 text-white font-medium py-2 rounded"
        >
          {loading ? 'Enregistrement...' : 'Ajouter la transaction'}
        </button>

        {feedback && (
          <p
            role="status"
            className={feedback.kind === 'error' ? 'text-sm text-red-600' : 'text-sm text-emerald-600'}
          >
            {feedback.text}
          </p>
        )}
      </form>
    </section>
  );
};

export default TransactionForm;