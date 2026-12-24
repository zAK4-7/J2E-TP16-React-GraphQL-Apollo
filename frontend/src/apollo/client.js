import { ApolloClient, InMemoryCache, createHttpLink } from '@apollo/client';

// Vite proxies /graphql to the Spring Boot backend on port 8082
const httpLink = createHttpLink({
  uri: '/graphql',
  credentials: 'include',
});

export const client = new ApolloClient({
  link: httpLink,
  cache: new InMemoryCache(),
  defaultOptions: {
    watchQuery: {
      fetchPolicy: 'network-only',
    },
    query: {
      fetchPolicy: 'network-only',
    },
  },
});

/**
 * Client used by the tests: same configuration but pointed at an explicit URI,
 * so a MockLink can be injected instead of doing real network calls.
 */
export function createClient({ link }) {
  return new ApolloClient({
    link,
    cache: new InMemoryCache(),
    defaultOptions: {
      watchQuery: { fetchPolicy: 'network-only' },
      query: { fetchPolicy: 'network-only' },
    },
  });
}