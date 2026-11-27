import { useEffect, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { Button, NavBar, Result, SpinLoading, Toast } from 'antd-mobile';
import { shopApi } from '../lib/api';
import { useShop } from './ShopContext';
import { CHANNEL_LABEL, money } from '../lib/format';
import ShopIcon from '../components/ShopIcon';

export default function Pay() {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { payChannels, refreshCart } = useShop();
  const initialChannel =
    new URLSearchParams(location.search).get('channel') ||
    (payChannels.zhongbing ? 'zhongbing' : 'wxpay');
  const [channel, setChannel] = useState(initialChannel);
  const [order, setOrder] = useState(location.state?.order || null);
  const [loading, setLoading] = useState(!location.state?.order);
  const [paying, setPaying] = useState(false);
  const [paid, setPaid] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const res = await shopApi(`/shop/orders/${id}`);
        setOrder(res.order);
        if (res.order.status !== 'pending_pay') setPaid(true);
      } catch (e) {
        Toast.show({ content: e.message });
      } finally {
        setLoading(false);
      }
    })();
  }, [id]);

  const pay = async () => {
    setPaying(true);
    try {
      const res = await shopApi(`/shop/orders/${id}/pay`, {
        method: 'POST',
        body: { channel }
      });
      setOrder(res.order);
      setPaid(true);
      refreshCart();
      Toast.show({ icon: 'success', content: '支付成功' });
    } catch (e) {
      Toast.show({ content: e.message });
    } finally {
      setPaying(false);
    }
  };

  if (loading) {
    return (
      <div className="shop-inner-page" style={{ paddingTop: 100, textAlign: 'center' }}>
        <SpinLoading color="#1677ff" />
      </div>
    );
  }

  if (!order) {
    return (
      <div className="shop-inner-page">
        <NavBar onBack={() => navigate('/shop/orders')}>订单支付</NavBar>
        <div style={{ padding: 60, textAlign: 'center', color: '#8a919f' }}>订单不存在</div>
      </div>
    );
  }

  if (paid || order.status !== 'pending_pay') {
    return (
      <div className="shop-inner-page">
        <NavBar onBack={() => navigate('/shop/orders')}>支付结果</NavBar>
        <Result
          status="success"
          title="支付成功"
          description={
            <div style={{ fontSize: 12, color: '#8a919f', lineHeight: 1.8 }}>
              订单号 {order.orderNo}
              <br />
              实付金额 {money(order.payAmount)} · {CHANNEL_LABEL[order.payChannel] || '支付完成'}
              <br />
              供应商将尽快为您发货
            </div>
          }
        />
        <div style={{ display: 'flex', gap: 10, padding: '0 24px' }}>
          <Button block fill="outline" color="primary" onClick={() => navigate('/shop/orders')}>
            查看订单
          </Button>
          <Button block color="primary" onClick={() => navigate('/shop/home')}>
            继续逛逛
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="shop-inner-page" style={{ paddingBottom: 90 }}>
      <div className="shop-navbar">
        <NavBar onBack={() => navigate('/shop/orders')}>订单支付</NavBar>
      </div>

      <div className="shop-page-pad">
        <div className="shop-card" style={{ textAlign: 'center', padding: '24px 16px' }}>
          <div style={{ fontSize: 12, color: '#8a919f' }}>待支付金额</div>
          <div style={{ fontSize: 34, fontWeight: 700, color: '#1f2329', margin: '6px 0' }}>
            {money(order.payAmount)}
          </div>
          <div style={{ fontSize: 11, color: '#a8afbd' }}>
            订单号 {order.orderNo} · 请在 30 分钟内完成支付
          </div>
        </div>

        <div className="shop-card">
          <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 10 }}>选择支付方式</div>
          {[
            { key: 'zhongbing', label: '中兵收银', desc: '平台统一收银 · 安全清分' },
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
                      style={{ width: 9, height: 9, borderRadius: '50%', background: 'var(--shop-primary)' }}
                    />
                  )}
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 13, fontWeight: 600 }}>{ch.label}</div>
                  <div style={{ fontSize: 11, color: '#8a919f', marginTop: 2 }}>
                    {disabled ? '该供应商已关闭中兵收银链路' : ch.desc}
                  </div>
                </div>
              </div>
            );
          })}
          <div style={{ fontSize: 11, color: '#a8afbd', marginTop: 6 }}>
            演示环境：模拟支付流程，不产生真实扣款
          </div>
        </div>

        <div className="shop-card" style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
          <ShopIcon name="service" size={20} color="var(--shop-primary)" />
          <div style={{ flex: 1, fontSize: 12, color: '#5c6470' }}>
            支付遇到问题？可联系店铺客服协助处理
          </div>
          <span
            style={{ fontSize: 12, color: 'var(--shop-primary)', cursor: 'pointer' }}
            onClick={() => Toast.show({ content: '客服电话：400-800-1234（演示）' })}
          >
            联系客服
          </span>
        </div>
      </div>

      <div className="shop-sticky-bar">
        <Button block color="primary" loading={paying} onClick={pay}>
          立即支付 {money(order.payAmount)}
        </Button>
      </div>
    </div>
  );
}
