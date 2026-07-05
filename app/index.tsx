import React from 'react';
import { ThemeProvider } from '../src/context/ThemeContext';
import RootNavigator from '../src/navigation/RootNavigator';

export default function Page() {
  return (
    <ThemeProvider>
      <RootNavigator />
    </ThemeProvider>
  );
}
