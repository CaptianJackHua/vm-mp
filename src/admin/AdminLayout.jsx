import { createContext, useContext, useEffect, useState } from 'react';
import { Navigate, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { Avatar, Dropdown, Layout, Menu, Spin, Tag } from 'antd';
import {
  AccountBookOutlined,
  AppstoreOutlined,
  AuditOutlined,
  BarChartOutlined,
  CloudOutlined,
  CustomerServiceOutlined,
  DashboardOutlined,
  LogoutOutlined,
  SettingOutlined,
  ShopOutlined,
  ShoppingCartOutlined,
  UserOutlined
} from '@ant-design/icons';
import { api, getToken, setToken } from '../lib/api';

const { Header, Sider, Content } = Layout;

const AdminContext = createContext(null);
export const useAdmin = () => useContext(AdminContext);

const MENUS = [
  { key: '/admin/dashboard', label: '经营仪表盘', icon: <DashboardOutlined /> },
  { key: '/admin/merchants', label: '商户与权限', icon: <ShopOutlined />, superOnly: true },
  { key: '/admin/products', label: '商品中心', icon: <AppstoreOutlined /> },
  { key: '/admin/audits', label: '商品审核', icon: <AuditOutlined /> },
  { key: '/admin/orders', label: '订单管理', icon: <ShoppingCartOutlined /> },
  { key: '/admin/aftersales', label: '售后处理', icon: <CustomerServiceOutlined /> },
  { key: '/admin/reconciliation', label: '对账管理', icon: <AccountBookOutlined /> },
  { key: '/admin/reports', label: '数据报表', icon: <BarChartOutlined /> },
  { key: '/admin/config', label: '系统配置', icon: <SettingOutlined />, superOnly: true },
  { key: '/admin/templates', label: '模板与授权', icon: <CloudOutlined /> }
];

export default function AdminLayout() {
  const navigate = useNavigate();
  const location = useLocation();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [collapsed, setCollapsed] = useState(false);

  useEffect(() => {
    if (!getToken('admin')) {
      setLoading(false);
      return;
    }
    api('/auth/me')
      .then((res) => setProfile(res.profile))
      .catch(() => {
        setToken('admin', '');
        navigate('/admin/login', { replace: true });
      })
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!getToken('admin')) return <Navigate to="/admin/login" replace />;

  if (loading) {
    return (
      <div style={{ height: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <Spin size="large" />
      </div>
    );
  }

  const isSuper = profile?.role === 'super';
  const menus = MENUS.filter((m) => !m.superOnly || isSuper);
  const current = MENUS.find((m) => location.pathname.startsWith(m.key));

  const logout = () => {
    setToken('admin', '');
    navigate('/admin/login', { replace: true });
  };

  return (
    <AdminContext.Provider value={{ profile, isSuper }}>
      <Layout style={{ minHeight: '100vh' }}>
        <Sider
          theme="light"
          width={222}
          collapsible
          collapsed={collapsed}
          onCollapse={setCollapsed}
          style={{ borderRight: '1px solid #f0f0f0' }}
        >
          <div className="admin-logo">
            <div className="mark">供</div>
            {!collapsed && <span>供应商平台后台</span>}
          </div>
          <Menu
            mode="inline"
            selectedKeys={[current?.key || '/admin/dashboard']}
            items={menus.map((m) => ({ key: m.key, icon: m.icon, label: m.label }))}
            onClick={({ key }) => navigate(key)}
            style={{ borderInlineEnd: 'none', paddingTop: 6 }}
          />
        </Sider>
        <Layout>
          <Header className="admin-header" style={{ paddingInline: 20 }}>
            <div className="admin-header-title">{current?.label || '管理后台'}</div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
              {isSuper ? (
                <Tag color="blue" style={{ borderRadius: 999, padding: '2px 10px' }}>
                  平台超管
                </Tag>
              ) : (
                <Tag color="green" style={{ borderRadius: 999, padding: '2px 10px' }}>
                  供应商运营 · {profile?.merchantName}
                </Tag>
              )}
              <a href="/" target="_blank" rel="noreferrer" style={{ fontSize: 13 }}>
                打开 H5 商城
              </a>
              <Dropdown
                menu={{
                  items: [
                    { key: 'shop', label: '进入 H5 商城', icon: <ShopOutlined /> },
                    { type: 'divider' },
                    { key: 'logout', label: '退出登录', icon: <LogoutOutlined />, danger: true }
                  ],
                  onClick: ({ key }) => {
                    if (key === 'logout') logout();
                    else window.open('/', '_blank');
                  }
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}>
                  <Avatar size={30} icon={<UserOutlined />} style={{ background: '#1677ff' }} />
                  <span style={{ fontSize: 13 }}>{profile?.name}</span>
                </div>
              </Dropdown>
            </div>
          </Header>
          <Content className="admin-content">
            <Outlet />
          </Content>
        </Layout>
      </Layout>
    </AdminContext.Provider>
  );
}
