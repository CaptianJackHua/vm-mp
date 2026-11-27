import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import { Badge, Button, ErrorBlock, Modal, SpinLoading } from 'antd-mobile';
import { ShopProvider, useShop } from './ShopContext';
import ShopIcon from '../components/ShopIcon';

const TABS = [
  { key: '/shop/home', label: '首页', icon: 'home' },
  { key: '/shop/category', label: '分类', icon: 'category' },
  { key: '/shop/cart', label: '购物车', icon: 'cart' },
  { key: '/shop/profile', label: '我的', icon: 'user' }
];

function ShopShell() {
  const {
    merchant,
    homeConfig,
    loading,
    error,
    cartCount,
    loginOpen,
    loginLoading,
    loginTip,
    wechatLogin,
    cancelLogin
  } = useShop();
  const location = useLocation();
  const navigate = useNavigate();

  if (loading) {
    return (
      <div className="shop-page" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <SpinLoading color="#1677ff" style={{ margin: '0 auto' }} />
      </div>
    );
  }

  if (error || !merchant) {
    return (
      <div className="shop-page" style={{ paddingTop: 72 }}>
        <ErrorBlock
          title={error || '店铺不存在'}
          description="请返回店铺列表重新选择供应商"
        >
          <Button color="primary" size="small" onClick={() => navigate('/')}>
            返回店铺列表
          </Button>
        </ErrorBlock>
      </div>
    );
  }

  const showTabbar = TABS.some((t) => location.pathname.startsWith(t.key));
  const primary = homeConfig?.themeColor || merchant.theme?.primary || '#1677ff';

  return (
    <div
      className={`shop-page ${showTabbar ? '' : 'no-tabbar'}`}
      style={{ '--shop-primary': primary }}
    >
      <Outlet />

      {showTabbar && (
        <div className="shop-tabbar">
          {TABS.map((tab) => {
            const active = location.pathname.startsWith(tab.key);
            return (
              <div
                key={tab.key}
                className={`shop-tabbar-item ${active ? 'active' : ''}`}
                onClick={() => navigate(tab.key)}
              >
                {tab.key === '/shop/cart' && cartCount > 0 ? (
                  <Badge content={cartCount > 99 ? '99+' : cartCount}>
                    <ShopIcon name={tab.icon} size={22} />
                  </Badge>
                ) : (
                  <ShopIcon name={tab.icon} size={22} />
                )}
                <span>{tab.label}</span>
              </div>
            );
          })}
        </div>
      )}

      <Modal
        visible={loginOpen}
        closeOnMaskClick
        onClose={cancelLogin}
        className="shop-login-modal"
        content={
          <div className="shop-login-card">
            <div className="shop-login-icon">
              <ShopIcon name="wechat" size={32} />
            </div>
            <h3 style={{ margin: '0 0 6px', fontSize: 17 }}>微信授权登录</h3>
            <p style={{ margin: '0 0 18px', fontSize: 12, color: '#8a919f', lineHeight: 1.6 }}>
              {loginTip || '登录后可加购、下单、查看订单与售后进度'}
              <br />
              演示环境：模拟微信小程序授权流程
            </p>
            <Button block color="success" loading={loginLoading} onClick={wechatLogin}>
              微信一键授权登录
            </Button>
            <Button block fill="none" style={{ marginTop: 4, fontSize: 13 }} onClick={cancelLogin}>
              暂不登录
            </Button>
          </div>
        }
      />
    </div>
  );
}

export default function ShopLayout() {
  return (
    <ShopProvider>
      <ShopShell />
    </ShopProvider>
  );
}
