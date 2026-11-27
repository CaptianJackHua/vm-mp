import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Button, Dialog, Empty, NavBar, SpinLoading, Tabs, Toast } from 'antd-mobile';
import { shopApi } from '../lib/api';
import { useShop } from './ShopContext';
import { CHANNEL_LABEL, ORDER_STATUS, fmtTime, money } from '../lib/format';
import ShopIcon from '../components/ShopIcon';

const TABS = [
  { key: 'all', title: '全部' },
  { key: 'pending_pay', title: '待付款' },
  { key: 'pending_ship', title: '待发货' },
  { key: 'pending_receive', title: '待收货' },
  { key: 'completed', title: '已完成' }
];

export default function Orders() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, ensureLogin, refreshCart } = useShop();
  const [active, setActive] = useState(new URLSearchParams(location.search).get('status') || 'all');
  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = async (status) => {
    setLoading(true);
    try {
      const res = await shopApi(`/shop/orders?status=${status}`);
      setList(res.list);
    } catch (e) {
      Toast.show({ content: e.message });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!user) {
      setLoading(false);
      ensureLogin('微信授权登录后查看订单');
      return;
    }
    load(active);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, active]);

  const act = async (fn, successText) => {
    try {
      await fn();
      Toast.show({ icon: 'success', content: successText });
      refreshCart();
      load(active);
    } catch (e) {
      Toast.show({ content: e.message });
    }
  };

  const cancel = async (order) => {
    const ok = await Dialog.confirm({ content: '确定取消该订单吗？', confirmText: '取消订单' });
    if (!ok) return;
    act(() => shopApi(`/shop/orders/${order.id}/cancel`, { method: 'POST' }), '订单已取消');
  };

  const confirmReceive = async (order) => {
    const ok = await Dialog.confirm({ content: '确认已收到商品？', confirmText: '确认收货' });
    if (!ok) return;
    act(() => shopApi(`/shop/orders/${order.id}/confirm`, { method: 'POST' }), '已确认收货');
  };

  if (!user) {
    return (
      <div className="shop-inner-page">
        <NavBar onBack={() => navigate('/shop/profile')}>我的订单</NavBar>
        <div className="shop-login-tip">
          <div className="shop-login-icon" style={{ background: '#1677ff' }}>
            <ShopIcon name="order" size={28} />
          </div>
          <div style={{ fontSize: 15, fontWeight: 600, marginBottom: 12 }}>登录后查看订单</div>
          <Button color="primary" onClick={() => ensureLogin('登录后查看订单')}>
            微信授权登录
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="shop-inner-page">
      <div className="shop-navbar">
        <NavBar onBack={() => navigate('/shop/profile')}>我的订单</NavBar>
        <Tabs activeKey={active} onChange={setActive}>
          {TABS.map((t) => (
            <Tabs.Tab title={t.title} key={t.key} />
          ))}
        </Tabs>
      </div>

      <div className="shop-page-pad">
        {loading ? (
          <div style={{ padding: 60, textAlign: 'center' }}>
            <SpinLoading color="#1677ff" />
          </div>
        ) : list.length === 0 ? (
          <Empty description="暂无相关订单" style={{ padding: '56px 0' }} />
        ) : (
          list.map((order) => {
            const st = ORDER_STATUS[order.status] || { text: order.status };
            return (
              <div
                key={order.id}
                className="shop-order-card"
                onClick={() => navigate(`/shop/order/${order.id}`)}
              >
                <div className="shop-order-head">
                  <span style={{ fontWeight: 600 }}>
                    {order.merchantName}
                    <span style={{ color: '#a8afbd', fontWeight: 400, marginLeft: 8, fontSize: 11 }}>
                      {CHANNEL_LABEL[order.payChannel]}
                    </span>
                  </span>
                  <span className="shop-order-status" style={{ color: order.status === 'pending_pay' ? '#fa8c16' : 'var(--shop-primary)' }}>
                    {st.text}
                  </span>
                </div>
                {order.items.map((item) => (
                  <div key={`${item.productId}-${item.spec}`} className="shop-order-item">
                    <img
                      src={item.image}
                      alt=""
                      onError={(e) => {
                        e.currentTarget.style.visibility = 'hidden';
                      }}
                    />
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: 13, lineHeight: 1.4 }}>{item.name}</div>
                      <div className="shop-cart-spec">{item.spec}</div>
                    </div>
                    <div style={{ textAlign: 'right', fontSize: 12 }}>
                      <div>{money(item.price)}</div>
                      <div style={{ color: '#8a919f' }}>x{item.qty}</div>
                    </div>
                  </div>
                ))}
                <div className="shop-order-total">
                  共 {order.items.reduce((s, i) => s + i.qty, 0)} 件 · 实付{' '}
                  <b style={{ color: '#f5222d', fontSize: 15 }}>{money(order.payAmount)}</b>
                </div>
                <div style={{ fontSize: 11, color: '#a8afbd', marginTop: 6 }}>
                  {order.orderNo} · {fmtTime(order.createdAt)}
                </div>
                <div className="shop-order-actions" onClick={(e) => e.stopPropagation()}>
                  {order.status === 'pending_pay' && (
                    <>
                      <Button size="mini" fill="outline" onClick={() => cancel(order)}>
                        取消订单
                      </Button>
                      <Button
                        size="mini"
                        color="primary"
                        onClick={() => navigate(`/shop/pay/${order.id}?channel=${order.payChannel || 'zhongbing'}`, { state: { order } })}
                      >
                        去支付
                      </Button>
                    </>
                  )}
                  {order.status === 'pending_ship' && (
                    <Button size="mini" fill="outline" onClick={() => navigate(`/shop/order/${order.id}`)}>
                      申请退款
                    </Button>
                  )}
                  {order.status === 'pending_receive' && (
                    <>
                      <Button size="mini" fill="outline" onClick={() => navigate(`/shop/order/${order.id}`)}>
                        查看物流
                      </Button>
                      <Button size="mini" color="primary" onClick={() => confirmReceive(order)}>
                        确认收货
                      </Button>
                    </>
                  )}
                  {['completed', 'refunding', 'refunded'].includes(order.status) && (
                    <Button size="mini" fill="outline" onClick={() => navigate(`/shop/order/${order.id}`)}>
                      查看详情
                    </Button>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
