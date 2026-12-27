import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import App from './App';
import { I18nProvider } from './lib/i18n';
import { CartProvider } from './lib/cart';
import { WishlistProvider } from './lib/wishlist';
import './index.css';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <MotionConfig reducedMotion="user">
      <BrowserRouter basename={import.meta.env.BASE_URL}>
        <I18nProvider>
          <WishlistProvider>
            <CartProvider>
              <App />
            </CartProvider>
          </WishlistProvider>
        </I18nProvider>
      </BrowserRouter>
    </MotionConfig>
  </React.StrictMode>
);
