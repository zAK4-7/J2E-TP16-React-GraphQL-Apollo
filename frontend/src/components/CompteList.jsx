import React from 'react';
import { useQuery, useMutation } from '@apollo/client';
import { GET_ALL_COMPTES, GET_TOTAL_SOLDE } from '../graphql/queries';
import { DELETE_COMPTE } from '../graphql/mutations';

const euro = new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' });

/**
 * Lists every account with a running total of the balances.
 * refetchQueries keeps the aggregate in sync after a deletion.
 */
const CompteList = ({ onSelect }) => {
  const { loading, error, data, refetch } = useQuery(GET_ALL_COMPTES);
  const { data: stats } = useQuery(GET_TOTAL_SOLDE);
  const [deleteCompte] = useMutation(DELETE_COMPTE, {
    refetchQueries: [{ query: GET_ALL_COMPTES }, { query: GET_TOTAL_SOLDE }],
  });

  if (loading) return <p className="text-gray-500">Chargement...</p>;
  if (error) return <p className="text-red-600">Erreur : {error.message}</p>;
  if (!data.allComptes.length) {
    return <p className="text-gray-500">Aucun compte pour le moment.</p>;
  }

  return (
    <section className="bg-white rounded-lg shadow p-6">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-semibold text-gray-800">Liste des Comptes</h2>
        {stats && (
          <span className="text-sm text-gray-600">
            {stats.totalSolde.count} comptes &middot; total {euro.format(stats.totalSolde.sum)}
          </span>
        )}
      </div>

      <ul className="divide-y divide-gray-100" data-testid="compte-list">
        {data.allComptes.map((compte) => (
          <li key={compte.id} className="py-3 flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => onSelect && onSelect(compte.id)}
              className="text-left flex-1 hover:bg-gray-50 rounded px-2 py-1"
            >
              <div className="flex items-center gap-2">
                <span className="font-mono text-xs text-gray-400">#{compte.id}</span>
                <span
                  className={
                    compte.type === 'COURANT'
                      ? 'px-2 py-0.5 rounded text-xs bg-blue-100 text-blue-800'
                      : 'px-2 py-0.5 rounded text-xs bg-emerald-100 text-emerald-800'
                  }
                >
                  {compte.type}
                </span>
              </div>
              <div className="text-lg font-semibold text-gray-900">{euro.format(compte.solde)}</div>
              <div className="text-xs text-gray-500">
                créé le {new Date(compte.dateCreation).toLocaleDateString('fr-FR')}
              </div>
            </button>
            <button
              type="button"
              onClick={() => deleteCompte({ variables: { id: compte.id } }).then(() => refetch())}
              className="text-sm text-red-600 hover:underline"
              aria-label={`Supprimer le compte ${compte.id}`}
            >
              Supprimer
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
};

export default CompteList;