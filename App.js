import React from 'react';
import { ThemeProvider } from './src/context/ThemeContext';
import { BookingProvider } from './src/context/BookingContext';
import RootNavigator from './src/navigation/RootNavigator';

export default function App() {
  return (
    <ThemeProvider>
      <BookingProvider>
        <RootNavigator />
      </BookingProvider>
    </ThemeProvider>
  );
}
