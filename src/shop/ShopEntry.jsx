import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button, SpinLoading } from 'antd-mobile';
import { api, setAppId, setToken } from '../lib/api';
import ShopIcon from '../components/ShopIcon';

export default function ShopEntry() {
  const navigate = useNavigate();
  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api('/shop/merchants')
      .then((res) => setList(res.list))
      .finally(() => setLoading(false));
  }, []);

  const enterStore = (merchant) => {
    setToken('shop', '');
    setAppId(merchant.appId);
    navigate('/shop/home');
  };

  return (
    <div className="shop-store-entry">
      <div className="shop-entry-hero">
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 18 }}>
          <div
            style={{
              width: 38,
              height: 38,
              borderRadius: 11,
              background: 'rgba(255,255,255,.18)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}
          >
            <ShopIcon name="store" size={22} />
          </div>
          <span style={{ fontSize: 13, opacity: 0.85 }}>中兵供应商平台</span>
        </div>
        <h1>供应商小程序</h1>
        <p>
          按 AppID 识别所属供应商，加载对应店铺配置与主题。
          <br />
          一套代码多供应商复用，首页装修由后台配置驱动。
        </p>
      </div>

      <div className="shop-store-list">
        <div className="shop-section-title">
          <h3 style={{ fontSize: 15 }}>选择演示店铺</h3>
          <span>{list.length} 个供应商</span>
        </div>

        {loading ? (
          <div style={{ padding: 40, textAlign: 'center' }}>
            <SpinLoading color="#1677ff" />
          </div>
        ) : (
          list.map((m) => (
            <div key={m.id} className="shop-store-card">
              <div className="shop-store-cover">
                {m.banner ? (
                  <img
                    src={m.banner}
                    alt={m.shortName}
                    onError={(e) => {
                      e.currentTarget.style.display = 'none';
                    }}
                  />
                ) : null}
                <div
                  style={{
                    position: 'absolute',
                    left: 14,
                    bottom: 12,
                    color: '#fff',
                    textShadow: '0 2px 8px rgba(0,0,0,.4)'
                  }}
                >
                  <div style={{ fontSize: 17, fontWeight: 600 }}>{m.shortName}</div>
                  <div style={{ fontSize: 11, opacity: 0.9 }}>{m.slogan}</div>
                </div>
              </div>
              <div className="shop-store-body">
                <h4>{m.name}</h4>
                <div className="shop-store-meta">AppID：{m.appId}</div>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginTop: 12
                  }}
                >
                  <span style={{ fontSize: 12, color: '#8a919f' }}>{m.intro?.desc?.slice(0, 22)}…</span>
                  <Button color="primary" size="small" onClick={() => enterStore(m)}>
                    进入店铺
                  </Button>
                </div>
              </div>
            </div>
          ))
        )}

        <div style={{ textAlign: 'center', padding: '18px 0 30px' }}>
          <Button fill="outline" size="small" onClick={() => navigate('/admin')}>
            进入平台管理后台
          </Button>
          <div style={{ fontSize: 11, color: '#a8afbd', marginTop: 10 }}>
            Ant Design 风格 H5 演示 · 前后端联动
          </div>
        </div>
      </div>
    </div>
  );
}
