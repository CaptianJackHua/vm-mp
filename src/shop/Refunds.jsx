import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button, Empty, NavBar, SpinLoading, Toast } from 'antd-mobile';
import { shopApi } from '../lib/api';
import { REFUND_STATUS, fmtTime, money } from '../lib/format';

export default function Refunds() {
  const navigate = useNavigate();
  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    shopApi('/shop/refunds')
      .then((res) => setList(res.list))
      .catch((e) => Toast.show({ content: e.message }))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="shop-inner-page">
      <div className="shop-navbar">
        <NavBar onBack={() => navigate('/shop/profile')}>售后记录</NavBar>
      </div>

      <div className="shop-page-pad">
        {loading ? (
          <div style={{ padding: 60, textAlign: 'center' }}>
            <SpinLoading color="#1677ff" />
          </div>
        ) : list.length === 0 ? (
          <Empty description="暂无售后记录" style={{ padding: '56px 0' }} />
        ) : (
          list.map((r) => {
            const st = REFUND_STATUS[r.status] || { text: r.status };
            return (
              <div key={r.id} className="shop-order-card">
                <div className="shop-order-head">
                  <span>
                    {r.merchantName}
                    <span style={{ fontSize: 11, color: '#a8afbd', marginLeft: 8 }}>{r.type}</span>
                  </span>
                  <span
                    style={{
                      fontSize: 12,
                      fontWeight: 600,
                      color: r.status === 'rejected' ? '#f5222d' : r.status === 'pending' ? '#fa8c16' : '#52c41a'
                    }}
                  >
                    {st.text}
                  </span>
                </div>
                <div style={{ paddingTop: 10, fontSize: 13 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span>退款金额</span>
                    <span style={{ color: '#f5222d', fontWeight: 600 }}>{money(r.amount)}</span>
                  </div>
                  <div style={{ fontSize: 12, color: '#8a919f', marginTop: 6 }}>
                    申请原因：{r.reason}
                  </div>
                  {r.remark && (
                    <div style={{ fontSize: 12, color: '#8a919f', marginTop: 4 }}>
                      处理备注：{r.remark}
                    </div>
                  )}
                  <div style={{ fontSize: 11, color: '#a8afbd', marginTop: 6 }}>
                    订单号 {r.orderNo} · 申请时间 {fmtTime(r.createdAt)}
                  </div>
                </div>
                <div className="shop-timeline" style={{ marginTop: 10 }}>
                  {[...(r.timeline || [])].reverse().map((t, idx) => (
                    <div key={idx} className="shop-timeline-item">
                      <div className="shop-timeline-dot" />
                      <div>
                        <div className="shop-timeline-text">{t.text}</div>
                        <div className="shop-timeline-time">{fmtTime(t.time)}</div>
                      </div>
                    </div>
                  ))}
                </div>
                <div style={{ textAlign: 'right', paddingTop: 4 }}>
                  <Button size="mini" fill="outline" onClick={() => navigate(`/shop/order/${r.orderId}`)}>
                    查看订单
                  </Button>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
