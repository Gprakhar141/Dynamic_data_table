'use client';

import './globals.css';
import { Inter } from 'next/font/google';
import { Provider } from 'react-redux';
import { store } from '../store/store';
import { CustomThemeProvider } from '../theme/CustomThemeProvider';

const inter = Inter({ subsets: ['latin'] });

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <CustomThemeProvider>
          <Provider store={store}>
            {children}
          </Provider>
        </CustomThemeProvider>
      </body>
    </html>
  );
}
