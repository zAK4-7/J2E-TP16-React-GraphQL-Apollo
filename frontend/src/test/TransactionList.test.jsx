import React from 'react';
import { describe, it, expect } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { MockedProvider } from '@apollo/client/testing';
import { GET_ALL_TRANSACTIONS, GET_TRANSACTION_STATS } from '../graphql/queries';
import TransactionList from '../components/TransactionList';

const transactionsMock = {
  request: { query: GET_ALL_TRANSACTIONS },
  result: {
    data: {
      allTransactions: [
        {
          __typename: 'Transaction',
          id: '10',
          type: 'DEPOT',
          montant: 500,
          date: '2024-11-18',
          compte: { __typename: 'Compte', id: '1', solde: 1500, type: 'COURANT' },
        },
        {
          __typename: 'Transaction',
          id: '11',
          type: 'RETRAIT',
          montant: 200,
          date: '2024-11-19',
          compte: { __typename: 'Compte', id: '1', solde: 1500, type: 'COURANT' },
        },
      ],
    },
  },
};

const statsMock = {
  request: { query: GET_TRANSACTION_STATS },
  result: {
    data: {
      transactionStats: { __typename: 'TransactionStats', count: 2, sumDepots: 500, sumRetraits: 200 },
    },
  },
};

describe('TransactionList', () => {
  it('renders deposits and withdrawals with their sign', async () => {
    render(
      <MockedProvider mocks={[transactionsMock, statsMock]}>
        <TransactionList />
      </MockedProvider>,
    );

    await waitFor(() => expect(screen.getByTestId('transaction-list')).toBeInTheDocument());
    expect(screen.getByText('DEPOT')).toBeInTheDocument();
    expect(screen.getByText('RETRAIT')).toBeInTheDocument();
    expect(screen.getByText(/\+500,00/)).toBeInTheDocument();
    expect(screen.getByText(/-200,00/)).toBeInTheDocument();
  });

  it('filters the history on the selected account', async () => {
    const otherMock = {
      request: { query: GET_ALL_TRANSACTIONS },
      result: {
        data: {
          allTransactions: [
            ...transactionsMock.result.data.allTransactions,
            {
              __typename: 'Transaction',
              id: '12',
              type: 'DEPOT',
              montant: 999,
              date: '2024-11-20',
              compte: { __typename: 'Compte', id: '2', solde: 3000, type: 'EPARGNE' },
            },
          ],
        },
      },
    };

    render(
      <MockedProvider mocks={[otherMock, statsMock]}>
        <TransactionList compteId="2" />
      </MockedProvider>,
    );

    await waitFor(() => expect(screen.getByRole('heading', { name: /compte #2/ })).toBeInTheDocument());
    // only the transaction of account 2 must remain
    expect(screen.getAllByRole('listitem')).toHaveLength(1);
  });
});