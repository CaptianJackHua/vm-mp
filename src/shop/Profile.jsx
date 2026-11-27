import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Button,
  Dialog,
  Input,
  List,
  Modal,
  Switch,
  Toast
} from 'antd-mobile';
import { shopApi } from '../lib/api';
import { useShop } from './ShopContext';
import ShopIcon from '../components/ShopIcon';

const SUBSCRIBE_ITEMS = [
  { key: 'order_paid', label: '支付成功通知', desc: '下单支付后推送订单确认消息' },
  { key: 'order_shipped', label: '发货提醒', desc: '供应商发货后推送物流单号' },
  { key: 'refund_progress', label: '退款进度通知', desc: '退款审核与到账进度实时提醒' },
  { key: 'arrival', label: '到货提醒', desc: '商品送达驿站或签收时提醒' }
];

export default function Profile() {
  const navigate = useNavigate();
  const {
    merchant,
    user,
    ensureLogin,
    bindPhone,
    logout,
    switchStore,
    cartCount,
    homeConfig
  } = useShop();
  const [summary, setSummary] = useState(null);
  const [phoneOpen, setPhoneOpen] = useState(false);
  const [phone, setPhone] = useState('');
  const [subOpen, setSubOpen] = useState(false);
  const [subs, setSubs] = useState({ order_paid: true, order_shipped: true, refund_progress: true, arrival: false });

  const loadSummary = async () => {
    try {
      const res = await shopApi('/shop/profile/summary');
      setSummary(res);
    } catch {
      setSummary(null);
    }
  };

  useEffect(() => {
    if (user) loadSummary();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  const login = async () => {
    const ok = await ensureLogin('微信授权登录后可查看个人中心');
    if (ok) loadSummary();
  };

  const savePhone = async () => {
    try {
      await bindPhone(phone);
      setPhoneOpen(false);
      Toast.show({ icon: 'success', content: '手机号绑定成功' });
    } catch (e) {
      Toast.show({ content: e.message });
    }
  };

  const orderEntries = [
    { key: 'pending_pay', label: '待付款', icon: 'wallet', count: summary?.pendingPay },
    { key: 'pending_ship', label: '待发货', icon: 'package', count: summary?.pendingShip },
    { key: 'pending_receive', label: '待收货', icon: 'truck', count: summary?.pendingReceive },
    { key: 'refund', label: '退款/售后', icon: 'refund', count: summary?.refunding }
  ];

  return (
    <div style={{ minHeight: '100vh' }}>
      <div className="shop-profile-hero">
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <div className="shop-avatar">
            {user?.avatar ? (
              <img src={user.avatar} alt="" />
            ) : (
              <span style={{ fontSize: 22 }}>{user ? user.nickname?.slice(0, 1) : '微'}</span>
            )}
          </div>
          <div style={{ flex: 1 }}>
            {user ? (
              <>
                <div style={{ fontSize: 18, fontWeight: 600 }}>{user.nickname}</div>
                <div style={{ fontSize: 12, opacity: 0.8, marginTop: 3 }}>
                  {user.phone ? `已绑定 ${user.phone.replace(/(\d{3})\d{4}(\d{4})/, '$1****$2')}` : '未绑定手机号'}
                  <span
                    style={{
                      marginLeft: 8,
                      padding: '1px 7px',
                      borderRadius: 999,
                      background: 'rgba(255,255,255,.2)',
                      fontSize: 10,
                      cursor: 'pointer'
                    }}
                    onClick={() => {
                      setPhone(user.phone || '');
                      setPhoneOpen(true);
                    }}
                  >
                    {user.phone ? '更换' : '去绑定'}
                  </span>
                </div>
              </>
            ) : (
              <>
                <div style={{ fontSize: 17, fontWeight: 600 }}>微信用户</div>
                <div style={{ fontSize: 12, opacity: 0.8, marginTop: 3 }}>登录后同步订单与售后信息</div>
              </>
            )}
          </div>
          {!user && (
            <Button size="small" color="success" onClick={login}>
              微信授权登录
            </Button>
          )}
        </div>

        {user && (
          <div className="shop-profile-stats">
            <div>
              <b>{summary?.pendingPay || 0}</b>待付款
            </div>
            <div>
              <b>{summary?.pendingShip || 0}</b>待发货
            </div>
            <div>
              <b>{summary?.pendingReceive || 0}</b>待收货
            </div>
            <div>
              <b>{summary?.couponCount || 0}</b>优惠券
            </div>
          </div>
        )}
      </div>

      <div className="shop-page-pad" style={{ marginTop: -18 }}>
        <div className="shop-card" style={{ padding: '6px 0 10px' }}>
          <div className="shop-section-title" style={{ margin: '10px 14px 6px' }}>
            <h3 style={{ fontSize: 14 }}>我的订单</h3>
            <span style={{ cursor: 'pointer' }} onClick={() => navigate('/shop/orders')}>
              全部订单 <ShopIcon name="right" size={11} style={{ verticalAlign: -1 }} />
            </span>
          </div>
          <div className="shop-menu-grid">
            {orderEntries.map((e) => (
              <div
                key={e.key}
                className="item"
                onClick={() =>
                  navigate(e.key === 'refund' ? '/shop/refunds' : `/shop/orders?status=${e.key}`)
                }
              >
                <div className="ico" style={{ position: 'relative', display: 'inline-flex' }}>
                  <ShopIcon name={e.icon} size={24} />
                  {e.count > 0 && (
                    <span
                      style={{
                        position: 'absolute',
                        top: -5,
                        right: -8,
                        minWidth: 15,
                        height: 15,
                        padding: '0 3px',
                        borderRadius: 8,
                        background: '#f5222d',
                        color: '#fff',
                        fontSize: 9,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center'
                      }}
                    >
                      {e.count}
                    </span>
                  )}
                </div>
                {e.label}
              </div>
            ))}
          </div>
        </div>

        <div className="shop-card" style={{ padding: '4px 0' }}>
          <List style={{ '--border-top': 'none', '--border-bottom': 'none' }}>
            <List.Item
              prefix={<ShopIcon name="cart" size={19} />}
              extra={`${cartCount} 件`}
              onClick={() => navigate('/shop/cart')}
            >
              购物车
            </List.Item>
            <List.Item prefix={<ShopIcon name="location" size={19} />} onClick={() => navigate('/shop/addresses')}>
              收货地址
            </List.Item>
            <List.Item prefix={<ShopIcon name="refund" size={19} />} onClick={() => navigate('/shop/refunds')}>
              售后记录
            </List.Item>
            <List.Item
              prefix={<ShopIcon name="service" size={19} />}
              onClick={() =>
                Dialog.alert({
                  title: '在线客服',
                  content: (
                    <div style={{ fontSize: 13, lineHeight: 1.8 }}>
                      客服电话：400-800-1234
                      <br />
                      服务时间：09:00 - 21:00
                      <br />
                      <span style={{ color: '#8a919f', fontSize: 12 }}>
                        （演示环境，点击即可模拟接入）
                      </span>
                    </div>
                  ),
                  confirmText: '知道了'
                })
              }
            >
              联系客服
            </List.Item>
            <List.Item
              prefix={<ShopIcon name="bell" size={19} />}
              extra={Object.values(subs).filter(Boolean).length + ' 项已订阅'}
              onClick={() => setSubOpen(true)}
            >
              订阅消息授权
            </List.Item>
            <List.Item prefix={<ShopIcon name="store" size={19} />} extra={merchant.appId} onClick={switchStore}>
              切换店铺
            </List.Item>
            <List.Item prefix={<ShopIcon name="wallet" size={19} />} onClick={() => navigate('/admin')}>
              平台管理后台
            </List.Item>
            {user && (
              <List.Item
                prefix={<ShopIcon name="logout" size={19} />}
                onClick={async () => {
                  const ok = await Dialog.confirm({ content: '确定退出当前微信授权？' });
                  if (ok) logout();
                }}
              >
                <span style={{ color: '#f5222d' }}>退出登录</span>
              </List.Item>
            )}
          </List>
        </div>

        <div style={{ textAlign: 'center', fontSize: 11, color: '#a8afbd', padding: '6px 0 16px' }}>
          {homeConfig?.intro?.title} · H5 演示版
        </div>
      </div>

      <Modal
        visible={phoneOpen}
        closeOnMaskClick
        onClose={() => setPhoneOpen(false)}
        title="绑定手机号"
        content={
          <div>
            <div style={{ fontSize: 12, color: '#8a919f', marginBottom: 12 }}>
              绑定后可用于接收订单与售后通知
            </div>
            <Input
              placeholder="请输入 11 位手机号"
              type="tel"
              value={phone}
              onChange={setPhone}
              style={{ background: '#f7f9fc', borderRadius: 8, padding: '9px 10px' }}
            />
            <Button block color="primary" style={{ marginTop: 16 }} onClick={savePhone}>
              确认绑定
            </Button>
          </div>
        }
      />

      <Modal
        visible={subOpen}
        closeOnMaskClick
        onClose={() => setSubOpen(false)}
        title="订阅消息授权"
        content={
          <div>
            <div style={{ fontSize: 12, color: '#8a919f', marginBottom: 10 }}>
              开启后，下单、发货、退款等节点将通过微信服务通知提醒您
            </div>
            {SUBSCRIBE_ITEMS.map((s) => (
              <div
                key={s.key}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '10px 0',
                  borderBottom: '1px solid #f4f5f7'
                }}
              >
                <div>
                  <div style={{ fontSize: 13 }}>{s.label}</div>
                  <div style={{ fontSize: 11, color: '#a8afbd', marginTop: 2 }}>{s.desc}</div>
                </div>
                <Switch
                  checked={!!subs[s.key]}
                  onChange={(v) => setSubs((prev) => ({ ...prev, [s.key]: v }))}
                />
              </div>
            ))}
            <Button
              block
              color="success"
              style={{ marginTop: 16 }}
              onClick={() => {
                setSubOpen(false);
                Toast.show({ icon: 'success', content: '订阅消息授权成功（演示）' });
              }}
            >
              微信授权订阅
            </Button>
          </div>
        }
      />
    </div>
  );
}
