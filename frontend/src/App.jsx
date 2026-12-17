import { lazy, Suspense, useEffect } from 'react';
import { BrowserRouter, HashRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import CompareBar from './components/CompareBar';
import ConsultantChat from './components/ConsultantChat';
import Footer from './components/Footer';
import Header from './components/Header';
import QuickOrderModal from './components/QuickOrderModal';
import ScrollToTopButton from './components/ScrollToTopButton';
import HomePage from './pages/HomePage';

const AboutPage = lazy(() => import('./pages/AboutPage'));
const AccountPage = lazy(() => import('./pages/AccountPage'));
const CartPage = lazy(() => import('./pages/CartPage'));
const CatalogPage = lazy(() => import('./pages/CatalogPage'));
const ComparePage = lazy(() => import('./pages/ComparePage'));
const ContactsPage = lazy(() => import('./pages/ContactsPage'));
const FavoritesPage = lazy(() => import('./pages/FavoritesPage'));
const ProductPage = lazy(() => import('./pages/ProductPage'));

const Router = import.meta.env.VITE_USE_HASH_ROUTER === 'true' ? HashRouter : BrowserRouter;

function ScrollToTopOnRoute() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

export default function App() {
  return (
    <Router>
      <ScrollToTopOnRoute />
      <Header />
      <main>
        <Suspense fallback={<div className="section"><p>Загрузка страницы…</p></div>}>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/catalog" element={<CatalogPage />} />
            <Route path="/compare" element={<ComparePage />} />
            <Route path="/favorites" element={<FavoritesPage />} />
            <Route path="/account" element={<AccountPage />} />
            <Route path="/orders" element={<Navigate to="/account?tab=orders" replace />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/product" element={<ProductPage />} />
            <Route path="/product/:id" element={<ProductPage />} />
            <Route path="/cart" element={<CartPage />} />
            <Route path="/contacts" element={<ContactsPage />} />
            <Route path="*" element={<HomePage />} />
          </Routes>
        </Suspense>
        <QuickOrderModal />
      </main>
      <Footer />
      <CompareBar />
      <ConsultantChat />
      <ScrollToTopButton />
    </Router>
  );
}
