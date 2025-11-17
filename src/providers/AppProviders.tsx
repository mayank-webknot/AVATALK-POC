import React from 'react';
import {NavigationContainer} from '@react-navigation/native';
import {QueryClient, QueryClientProvider} from '@tanstack/react-query';

import {LiveKitProvider} from '../context/LiveKitContext';

interface Props {
  children: React.ReactNode;
}

const queryClient = new QueryClient();

export const AppProviders: React.FC<Props> = ({children}) => (
  <QueryClientProvider client={queryClient}>
    <LiveKitProvider>
      <NavigationContainer>{children}</NavigationContainer>
    </LiveKitProvider>
  </QueryClientProvider>
);

