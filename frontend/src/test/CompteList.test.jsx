import React from 'react';
import { describe, it, expect } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { MockedProvider } from '@apollo/client/testing';
import { GET_ALL_COMPTES, GET_TOTAL_SOLDE } from '../graphql/queries';
import CompteList from '../components/CompteList';

const comptesMock = {
  request: { query: GET_ALL_COMPTES },
  result: {
    data: {
      allComptes: [
        { __typename: 'Compte', id: '1', solde: 1500, dateCreation: '2024-11-18', type: 'COURANT' },
        { __typename: 'Compte', id: '2', solde: 3000, dateCreation: '2024-11-17', type: 'EPARGNE' },
      ],
    },
  },
};

const statsMock = {
  request: { query: GET_TOTAL_SOLDE },
  result: { data: { totalSolde: { __typename: 'SoldeStats', count: 2, sum: 4500, average: 2250 } } },
};

describe('CompteList', () => {
  it('renders every account returned by GraphQL', async () => {
    render(
      <MockedProvider mocks={[comptesMock, statsMock]}>
        <CompteList />
      </MockedProvider>,
    );

    await waitFor(() => expect(screen.getByTestId('compte-list')).toBeInTheDocument());
    expect(screen.getByText('COURANT')).toBeInTheDocument();
    expect(screen.getByText('EPARGNE')).toBeInTheDocument();
    expect(screen.getByText(/2 comptes/)).toBeInTheDocument();
  });

  it('shows an empty state when there is no account', async () => {
    const empty = {
      request: { query: GET_ALL_COMPTES },
      result: { data: { allComptes: [] } },
    };
    const emptyStats = {
      request: { query: GET_TOTAL_SOLDE },
      result: { data: { totalSolde: { __typename: 'SoldeStats', count: 0, sum: 0, average: 0 } } },
    };

    render(
      <MockedProvider mocks={[empty, emptyStats]}>
        <CompteList />
      </MockedProvider>,
    );

    await waitFor(() => expect(screen.getByText('Aucun compte pour le moment.')).toBeInTheDocument());
  });
});