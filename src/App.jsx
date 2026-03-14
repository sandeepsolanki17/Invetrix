import { useState, useEffect } from 'react';
import { createBrowserRouter, RouterProvider, Navigate } from 'react-router-dom';
import AppLayout from './components/layout/AppLayout';
import Toast from './components/ui/Toast';
import LoadingScreen from './components/ui/LoadingScreen';
import Login from './pages/auth/Login';
import SignUp from './pages/auth/SignUp';
import ForgotPassword from './pages/auth/ForgotPassword';
import Dashboard from './pages/dashboard/Dashboard';
import Products from './pages/products/Products';
import Categories from './pages/products/Categories';
import ReorderRules from './pages/products/ReorderRules';
import Receipts from './pages/operations/Receipts';
import ReceiptDetail from './pages/operations/ReceiptDetail';
import Deliveries from './pages/operations/Deliveries';
import DeliveryDetail from './pages/operations/DeliveryDetail';
import Transfers from './pages/operations/Transfers';
import TransferDetail from './pages/operations/TransferDetail';
import Adjustments from './pages/operations/Adjustments';
import MoveHistory from './pages/operations/MoveHistory';
import Warehouses from './pages/warehouses/Warehouses';
import Settings from './pages/settings/Settings';
import Profile from './pages/profile/Profile';
import useAuthStore from './store/useAuthStore';

const router = createBrowserRouter([
  { path: '/login', element: <Login /> },
  { path: '/signup', element: <SignUp /> },
  { path: '/forgot-password', element: <ForgotPassword /> },
  {
    path: '/',
    element: <ProtectedRoute />,
    children: [
      { index: true, element: <Navigate to="/dashboard" replace /> },
      { path: 'dashboard', element: <Dashboard /> },
      { path: 'products', element: <Products /> },
      { path: 'categories', element: <Categories /> },
      { path: 'reorder-rules', element: <ReorderRules /> },
      { path: 'receipts', element: <Receipts /> },
      { path: 'receipts/:id', element: <ReceiptDetail /> },
      { path: 'deliveries', element: <Deliveries /> },
      { path: 'deliveries/:id', element: <DeliveryDetail /> },
      { path: 'transfers', element: <Transfers /> },
      { path: 'transfers/:id', element: <TransferDetail /> },
      { path: 'adjustments', element: <Adjustments /> },
      { path: 'move-history', element: <MoveHistory /> },
      { path: 'warehouses', element: <Warehouses /> },
      { path: 'settings', element: <Settings /> },
      { path: 'profile', element: <Profile /> },
    ],
  },
  { path: '*', element: <Navigate to="/login" replace /> },
]);

function ProtectedRoute() {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  return <AppLayout />;
}

export default function App() {
  const [showLoading, setShowLoading] = useState(() => {
    return !sessionStorage.getItem('invetrix-loaded');
  });

  const handleLoadingFinished = () => {
    sessionStorage.setItem('invetrix-loaded', 'true');
    setShowLoading(false);
  };

  return (
    <>
      {showLoading && <LoadingScreen onFinished={handleLoadingFinished} />}
      {!showLoading && <RouterProvider router={router} />}
      <Toast />
    </>
  );
}
