import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Button, Dialog, Input, Modal, NavBar, SpinLoading, TextArea, Toast } from 'antd-mobile';
import { shopApi } from '../lib/api';
import { useShop } from './ShopContext';
import { CHANNEL_LABEL, ORDER_STATUS, REFUND_STATUS, fmtTime, money } from '../lib/format';

const DESC = {
  pending_pay: '请尽快完成支付，超时订单将自动关闭',
  pending_ship: '供应商正在备货，预计 48 小时内发货',
  pending_receive: '商品已发出，请注意查收',
  completed: '交易已完成，感谢您的支持',
  cancelled: '订单已取消',
  refunding: '退款申请处理中，请耐心等待',
  refunded: '退款已完成，款项将原路退回'
};

export default function OrderDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { refreshCart } = useShop();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refundOpen, setRefundOpen] = useState(false);
  const [amount, setAmount] = useState('');
  const [reason, setReason] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const load = async () => {
    try {
      const res = await shopApi(`/shop/orders/${id}`);
      setOrder(res.order);
      setAmount(String(res.order.payAmount));
    } catch (e) {
      Toast.show({ content: e.message });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const act = async (promise, text) => {
    try {
      await promise;
      Toast.show({ icon: 'success', content: text });
      refreshCart();
      load();
    } catch (e) {
      Toast.show({ content: e.message });
    }
  };

  const cancel = async () => {
    const ok = await Dialog.confirm({ content: '确定取消该订单？', confirmText: '取消订单' });
    if (ok) act(shopApi(`/shop/orders/${id}/cancel`, { method: 'POST' }), '订单已取消');
  };

  const confirmReceive = async () => {
    const ok = await Dialog.confirm({ content: '确认已收到商品？', confirmText: '确认收货' });
    if (ok) act(shopApi(`/shop/orders/${id}/confirm`, { method: 'POST' }), '已确认收货');
  };

  const submitRefund = async () => {
    if (!reason.trim()) {
      Toast.show({ content: '请填写退款原因' });
      return;
    }
    setSubmitting(true);
    try {
      await shopApi(`/shop/orders/${id}/refund`, {
        method: 'POST',
        body: { reason: reason.trim(), amount: Number(amount) }
      });
      Toast.show({ icon: 'success', content: '退款申请已提交' });
      setRefundOpen(false);
      load();
    } catch (e) {
      Toast.show({ content: e.message });
    } finally {
      setSubmitting(false);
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
        <NavBar onBack={() => navigate(-1)}>订单详情</NavBar>
        <div style={{ padding: 60, textAlign: 'center', color: '#8a919f' }}>订单不存在</div>
      </div>
    );
  }

  const st = ORDER_STATUS[order.status] || { text: order.status };
  const canRefund = ['pending_ship', 'pending_receive', 'completed'].includes(order.status);

  return (
    <div className="shop-inner-page">
      <div className="shop-navbar">
        <NavBar onBack={() => navigate('/shop/orders')}>订单详情</NavBar>
      </div>

      <div style={{ background: 'linear-gradient(150deg, var(--shop-primary), #0b1f3a 190%)', color: '#fff', padding: '20px 18px 24px' }}>
        <div style={{ fontSize: 20, fontWeight: 600 }}>{st.text}</div>
        <div style={{ fontSize: 12, opacity: 0.82, marginTop: 6 }}>{DESC[order.status]}</div>
      </div>

      <div className="shop-page-pad" style={{ marginTop: -14 }}>
        {order.logistics && (
          <div className="shop-card">
            <div className="shop-section-title" style={{ margin: '0 0 10px' }}>
              <h3 style={{ fontSize: 14 }}>物流轨迹</h3>
              <span>
                {order.logistics.company} {order.logistics.no}
              </span>
            </div>
            <div className="shop-timeline">
              {[...(order.logistics.tracks || [])].reverse().map((t, idx) => (
                <div key={idx} className="shop-timeline-item">
                  <div className="shop-timeline-dot" />
                  <div>
                    <div className="shop-timeline-text">{t.desc}</div>
                    <div className="shop-timeline-time">{fmtTime(t.time)}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {order.refund && (
          <div className="shop-card">
            <div className="shop-section-title" style={{ margin: '0 0 10px' }}>
              <h3 style={{ fontSize: 14 }}>退款进度</h3>
              <span style={{ color: REFUND_STATUS[order.refund.status]?.color === 'red' ? '#f5222d' : 'var(--shop-primary)' }}>
                {REFUND_STATUS[order.refund.status]?.text}
              </span>
            </div>
            <div style={{ fontSize: 12, color: '#5c6470', marginBottom: 8 }}>
              退款金额 <b style={{ color: '#f5222d' }}>{money(order.refund.amount)}</b> · {order.refund.reason}
            </div>
            <div className="shop-timeline">
              {[...(order.refund.timeline || [])].reverse().map((t, idx) => (
                <div key={idx} className="shop-timeline-item">
                  <div className="shop-timeline-dot" />
                  <div>
                    <div className="shop-timeline-text">{t.text}</div>
                    <div className="shop-timeline-time">{fmtTime(t.time)}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="shop-card">
          <div style={{ display: 'flex', gap: 10 }}>
            <div style={{ fontSize: 18, color: 'var(--shop-primary)' }}>📍</div>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 13, fontWeight: 600 }}>
                {order.address.name}
                <span style={{ fontWeight: 400, color: '#8a919f', marginLeft: 8 }}>
                  {order.address.phone}
                </span>
              </div>
              <div style={{ fontSize: 12, color: '#5c6470', marginTop: 4 }}>
                {order.address.region} {order.address.detail}
              </div>
            </div>
          </div>
        </div>

        <div className="shop-card">
          <div className="shop-section-title" style={{ margin: '0 0 6px' }}>
            <h3 style={{ fontSize: 14 }}>{order.merchantName}</h3>
            <span>{CHANNEL_LABEL[order.payChannel]}</span>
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
          <div style={{ borderTop: '1px solid #f4f5f7', marginTop: 6, paddingTop: 8, fontSize: 12 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '3px 0', color: '#8a919f' }}>
              <span>商品金额</span>
              <span>{money(order.goodsAmount)}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '3px 0', color: '#8a919f' }}>
              <span>运费</span>
              <span>{order.freight ? money(order.freight) : '免运费'}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '3px 0', color: '#8a919f' }}>
              <span>优惠</span>
              <span style={{ color: '#f5222d' }}>-{money(order.discount)}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0 2px', fontWeight: 600 }}>
              <span>实付金额</span>
              <span style={{ color: '#f5222d', fontSize: 16 }}>{money(order.payAmount)}</span>
            </div>
          </div>
        </div>

        <div className="shop-card" style={{ fontSize: 12, color: '#8a919f', lineHeight: 2 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span>订单编号</span>
            <span style={{ color: '#3b414d' }}>{order.orderNo}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span>下单时间</span>
            <span style={{ color: '#3b414d' }}>{fmtTime(order.createdAt)}</span>
          </div>
          {order.paidAt && (
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span>支付时间</span>
              <span style={{ color: '#3b414d' }}>{fmtTime(order.paidAt)}</span>
            </div>
          )}
          {order.remark && (
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span>订单备注</span>
              <span style={{ color: '#3b414d' }}>{order.remark}</span>
            </div>
          )}
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span>支付方式</span>
            <span style={{ color: '#3b414d' }}>{CHANNEL_LABEL[order.payChannel]}</span>
          </div>
        </div>

        <div style={{ display: 'flex', gap: 10, padding: '4px 0 20px' }}>
          {order.status === 'pending_pay' && (
            <>
              <Button block fill="outline" onClick={cancel}>
                取消订单
              </Button>
              <Button
                block
                color="primary"
                onClick={() => navigate(`/shop/pay/${order.id}?channel=zhongbing`, { state: { order } })}
              >
                去支付
              </Button>
            </>
          )}
          {order.status === 'pending_receive' && (
            <Button block color="primary" onClick={confirmReceive}>
              确认收货
            </Button>
          )}
          {canRefund && (
            <Button block fill="outline" color="danger" onClick={() => setRefundOpen(true)}>
              申请退款
            </Button>
          )}
          {(order.status === 'refunding' || order.status === 'refunded') && (
            <Button block fill="outline" onClick={() => navigate('/shop/refunds')}>
              查看售后记录
            </Button>
          )}
        </div>
      </div>

      <Modal
        visible={refundOpen}
        closeOnMaskClick
        onClose={() => setRefundOpen(false)}
        title="申请退款"
        content={
          <div style={{ fontSize: 13 }}>
            <div style={{ marginBottom: 12, color: '#8a919f' }}>
              订单实付 {money(order.payAmount)}，支持部分退款
            </div>
            <div style={{ marginBottom: 6 }}>退款金额</div>
            <Input
              type="number"
              value={amount}
              onChange={setAmount}
              placeholder="请输入退款金额"
              style={{ background: '#f7f9fc', borderRadius: 8, padding: '8px 10px', marginBottom: 12 }}
            />
            <div style={{ marginBottom: 6 }}>退款原因</div>
            <TextArea
              value={reason}
              onChange={setReason}
              placeholder="请描述退款原因，如商品破损、少件漏发等"
              rows={3}
              style={{ background: '#f7f9fc', borderRadius: 8, padding: 10 }}
            />
            <Button
              block
              color="primary"
              style={{ marginTop: 16 }}
              loading={submitting}
              onClick={submitRefund}
            >
              提交退款申请
            </Button>
          </div>
        }
      />
    </div>
  );
}
