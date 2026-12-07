import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './lib/auth/AuthContext';
import { CartProvider } from './features/commerce/CartContext';
import { ToastProvider } from './components/ui/Toast';
import { PublicLayout } from './components/layout/PublicLayout';
import { HomePage } from './features/public/HomePage';
import { AboutPage } from './features/public/AboutPage';
import { WorkArchivePage } from './features/public/WorkArchivePage';
import { ProjectDetailPage } from './features/public/ProjectDetailPage';
import { ServicesArchivePage, ServiceDetailPage } from './features/public/ServicesArchivePage';
import { ContactPage } from './features/public/ContactPage';
import { LegalPage, PreviewPage, SearchPage } from './features/public/UtilityPages';
import { ErrorBoundary, NotFoundPage } from './features/public/NotFoundPage';
import { ShopPage } from './features/commerce/ShopPage';
import { ProductDetailPage } from './features/commerce/ProductDetailPage';
import { CartPage } from './features/commerce/CartPage';
import { CheckoutPage } from './features/commerce/CheckoutPage';
import { AdminLoginPage } from './features/cms/AdminLoginPage';
import { AdminLayout } from './features/cms/AdminLayout';
import { AdminDashboardPage } from './features/cms/AdminDashboardPage';
import { AdminPagesPage } from './features/cms/AdminPagesPage';
import { AdminProfilePage } from './features/cms/AdminProfilePage';
import { AdminWorkPage } from './features/cms/AdminWorkPage';
import { AdminServicesPage } from './features/cms/AdminServicesPage';
import { AdminMediaPage } from './features/cms/AdminMediaPage';
import { AdminShopCategoriesPage, AdminShopOrdersPage, AdminShopProductsPage } from './features/cms/AdminShopPages';
import { AdminEnquiriesPage } from './features/cms/AdminEnquiriesPage';
import { AdminNavigationPage } from './features/cms/AdminNavigationPage';
import { AdminAuditPage, AdminSettingsPage, AdminUsersPage } from './features/cms/AdminOpsPages';

export function AppRouter() {
  return (
    <Routes>
      {/* Public Site */}
      <Route element={<PublicLayout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/work" element={<WorkArchivePage />} />
        <Route path="/work/:slug" element={<ProjectDetailPage />} />
        <Route path="/services" element={<ServicesArchivePage />} />
        <Route path="/services/:slug" element={<ServiceDetailPage />} />
        <Route path="/contact" element={<ContactPage />} />
        <Route path="/shop" element={<ShopPage />} />
        <Route path="/shop/:slug" element={<ProductDetailPage />} />
        <Route path="/cart" element={<CartPage />} />
        <Route path="/checkout" element={<CheckoutPage />} />
        <Route path="/search" element={<SearchPage />} />
        <Route path="/legal/:slug" element={<LegalPage />} />
        <Route path="/preview/*" element={<PreviewPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>

      {/* Admin CMS */}
      <Route path="/admin/login" element={<AdminLoginPage />} />
      <Route path="/admin" element={<AdminLayout />}>
        <Route index element={<Navigate to="/admin/dashboard" replace />} />
        <Route path="dashboard" element={<AdminDashboardPage />} />
        <Route path="pages" element={<AdminPagesPage />} />
        <Route path="profile" element={<AdminProfilePage />} />
        <Route path="work" element={<AdminWorkPage />} />
        <Route path="services" element={<AdminServicesPage />} />
        <Route path="media" element={<AdminMediaPage />} />
        <Route path="shop/products" element={<AdminShopProductsPage />} />
        <Route path="shop/categories" element={<AdminShopCategoriesPage />} />
        <Route path="shop/orders" element={<AdminShopOrdersPage />} />
        <Route path="enquiries" element={<AdminEnquiriesPage />} />
        <Route path="navigation" element={<AdminNavigationPage />} />
        <Route path="users" element={<AdminUsersPage />} />
        <Route path="settings" element={<AdminSettingsPage />} />
        <Route path="audit" element={<AdminAuditPage />} />
      </Route>
    </Routes>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <ToastProvider>
        <AuthProvider>
          <CartProvider>
            <BrowserRouter>
              <AppRouter />
            </BrowserRouter>
          </CartProvider>
        </AuthProvider>
      </ToastProvider>
    </ErrorBoundary>
  );
}
