import { useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  Button,
  ErrorBlock,
  Input,
  NavBar,
  Popup,
  SpinLoading,
  Switch,
  TextArea,
  Toast
} from 'antd-mobile';
import { api, shopApi } from '../lib/api';
import { useShop } from './ShopContext';
import { money } from '../lib/format';
import ShopIcon from '../components/ShopIcon';

export default function Checkout() {
  const navigate = useNavigate();
  const location = useLocation();
  const { promotion, freightRule, payChannels, refreshCart, ensureLogin, user } = useShop();
  const items = location.state?.items || [];
  const cartIds = location.state?.cartIds || [];

  const [addresses, setAddresses] = useState([]);
  const [addressId, setAddressId] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [channel, setChannel] = useState(payChannels.zhongbing ? 'zhongbing' : 'wxpay');
  const [remark, setRemark] = useState('');
  const [addrOpen, setAddrOpen] = useState(false);
  const [snapshot, setSnapshot] = useState(location.state?.snapshot || {});
  const [form, setForm] = useState({ name: '', phone: '', region: '', detail: '', isDefault: false });

  useEffect(() => {
    (async () => {
      const next = { ...(location.state?.snapshot || {}) };
      let changed = false;
      for (const item of items) {
        if (!next[item.productId]) {
          try {
            const res = await api(`/shop/products/${item.productId}`);
            const p = res.product;
            const s = p.specs?.find((x) => x.label === item.spec);
            next[p.id] = {
              name: p.name,
              image: p.images?.[0] || '',
              price: Number(p.price) + Number(s?.delta || 0)
            };
            changed = true;
          } catch {
            /* ignore */
          }
        }
      }
      if (changed) setSnapshot(next);
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!user) {
      ensureLogin('登录后即可结算下单').then((ok) => {
        if (!ok) navigate('/shop/cart');
      });
    }
  }, [user]);

  useEffect(() => {
    (async () => {
      try {
        const res = await shopApi('/shop/addresses');
        setAddresses(res.list);
        const def = res.list.find((a) => a.isDefault) || res.list[0];
        if (def) setAddressId(def.id);
      } catch (e) {
        Toast.show({ content: e.message });
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const amounts = useMemo(() => {
    const goods = items.reduce((s, i) => s + (snapshot[i.productId]?.price || 0) * i.qty, 0);
    const discount = promotion && goods >= promotion.threshold ? promotion.reduce : 0;
    const freight = goods >= (freightRule?.freeOver || 0) ? 0 : freightRule?.base || 0;
    return { goods, discount, freight, pay: Math.max(0, goods + freight - discount) };
  }, [items, snapshot, promotion, freightRule]);

  const saveAddress = async () => {
    if (!form.name || !form.phone || !form.region || !form.detail) {
      Toast.show({ content: '请完整填写地址信息' });
      return;
    }
    try {
      const res = await shopApi('/shop/addresses', {
        method: 'POST',
        body: { ...form, isDefault: form.isDefault || addresses.length === 0 }
      });
      const list = await shopApi('/shop/addresses');
      setAddresses(list.list);
      setAddressId(res.address.id);
      setAddrOpen(false);
      setForm({ name: '', phone: '', region: '', detail: '', isDefault: false });
      Toast.show({ icon: 'success', content: '地址已保存' });
    } catch (e) {
      Toast.show({ content: e.message });
    }
  };

  const submit = async () => {
    if (!addressId) {
      Toast.show({ content: '请选择收货地址' });
      return;
    }
    if (!items.length) return;
    setSubmitting(true);
    try {
      const res = await shopApi('/shop/orders', {
        method: 'POST',
        body: { items, addressId, remark }
      });
      if (cartIds.length) {
        await shopApi('/shop/cart', { method: 'DELETE', body: { ids: cartIds } });
      }
      refreshCart();
      Toast.show({ icon: 'success', content: '订单提交成功' });
      navigate(`/shop/pay/${res.order.id}?channel=${channel}`, { state: { order: res.order } });
    } catch (e) {
      Toast.show({ content: e.message });
    } finally {
      setSubmitting(false);
    }
  };

  if (!items.length) {
    return (
      <div className="shop-inner-page">
        <NavBar onBack={() => navigate(-1)}>确认订单</NavBar>
        <ErrorBlock title="结算信息已失效" description="请返回购物车重新选择商品">
          <Button color="primary" size="small" onClick={() => navigate('/shop/cart')}>
            返回购物车
          </Button>
        </ErrorBlock>
      </div>
    );
  }

  const selectedAddress = addresses.find((a) => a.id === addressId);

  return (
    <div className="shop-inner-page" style={{ paddingBottom: 90 }}>
      <div className="shop-navbar">
        <NavBar onBack={() => navigate(-1)}>确认订单</NavBar>
      </div>

      {loading ? (
        <div style={{ padding: 60, textAlign: 'center' }}>
          <SpinLoading color="#1677ff" />
        </div>
      ) : (
        <div className="shop-page-pad">
          <div className="shop-card" style={{ padding: 12 }}>
            {selectedAddress ? (
              <div
                onClick={() => setAddrOpen(true)}
                style={{ display: 'flex', alignItems: 'center', gap: 10 }}
              >
                <ShopIcon name="location" size={20} color="var(--shop-primary)" />
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 14, fontWeight: 600 }}>
                    {selectedAddress.name}
                    <span style={{ fontWeight: 400, color: '#8a919f', marginLeft: 8 }}>
                      {selectedAddress.phone}
                    </span>
                  </div>
                  <div style={{ fontSize: 12, color: '#5c6470', marginTop: 4 }}>
                    {selectedAddress.region} {selectedAddress.detail}
                  </div>
                </div>
                <ShopIcon name="right" size={16} color="#a8afbd" />
              </div>
            ) : (
              <div style={{ textAlign: 'center', padding: '8px 0' }}>
                <Button size="small" color="primary" fill="outline" onClick={() => setAddrOpen(true)}>
                  新增收货地址
                </Button>
              </div>
            )}
            <div
              style={{
                borderTop: '1px dashed #f0f2f5',
                marginTop: 12,
                paddingTop: 8,
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                fontSize: 12,
                color: '#8a919f'
              }}
            >
              <span>支持 48 小时内发货</span>
              <span
                style={{ color: 'var(--shop-primary)', cursor: 'pointer' }}
                onClick={() => setAddrOpen(true)}
              >
                切换地址
              </span>
            </div>
          </div>

          <div className="shop-card">
            <div className="shop-section-title" style={{ margin: '0 0 6px' }}>
              <h3 style={{ fontSize: 14 }}>商品清单</h3>
              <span>{items.length} 种商品</span>
            </div>
            {items.map((item) => {
              const p = snapshot[item.productId];
              return (
                <div key={`${item.productId}-${item.spec}`} className="shop-order-item">
                  <img
                    src={p?.image}
                    alt=""
                    onError={(e) => {
                      e.currentTarget.style.visibility = 'hidden';
                    }}
                  />
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 13, lineHeight: 1.4 }}>{p?.name}</div>
                    <div className="shop-cart-spec">{item.spec}</div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div className="shop-price" style={{ fontSize: 14 }}>
                      {money(p?.price || 0)}
                    </div>
                    <div style={{ fontSize: 11, color: '#8a919f' }}>x{item.qty}</div>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="shop-card">
            <div className="shop-section-title" style={{ margin: '0 0 10px' }}>
              <h3 style={{ fontSize: 14 }}>支付方式</h3>
            </div>
            {[
              { key: 'zhongbing', label: '中兵收银', desc: '平台统一收银，资金清分至供应商' },
              { key: 'wxpay', label: '微信支付', desc: '供应商自有微信支付通道' }
            ].map((ch) => {
              const disabled = ch.key === 'zhongbing' && !payChannels.zhongbing;
              return (
                <div
                  key={ch.key}
                  onClick={() => !disabled && setChannel(ch.key)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 10,
                    padding: '10px 12px',
                    borderRadius: 10,
                    border: `1px solid ${channel === ch.key ? 'var(--shop-primary)' : '#eef0f4'}`,
                    background:
                      channel === ch.key ? 'color-mix(in srgb, var(--shop-primary) 5%, #fff)' : '#fff',
                    marginBottom: 8,
                    opacity: disabled ? 0.5 : 1,
                    cursor: disabled ? 'not-allowed' : 'pointer'
                  }}
                >
                  <div
                    style={{
                      width: 18,
                      height: 18,
                      borderRadius: '50%',
                      border: `2px solid ${channel === ch.key ? 'var(--shop-primary)' : '#d9dde5'}`,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center'
                    }}
                  >
                    {channel === ch.key && (
                      <span
                        style={{
                          width: 9,
                          height: 9,
                          borderRadius: '50%',
                          background: 'var(--shop-primary)'
                        }}
                      />
                    )}
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 13, fontWeight: 600 }}>
                      {ch.label}
                      {ch.key === 'zhongbing' && !disabled && (
                        <span className="shop-tag" style={{ marginLeft: 6 }}>
                          推荐
                        </span>
                      )}
                    </div>
                    <div style={{ fontSize: 11, color: '#8a919f', marginTop: 2 }}>
                      {disabled ? '该供应商已关闭中兵收银链路' : ch.desc}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="shop-card">
            <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 8 }}>订单备注</div>
            <TextArea
              placeholder="选填，可填写配送要求（如放前台）"
              value={remark}
              onChange={setRemark}
              rows={2}
              style={{ background: '#f7f9fc', borderRadius: 8, padding: 10, fontSize: 13 }}
            />
          </div>

          <div className="shop-card" style={{ fontSize: 13 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '4px 0' }}>
              <span style={{ color: '#8a919f' }}>商品金额</span>
              <span>{money(amounts.goods)}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '4px 0' }}>
              <span style={{ color: '#8a919f' }}>运费</span>
              <span>{amounts.freight ? money(amounts.freight) : '免运费'}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '4px 0' }}>
              <span style={{ color: '#8a919f' }}>优惠{amounts.discount ? `（${promotion.label}）` : ''}</span>
              <span style={{ color: '#f5222d' }}>-{money(amounts.discount)}</span>
            </div>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                padding: '10px 0 2px',
                borderTop: '1px solid #f4f5f7',
                marginTop: 6
              }}
            >
              <span>应付金额</span>
              <span className="shop-price" style={{ fontSize: 18 }}>
                {money(amounts.pay)}
              </span>
            </div>
          </div>
        </div>
      )}

      <div className="shop-sticky-bar">
        <div style={{ flex: 1, fontSize: 11, color: '#8a919f' }}>
          应付 <span style={{ color: '#f5222d', fontSize: 19, fontWeight: 600 }}>{money(amounts.pay)}</span>
        </div>
        <Button
          color="primary"
          loading={submitting}
          disabled={!addressId || !items.length}
          onClick={submit}
          style={{ minWidth: 120 }}
        >
          提交订单
        </Button>
      </div>

      <Popup
        visible={addrOpen}
        onMaskClick={() => setAddrOpen(false)}
        onClose={() => setAddrOpen(false)}
        bodyStyle={{ borderTopLeftRadius: 16, borderTopRightRadius: 16, padding: 18, maxHeight: '82vh', overflowY: 'auto' }}
      >
        <div style={{ fontSize: 16, fontWeight: 600, marginBottom: 12 }}>选择收货地址</div>
        {addresses.map((a) => (
          <div
            key={a.id}
            className={`shop-address-card ${a.id === addressId ? 'active' : ''}`}
            onClick={() => {
              setAddressId(a.id);
              setAddrOpen(false);
            }}
          >
            <div style={{ fontSize: 13, fontWeight: 600 }}>
              {a.name} <span style={{ color: '#8a919f', fontWeight: 400 }}>{a.phone}</span>
              {a.isDefault && <span className="shop-address-default">默认</span>}
            </div>
            <div style={{ fontSize: 12, color: '#5c6470', marginTop: 4 }}>
              {a.region} {a.detail}
            </div>
          </div>
        ))}

        <div style={{ borderTop: '1px solid #f0f2f5', margin: '12px 0', paddingTop: 12 }}>
          <div style={{ fontSize: 14, fontWeight: 600, marginBottom: 10 }}>新增地址</div>
          <div style={{ display: 'flex', gap: 8, marginBottom: 8 }}>
            <Input placeholder="收货人" value={form.name} onChange={(v) => setForm({ ...form, name: v })} style={{ background: '#f7f9fc', borderRadius: 8, padding: '8px 10px' }} />
            <Input placeholder="手机号" value={form.phone} onChange={(v) => setForm({ ...form, phone: v })} style={{ background: '#f7f9fc', borderRadius: 8, padding: '8px 10px' }} />
          </div>
          <Input
            placeholder="省 / 市 / 区"
            value={form.region}
            onChange={(v) => setForm({ ...form, region: v })}
            style={{ background: '#f7f9fc', borderRadius: 8, padding: '8px 10px', marginBottom: 8 }}
          />
          <Input
            placeholder="详细地址"
            value={form.detail}
            onChange={(v) => setForm({ ...form, detail: v })}
            style={{ background: '#f7f9fc', borderRadius: 8, padding: '8px 10px', marginBottom: 8 }}
          />
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12, fontSize: 13 }}>
            <span>设为默认地址</span>
            <Switch checked={form.isDefault} onChange={(v) => setForm({ ...form, isDefault: v })} />
          </div>
          <Button block color="primary" onClick={saveAddress}>
            保存并使用
          </Button>
        </div>
      </Popup>
    </div>
  );
}
