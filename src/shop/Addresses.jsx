import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button, Dialog, Empty, NavBar, SpinLoading, Toast } from 'antd-mobile';
import { shopApi } from '../lib/api';
import ShopIcon from '../components/ShopIcon';

export default function Addresses() {
  const navigate = useNavigate();
  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    try {
      const res = await shopApi('/shop/addresses');
      setList(res.list);
    } catch (e) {
      Toast.show({ content: e.message });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const setDefault = async (address) => {
    try {
      await shopApi(`/shop/addresses/${address.id}`, {
        method: 'PUT',
        body: { ...address, isDefault: true }
      });
      Toast.show({ icon: 'success', content: '已设为默认地址' });
      load();
    } catch (e) {
      Toast.show({ content: e.message });
    }
  };

  const remove = async (address) => {
    const ok = await Dialog.confirm({ content: '确定删除该收货地址？', confirmText: '删除' });
    if (!ok) return;
    try {
      await shopApi(`/shop/addresses/${address.id}`, { method: 'DELETE' });
      Toast.show({ icon: 'success', content: '已删除' });
      load();
    } catch (e) {
      Toast.show({ content: e.message });
    }
  };

  return (
    <div className="shop-inner-page" style={{ paddingBottom: 80 }}>
      <div className="shop-navbar">
        <NavBar
          onBack={() => navigate('/shop/profile')}
          right={
            <span style={{ fontSize: 13, color: 'var(--shop-primary)' }} onClick={() => navigate('/shop/address/edit')}>
              新增
            </span>
          }
        >
          收货地址
        </NavBar>
      </div>

      <div className="shop-page-pad">
        {loading ? (
          <div style={{ padding: 60, textAlign: 'center' }}>
            <SpinLoading color="#1677ff" />
          </div>
        ) : list.length === 0 ? (
          <Empty description="还没有收货地址" style={{ padding: '48px 0' }}>
            <Button size="small" color="primary" onClick={() => navigate('/shop/address/edit')}>
              新增地址
            </Button>
          </Empty>
        ) : (
          list.map((a) => (
            <div key={a.id} className="shop-card" style={{ marginBottom: 10 }}>
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: 8 }}>
                <ShopIcon name="location" size={18} color="var(--shop-primary)" style={{ marginTop: 2 }} />
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 14, fontWeight: 600 }}>
                    {a.name}
                    <span style={{ fontWeight: 400, color: '#8a919f', marginLeft: 8 }}>{a.phone}</span>
                    {a.isDefault && <span className="shop-address-default">默认</span>}
                  </div>
                  <div style={{ fontSize: 12, color: '#5c6470', marginTop: 5, lineHeight: 1.6 }}>
                    {a.region} {a.detail}
                  </div>
                </div>
              </div>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'flex-end',
                  gap: 14,
                  borderTop: '1px solid #f4f5f7',
                  marginTop: 10,
                  paddingTop: 10,
                  fontSize: 12
                }}
              >
                {!a.isDefault && (
                  <span style={{ color: 'var(--shop-primary)', cursor: 'pointer' }} onClick={() => setDefault(a)}>
                    设为默认
                  </span>
                )}
                <span style={{ color: '#5c6470', cursor: 'pointer' }} onClick={() => navigate(`/shop/address/edit/${a.id}`)}>
                  编辑
                </span>
                <span style={{ color: '#f5222d', cursor: 'pointer' }} onClick={() => remove(a)}>
                  删除
                </span>
              </div>
            </div>
          ))
        )}
      </div>

      <div className="shop-sticky-bar">
        <Button block color="primary" onClick={() => navigate('/shop/address/edit')}>
          新增收货地址
        </Button>
      </div>
    </div>
  );
}
