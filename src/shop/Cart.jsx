import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button, Checkbox, Dialog, Empty, SpinLoading, Stepper, Toast } from 'antd-mobile';
import { getAppId, shopApi } from '../lib/api';
import { useShop } from './ShopContext';
import { money } from '../lib/format';
import ShopIcon from '../components/ShopIcon';

export default function Cart() {
  const navigate = useNavigate();
  const {
    user,
    cartCount,
    refreshCart,
    ensureLogin,
    promotion,
    freightRule
  } = useShop();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState([]);

  const load = async () => {
    setLoading(true);
    try {
      const res = await shopApi(`/shop/cart?appId=${getAppId()}`);
      setData(res);
      setSelected((prev) => {
        const validIds = res.items.filter((i) => i.valid && i.enough).map((i) => i.id);
        const keep = prev.filter((id) => validIds.includes(id));
        return keep.length ? keep : validIds;
      });
    } catch (e) {
      Toast.show({ content: e.message });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) load();
    else setLoading(false);
  }, [user]);

  const items = data?.items || [];
  const validItems = items.filter((i) => i.valid && i.enough);
  const selectedItems = validItems.filter((i) => selected.includes(i.id));

  const totals = useMemo(() => {
    const goods = selectedItems.reduce((s, i) => s + i.price * i.qty, 0);
    const discount =
      promotion && goods >= promotion.threshold ? promotion.reduce : 0;
    const freight =
      goods === 0 ? 0 : goods >= (freightRule?.freeOver || 0) ? 0 : freightRule?.base || 0;
    return {
      goods,
      discount,
      freight,
      pay: Math.max(0, goods + freight - discount)
    };
  }, [selectedItems, promotion, freightRule]);

  const toggle = (id) => {
    setSelected((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const changeQty = async (item, qty) => {
    setData((prev) => ({
      ...prev,
      items: prev.items.map((i) => (i.id === item.id ? { ...i, qty } : i))
    }));
    try {
      await shopApi(`/shop/cart/${item.id}`, { method: 'PATCH', body: { qty } });
      refreshCart();
    } catch (e) {
      Toast.show({ content: e.message });
      load();
    }
  };

  const removeItem = async (item) => {
    const ok = await Dialog.confirm({ content: `确定移除「${item.name}」？`, confirmText: '移除' });
    if (!ok) return;
    await shopApi(`/shop/cart/${item.id}`, { method: 'DELETE' });
    Toast.show({ icon: 'success', content: '已移除' });
    refreshCart();
    load();
  };

  const login = async () => {
    const ok = await ensureLogin('登录后可查看购物车');
    if (ok) load();
  };

  const checkout = () => {
    if (!selectedItems.length) return;
    navigate('/shop/checkout', {
      state: {
        items: selectedItems.map((i) => ({
          productId: i.productId,
          spec: i.spec,
          qty: i.qty
        })),
        cartIds: selectedItems.map((i) => i.id)
      }
    });
  };

  if (!user) {
    return (
      <div className="shop-page-pad" style={{ paddingTop: 40 }}>
        <div className="shop-login-tip">
          <div className="shop-login-icon" style={{ background: '#1677ff' }}>
            <ShopIcon name="cart" size={30} />
          </div>
          <div style={{ fontSize: 15, fontWeight: 600, marginBottom: 6 }}>登录后查看购物车</div>
          <p style={{ fontSize: 12, color: '#8a919f', margin: '0 0 18px' }}>
            微信授权登录即可同步加购商品与订单
          </p>
          <Button color="primary" onClick={login}>
            微信授权登录
          </Button>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div style={{ padding: 80, textAlign: 'center' }}>
        <SpinLoading color="#1677ff" />
      </div>
    );
  }

  if (!items.length) {
    return (
      <div style={{ paddingTop: 30 }}>
        <Empty
          description={
            <span style={{ color: '#8a919f', fontSize: 13 }}>购物车还是空的，去挑选健康好物吧</span>
          }
          style={{ padding: '48px 0' }}
        />
        <div style={{ textAlign: 'center' }}>
          <Button color="primary" size="small" onClick={() => navigate('/shop/home')}>
            去逛逛
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div style={{ paddingBottom: 150 }}>
      <div className="shop-navbar" style={{ padding: '12px 14px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ fontSize: 17, fontWeight: 600 }}>购物车</div>
          <span style={{ fontSize: 12, color: '#8a919f' }}>共 {cartCount} 件</span>
        </div>
      </div>

      <div className="shop-page-pad">
        {promotion && (
          <div
            style={{
              background: '#fff7e6',
              color: '#ad6800',
              fontSize: 12,
              borderRadius: 8,
              padding: '8px 12px',
              marginBottom: 10
            }}
          >
            🎁 {promotion.label}，再买 {money(Math.max(0, promotion.threshold - totals.goods))} 可享优惠
          </div>
        )}

        <div className="shop-card">
          {items.map((item) => (
            <div key={item.id} className="shop-cart-item" style={{ opacity: item.valid ? 1 : 0.55 }}>
              <div style={{ display: 'flex', alignItems: 'center' }}>
                <Checkbox
                  checked={selected.includes(item.id)}
                  disabled={!item.valid || !item.enough}
                  onChange={() => toggle(item.id)}
                />
              </div>
              <img
                src={item.image}
                alt=""
                className="shop-cart-thumb"
                onError={(e) => {
                  e.currentTarget.style.visibility = 'hidden';
                }}
              />
              <div className="shop-cart-info">
                <div className="shop-cart-name">{item.name}</div>
                <span className="shop-cart-spec">{item.spec}</span>
                {!item.valid && (
                  <span style={{ fontSize: 11, color: '#f5222d', marginLeft: 6 }}>
                    {item.invalidReason}
                  </span>
                )}
                {item.valid && !item.enough && (
                  <span style={{ fontSize: 11, color: '#fa8c16', marginLeft: 6 }}>库存不足</span>
                )}
                <div className="shop-cart-row">
                  <span className="shop-price" style={{ fontSize: 16 }}>
                    <small>¥</small>
                    {item.price.toFixed(2)}
                  </span>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <Stepper
                      min={1}
                      max={Math.max(1, item.stock)}
                      value={item.qty}
                      disabled={!item.valid}
                      onChange={(v) => changeQty(item, v)}
                      style={{ '--height': '26px', '--input-width': '34px' }}
                    />
                    <span
                      onClick={() => removeItem(item)}
                      style={{ color: '#a8afbd', cursor: 'pointer', display: 'flex' }}
                    >
                      <ShopIcon name="trash" size={17} />
                    </span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div
          style={{
            fontSize: 11,
            color: '#8a919f',
            display: 'flex',
            justifyContent: 'space-between',
            padding: '0 4px'
          }}
        >
          <span>满 ¥{freightRule?.freeOver || 0} 包邮</span>
          <span>失效商品请手动移除</span>
        </div>
      </div>

      <div className="shop-sticky-bar above-tabbar">
        <Checkbox
          checked={selected.length > 0 && selected.length === validItems.length}
          onChange={(v) => setSelected(v ? validItems.map((i) => i.id) : [])}
        >
          <span style={{ fontSize: 12 }}>全选</span>
        </Checkbox>
        <div style={{ flex: 1, textAlign: 'right' }}>
          <div style={{ fontSize: 11, color: '#8a919f' }}>
            合计 <span style={{ color: '#f5222d', fontSize: 17, fontWeight: 600 }}>{money(totals.pay)}</span>
          </div>
          <div style={{ fontSize: 10, color: '#a8afbd' }}>
            {totals.discount > 0 ? `已优惠 ${money(totals.discount)} · ` : ''}
            运费 {totals.freight > 0 ? money(totals.freight) : '免运费'}
          </div>
        </div>
        <Button
          color="primary"
          disabled={!selectedItems.length}
          onClick={checkout}
          style={{ minWidth: 108 }}
        >
          去结算({selectedItems.length})
        </Button>
      </div>
    </div>
  );
}
