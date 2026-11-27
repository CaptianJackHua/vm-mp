import { Routes, Route, Navigate } from 'react-router-dom';
import ShopEntry from './shop/ShopEntry.jsx';
import ShopLayout from './shop/ShopLayout.jsx';
import Home from './shop/Home.jsx';
import Category from './shop/Category.jsx';
import ProductDetail from './shop/ProductDetail.jsx';
import Cart from './shop/Cart.jsx';
import Checkout from './shop/Checkout.jsx';
import Pay from './shop/Pay.jsx';
import Orders from './shop/Orders.jsx';
import OrderDetail from './shop/OrderDetail.jsx';
import Profile from './shop/Profile.jsx';
import Addresses from './shop/Addresses.jsx';
import AddressEdit from './shop/AddressEdit.jsx';
import Refunds from './shop/Refunds.jsx';
import AdminLogin from './admin/AdminLogin.jsx';
import AdminLayout from './admin/AdminLayout.jsx';
import Dashboard from './admin/Dashboard.jsx';
import Merchants from './admin/Merchants.jsx';
import Products from './admin/Products.jsx';
import Audits from './admin/Audits.jsx';
import OrdersAdmin from './admin/OrdersAdmin.jsx';
import AfterSales from './admin/AfterSales.jsx';
import Reconciliation from './admin/Reconciliation.jsx';
import Reports from './admin/Reports.jsx';
import SystemConfig from './admin/SystemConfig.jsx';
import Templates from './admin/Templates.jsx';

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<ShopEntry />} />
      <Route path="/shop" element={<ShopLayout />}>
        <Route index element={<Navigate to="home" replace />} />
        <Route path="home" element={<Home />} />
        <Route path="category" element={<Category />} />
        <Route path="product/:id" element={<ProductDetail />} />
        <Route path="cart" element={<Cart />} />
        <Route path="checkout" element={<Checkout />} />
        <Route path="pay/:id" element={<Pay />} />
        <Route path="orders" element={<Orders />} />
        <Route path="order/:id" element={<OrderDetail />} />
        <Route path="profile" element={<Profile />} />
        <Route path="addresses" element={<Addresses />} />
        <Route path="address/edit" element={<AddressEdit />} />
        <Route path="address/edit/:id" element={<AddressEdit />} />
        <Route path="refunds" element={<Refunds />} />
      </Route>
      <Route path="/admin/login" element={<AdminLogin />} />
      <Route path="/admin" element={<AdminLayout />}>
        <Route index element={<Navigate to="dashboard" replace />} />
        <Route path="dashboard" element={<Dashboard />} />
        <Route path="merchants" element={<Merchants />} />
        <Route path="products" element={<Products />} />
        <Route path="audits" element={<Audits />} />
        <Route path="orders" element={<OrdersAdmin />} />
        <Route path="aftersales" element={<AfterSales />} />
        <Route path="reconciliation" element={<Reconciliation />} />
        <Route path="reports" element={<Reports />} />
        <Route path="config" element={<SystemConfig />} />
        <Route path="templates" element={<Templates />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
