import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Toast } from 'antd-mobile';
import { api, getAppId, getToken, setAppId, setToken, shopApi } from '../lib/api';

const ShopContext = createContext(null);

export const useShop = () => useContext(ShopContext);

export function ShopProvider({ children }) {
  const navigate = useNavigate();
  const [merchant, setMerchant] = useState(null);
  const [homeConfig, setHomeConfig] = useState(null);
  const [categories, setCategories] = useState([]);
  const [recommendProducts, setRecommendProducts] = useState([]);
  const [promotion, setPromotion] = useState(null);
  const [payChannels, setPayChannels] = useState({ zhongbing: true, wxpay: true });
  const [freightRule, setFreightRule] = useState({ base: 0, freeOver: 0 });
  const [user, setUser] = useState(null);
  const [cartCount, setCartCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [loginOpen, setLoginOpen] = useState(false);
  const [loginLoading, setLoginLoading] = useState(false);
  const [loginTip, setLoginTip] = useState('');
  const pendingResolvers = useRef([]);

  const refreshCart = useCallback(async (appId) => {
    const targetAppId = appId || getAppId();
    if (!getToken('shop') || !targetAppId) {
      setCartCount(0);
      return;
    }
    try {
      const res = await shopApi(`/shop/cart?appId=${targetAppId}`);
      setCartCount(res.count || 0);
    } catch {
      setCartCount(0);
    }
  }, []);

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const urlAppId = new URLSearchParams(window.location.search).get('appId');
        if (urlAppId) setAppId(urlAppId);
        const appId = urlAppId || getAppId();
        if (!appId) {
          navigate('/', { replace: true });
          return;
        }
        const { list } = await api('/shop/merchants');
        const target = list.find((m) => m.appId === appId);
        if (!target) {
          if (!alive) return;
          setError('未找到对应供应商，请重新选择店铺');
          setLoading(false);
          return;
        }
        const home = await api(`/shop/home?appId=${appId}`);
        if (!alive) return;
        setMerchant(home.merchant);
        setHomeConfig(home.homeConfig);
        setCategories(home.categories);
        setRecommendProducts(home.recommendProducts || []);
        setPromotion(home.promotion || null);
        setPayChannels(home.payChannels || { zhongbing: true, wxpay: true });
        setFreightRule(home.freightRule || { base: 0, freeOver: 0 });
        if (getToken('shop')) {
          try {
            const me = await shopApi('/auth/shop/me');
            if (!alive) return;
            if (me.user.merchantId !== home.merchant.id) {
              setToken('shop', '');
            } else {
              setUser(me.user);
            }
          } catch {
            setToken('shop', '');
          }
        }
        setLoading(false);
        refreshCart(appId);
      } catch (e) {
        if (!alive) return;
        setError(e.message || '加载失败');
        setLoading(false);
      }
    })();
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const finishLogin = (result) => {
    setLoginOpen(false);
    setLoginTip('');
    pendingResolvers.current.forEach((r) => r(result));
    pendingResolvers.current = [];
  };

  const ensureLogin = (tip) => {
    if (getToken('shop')) return Promise.resolve(true);
    setLoginTip(tip || '');
    setLoginOpen(true);
    return new Promise((resolve) => {
      pendingResolvers.current.push(resolve);
    });
  };

  const wechatLogin = async () => {
    if (!merchant) return;
    setLoginLoading(true);
    try {
      const res = await api('/auth/shop/login', {
        method: 'POST',
        body: { appId: merchant.appId },
        kind: 'shop'
      });
      setToken('shop', res.token);
      setUser(res.user);
      Toast.show({ icon: 'success', content: '微信授权登录成功' });
      finishLogin(true);
      refreshCart(merchant.appId);
    } catch (e) {
      Toast.show({ content: e.message });
    } finally {
      setLoginLoading(false);
    }
  };

  const bindPhone = async (phone) => {
    const res = await shopApi('/auth/shop/phone', { method: 'PUT', body: { phone } });
    setUser(res.user);
    return res.user;
  };

  const logout = () => {
    setToken('shop', '');
    setUser(null);
    setCartCount(0);
    Toast.show({ content: '已退出登录' });
  };

  const switchStore = () => {
    setToken('shop', '');
    setAppId('');
    navigate('/');
  };

  return (
    <ShopContext.Provider
      value={{
        merchant,
        homeConfig,
        categories,
        recommendProducts,
        promotion,
        payChannels,
        freightRule,
        user,
        cartCount,
        loading,
        error,
        loginOpen,
        loginLoading,
        loginTip,
        ensureLogin,
        wechatLogin,
        cancelLogin: () => finishLogin(false),
        bindPhone,
        logout,
        switchStore,
        refreshCart
      }}
    >
      {children}
    </ShopContext.Provider>
  );
}
