import React, { useState } from 'react';
import { useMutation } from '@apollo/client';
import { SAVE_COMPTE } from '../graphql/mutations';
import { GET_ALL_COMPTES, GET_TOTAL_SOLDE } from '../graphql/queries';
import { TypeCompte } from '../graphql/types';

const emptyForm = { solde: '', type: TypeCompte.COURANT };

const CreateCompte = () => {
  const [form, setForm] = useState(emptyForm);
  const [feedback, setFeedback] = useState(null);

  const [saveCompte, { loading }] = useMutation(SAVE_COMPTE, {
    refetchQueries: [{ query: GET_ALL_COMPTES }, { query: GET_TOTAL_SOLDE }],
  });

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((previous) => ({ ...previous, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setFeedback(null);

    const solde = Number.parseFloat(form.solde);
    if (Number.isNaN(solde) || solde < 0) {
      setFeedback({ kind: 'error', text: 'Le solde doit être un nombre positif.' });
      return;
    }

    try {
      await saveCompte({ variables: { compte: { solde, type: form.type } } });
      setForm(emptyForm);
      setFeedback({ kind: 'success', text: 'Compte créé.' });
    } catch (error) {
      setFeedback({ kind: 'error', text: `Erreur : ${error.message}` });
    }
  };

  return (
    <section className="bg-white rounded-lg shadow p-6">
      <h2 className="text-xl font-semibold text-gray-800 mb-4">Créer un compte</h2>
      <form onSubmit={handleSubmit} className="space-y-4" data-testid="create-compte-form">
        <label className="block">
          <span className="block text-sm font-medium text-gray-700 mb-1">Solde</span>
          <input
            type="number"
            name="solde"
            step="0.01"
            min="0"
            value={form.solde}
            onChange={handleChange}
            required
            placeholder="Entrez le solde initial"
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
            <option value={TypeCompte.COURANT}>Courant</option>
            <option value={TypeCompte.EPARGNE}>Épargne</option>
          </select>
        </label>

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-blue-300 text-white font-medium py-2 rounded"
        >
          {loading ? 'Création...' : 'Créer un compte'}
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

export default CreateCompte;