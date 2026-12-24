import React from 'react';
import { useQuery } from '@apollo/client';
import { GET_ALL_TRANSACTIONS, GET_TRANSACTION_STATS } from '../graphql/queries';

const euro = new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' });

/** History of every operation with a deposits / withdrawals summary. */
const TransactionList = ({ compteId }) => {
  const { loading, error, data } = useQuery(GET_ALL_TRANSACTIONS);
  const { data: stats } = useQuery(GET_TRANSACTION_STATS);

  if (loading) return <p className="text-gray-500">Chargement...</p>;
  if (error) return <p className="text-red-600">Erreur : {error.message}</p>;

  const transactions = compteId
    ? data.allTransactions.filter((t) => t.compte && String(t.compte.id) === String(compteId))
    : data.allTransactions;

  return (
    <section className="bg-white rounded-lg shadow p-6">
      <h2 className="text-xl font-semibold text-gray-800 mb-1">
        Historique des transactions
        {compteId ? ` (compte #${compteId})` : ''}
      </h2>
      {stats && (
        <p className="text-sm text-gray-600 mb-4">
          {stats.transactionStats.count} opérations &middot; dépôts{' '}
          {euro.format(stats.transactionStats.sumDepots)} &middot; retraits{' '}
          {euro.format(stats.transactionStats.sumRetraits)}
        </p>
      )}

      {transactions.length === 0 ? (
        <p className="text-gray-500">Aucune transaction.</p>
      ) : (
        <ul className="divide-y divide-gray-100" data-testid="transaction-list">
          {transactions.map((transaction) => (
            <li key={transaction.id} className="py-3 flex items-center justify-between">
              <div>
                <span
                  className={
                    transaction.type === 'DEPOT'
                      ? 'px-2 py-0.5 rounded text-xs bg-emerald-100 text-emerald-800'
                      : 'px-2 py-0.5 rounded text-xs bg-rose-100 text-rose-800'
                  }
                >
                  {transaction.type}
                </span>
                <span className="ml-2 text-xs text-gray-500">
                  compte #{transaction.compte ? transaction.compte.id : '-'}
                </span>
                <div className="text-xs text-gray-400">{transaction.date}</div>
              </div>
              <span
                className={
                  transaction.type === 'DEPOT'
                    ? 'font-semibold text-emerald-700'
                    : 'font-semibold text-rose-700'
                }
              >
                {transaction.type === 'DEPOT' ? '+' : '-'}
                {euro.format(transaction.montant)}
              </span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
};

export default TransactionList;