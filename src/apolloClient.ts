import { ApolloClient, InMemoryCache } from "@apollo/client";

const client = new ApolloClient({
  uri: "http://localhost:5140/graphql/",
  cache: new InMemoryCache({
    typePolicies: {
      Query: {
        fields: {
          customers: { merge: false },
          products: { merge: false },
          orders: { merge: false },
          categories: { merge: false }
        }
      }
    }
  }),
});

export default client;
