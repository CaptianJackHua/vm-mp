import { Card, Tag } from 'antd';
import { ORDER_STATUS } from '../lib/format';

export function PageHead({ title, desc, extra }) {
  return (
    <div className="admin-page-head">
      <div>
        <h2>{title}</h2>
        {desc && <p>{desc}</p>}
      </div>
      {extra && <div>{extra}</div>}
    </div>
  );
}

export function StatCard({ title, value, prefix, suffix, icon, color = '#1677ff', hint }) {
  return (
    <Card styles={{ body: { padding: '16px 18px' } }} style={{ height: '100%' }}>
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
        <div>
          <div style={{ fontSize: 13, color: '#8a919f' }}>{title}</div>
          <div style={{ fontSize: 26, fontWeight: 700, marginTop: 6, lineHeight: 1.1 }}>
            {prefix && <span style={{ fontSize: 15, fontWeight: 500, marginRight: 2 }}>{prefix}</span>}
            {value}
            {suffix && <span style={{ fontSize: 13, fontWeight: 400, marginLeft: 3 }}>{suffix}</span>}
          </div>
          {hint && <div style={{ fontSize: 11, color: '#a8afbd', marginTop: 6 }}>{hint}</div>}
        </div>
        <div
          style={{
            width: 38,
            height: 38,
            borderRadius: 10,
            background: `${color}14`,
            color,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: 18
          }}
        >
          {icon}
        </div>
      </div>
    </Card>
  );
}

export function TrendChart({ data = [] }) {
  const W = 680;
  const H = 240;
  const P = { l: 46, r: 18, t: 18, b: 30 };
  const maxSales = Math.max(...data.map((d) => d.sales), 1);
  const maxOrders = Math.max(...data.map((d) => d.orders), 1);
  const innerW = W - P.l - P.r;
  const innerH = H - P.t - P.b;
  const px = (i) => P.l + (data.length <= 1 ? 0 : (i * innerW) / (data.length - 1));
  const py = (v, max) => P.t + (1 - v / max) * innerH;

  const linePath = data
    .map((d, i) => `${i === 0 ? 'M' : 'L'}${px(i).toFixed(1)},${py(d.sales, maxSales).toFixed(1)}`)
    .join(' ');
  const areaPath = data.length
    ? `${linePath} L${px(data.length - 1)},${P.t + innerH} L${P.l},${P.t + innerH} Z`
    : '';

  return (
    <div className="chart-wrap">
      <div className="chart-legend">
        <span>
          <i style={{ background: '#1677ff' }} />
          销售额（元）
        </span>
        <span>
          <i style={{ background: '#52c41a' }} />
          订单量（单）
        </span>
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} style={{ width: '100%', height: 'auto' }}>
        <defs>
          <linearGradient id="salesArea" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#1677ff" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#1677ff" stopOpacity="0" />
          </linearGradient>
        </defs>
        {[0, 0.25, 0.5, 0.75, 1].map((r) => (
          <g key={r}>
            <line
              x1={P.l}
              y1={P.t + innerH * r}
              x2={W - P.r}
              y2={P.t + innerH * r}
              stroke="#f0f2f5"
              strokeDasharray="4 4"
            />
            <text x={P.l - 8} y={P.t + innerH * r + 3} textAnchor="end" className="chart-axis-text">
              {Math.round(maxSales * (1 - r))}
            </text>
          </g>
        ))}
        {areaPath && <path d={areaPath} fill="url(#salesArea)" />}
        {linePath && (
          <path d={linePath} fill="none" stroke="#1677ff" strokeWidth="2.2" strokeLinejoin="round" />
        )}
        {data.map((d, i) => (
          <g key={d.date}>
            <circle cx={px(i)} cy={py(d.sales, maxSales)} r="3" fill="#fff" stroke="#1677ff" strokeWidth="2" />
            <circle cx={px(i)} cy={py(d.orders, maxOrders)} r="2.5" fill="#52c41a" />
            <text x={px(i)} y={H - 10} textAnchor="middle" className="chart-axis-text">
              {d.date.slice(5)}
            </text>
          </g>
        ))}
      </svg>
    </div>
  );
}

export function OrderStatusTag({ status }) {
  const st = ORDER_STATUS[status] || { text: status, color: 'default' };
  return <Tag color={st.color}>{st.text}</Tag>;
}

export const SOURCE_LABEL = {
  zhongbing: { text: '中兵镜像', color: 'blue' },
  local: { text: '本地自建', color: 'green' }
};

export const CHANNEL_TEXT = {
  zhongbing: '中兵收银',
  wxpay: '微信支付',
  '': '未支付'
};
