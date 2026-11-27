import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Alert, Button, Card, Col, Progress, Row, Spin, Table, Tag } from 'antd';
import {
  AccountBookOutlined,
  AlertOutlined,
  AuditOutlined,
  CloudSyncOutlined,
  DollarOutlined,
  ReloadOutlined,
  ShoppingCartOutlined,
  WarningOutlined
} from '@ant-design/icons';
import { api } from '../lib/api';
import { useAdmin } from './AdminLayout';
import { CHANNEL_TEXT, OrderStatusTag, PageHead, StatCard, TrendChart } from './common';
import { fmtTime, money } from '../lib/format';

export default function Dashboard() {
  const navigate = useNavigate();
  const { isSuper } = useAdmin();
  const [data, setData] = useState(null);
  const [audits, setAudits] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const [overview, pending] = await Promise.all([
        api('/admin/reports/overview'),
        api('/admin/audits?status=pending')
      ]);
      setData(overview);
      setAudits(pending.list);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  if (loading || !data) {
    return (
      <div style={{ padding: 80, textAlign: 'center' }}>
        <Spin size="large" />
      </div>
    );
  }

  const { cards, trend, hotProducts, merchantRank, channelSplit, recentOrders } = data;
  const totalChannel = channelSplit.reduce((s, c) => s + c.amount, 0) || 1;

  return (
    <>
      <PageHead
        title="经营仪表盘"
        desc="订单、审核、对账与商品同步的核心指标概览（数据实时来自后端）"
        extra={
          <Button icon={<ReloadOutlined />} onClick={load}>
            刷新数据
          </Button>
        }
      />

      {cards.overdueAudits > 0 && (
        <Alert
          type="warning"
          showIcon
          icon={<WarningOutlined />}
          style={{ marginBottom: 16 }}
          message={`有 ${cards.overdueAudits} 条商品审核已超过 24 小时未处理`}
          action={
            <Button size="small" onClick={() => navigate('/admin/audits')}>
              立即处理
            </Button>
          }
        />
      )}

      <Row gutter={[16, 16]}>
        <Col xs={24} sm={12} xl={6}>
          <StatCard
            title="今日销售额"
            value={money(cards.todaySales)}
            icon={<DollarOutlined />}
            color="#1677ff"
            hint="中兵收银 + 微信支付合计"
          />
        </Col>
        <Col xs={24} sm={12} xl={6}>
          <StatCard
            title="今日订单量"
            value={cards.todayOrders}
            suffix="单"
            icon={<ShoppingCartOutlined />}
            color="#52c41a"
          />
        </Col>
        <Col xs={24} sm={12} xl={6}>
          <StatCard
            title="待审核商品"
            value={cards.pendingAudits}
            suffix="条"
            icon={<AuditOutlined />}
            color="#fa8c16"
            hint={cards.overdueAudits ? `其中 ${cards.overdueAudits} 条已超时` : '暂无超时'}
          />
        </Col>
        <Col xs={24} sm={12} xl={6}>
          <StatCard
            title="对账差异工单"
            value={cards.diffTickets}
            suffix="个"
            icon={<AccountBookOutlined />}
            color="#f5222d"
            hint={`待处理退款 ${cards.refundPending} 笔`}
          />
        </Col>
        <Col xs={24} sm={12} xl={6}>
          <StatCard
            title="商品同步成功率"
            value={cards.syncRate}
            suffix="%"
            icon={<CloudSyncOutlined />}
            color="#13c2c2"
            hint="近 7 日中兵商品同步"
          />
        </Col>
        <Col xs={24} sm={12} xl={6}>
          <StatCard
            title="商品总数"
            value={cards.productCount}
            suffix="个"
            icon={<AuditOutlined />}
            color="#722ed1"
            hint="镜像商品 + 本地自建"
          />
        </Col>
        <Col xs={24} sm={12} xl={6}>
          <StatCard
            title="退款金额"
            value={money(cards.refundTotal)}
            icon={<AlertOutlined />}
            color="#eb2f96"
            hint={`待处理 ${cards.refundPending} 笔`}
          />
        </Col>
        {isSuper && (
          <Col xs={24} sm={12} xl={6}>
            <StatCard
              title="入驻商户"
              value={cards.merchantCount}
              suffix="家"
              icon={<AccountBookOutlined />}
              color="#2f54eb"
              hint="多供应商数据隔离"
            />
          </Col>
        )}
      </Row>

      <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
        <Col xs={24} xl={16}>
          <Card title="近 7 日销售趋势" extra={<span style={{ fontSize: 12, color: '#8a919f' }}>数据来源：对账流水</span>}>
            <TrendChart data={trend} />
          </Card>
        </Col>
        <Col xs={24} xl={8}>
          <Card title="支付通道分布" style={{ marginBottom: 16 }}>
            {channelSplit.map((c) => (
              <div key={c.channel} style={{ marginBottom: 16 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, marginBottom: 6 }}>
                  <span>{c.label}</span>
                  <span style={{ color: '#8a919f' }}>
                    {money(c.amount)} · {c.orders} 单
                  </span>
                </div>
                <Progress
                  percent={Math.round((c.amount / totalChannel) * 100)}
                  strokeColor={c.channel === 'zhongbing' ? '#1677ff' : '#52c41a'}
                  size="small"
                />
              </div>
            ))}
            <div style={{ fontSize: 12, color: '#8a919f', borderTop: '1px solid #f0f0f0', paddingTop: 10 }}>
              支持按商户切换中兵收银 / 自有微信支付链路
            </div>
          </Card>
          <Card title="待审核商品" extra={<a onClick={() => navigate('/admin/audits')}>全部</a>}>
            {audits.slice(0, 4).map((a) => (
              <div
                key={a.id}
                style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '7px 0', borderBottom: '1px solid #f7f7f8' }}
              >
                <span style={{ flex: 1, fontSize: 13, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {a.product?.name}
                </span>
                {a.overdue ? <Tag color="red">超时 {Math.round(a.pendingHours)}h</Tag> : <Tag color="orange">待审核</Tag>}
              </div>
            ))}
            {audits.length === 0 && <div style={{ fontSize: 13, color: '#8a919f' }}>暂无待审核商品</div>}
          </Card>
        </Col>
      </Row>

      <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
        <Col xs={24} xl={12}>
          <Card title="热销商品 TOP5">
            <Table
              size="small"
              rowKey="productId"
              pagination={false}
              dataSource={hotProducts}
              columns={[
                { title: '商品', dataIndex: 'name', ellipsis: true },
                { title: '销量', dataIndex: 'qty', width: 80, align: 'right' },
                { title: '销售额', dataIndex: 'amount', width: 110, align: 'right', render: (v) => money(v) }
              ]}
            />
          </Card>
        </Col>
        <Col xs={24} xl={12}>
          <Card title={isSuper ? '商户销售排行（近 7 日）' : '本商户销售概览'}>
            {merchantRank.map((m, idx) => (
              <div key={m.merchantId} style={{ marginBottom: 14 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, marginBottom: 4 }}>
                  <span>
                    <b style={{ color: idx === 0 ? '#1677ff' : '#8a919f', marginRight: 8 }}>#{idx + 1}</b>
                    {m.name}
                  </span>
                  <span style={{ color: '#8a919f' }}>
                    {money(m.sales)} · {m.orders} 单
                  </span>
                </div>
                <Progress
                  percent={Math.round((m.sales / (merchantRank[0]?.sales || 1)) * 100)}
                  size="small"
                  showInfo={false}
                  strokeColor={idx === 0 ? '#1677ff' : '#91caff'}
                />
              </div>
            ))}
          </Card>
        </Col>
      </Row>

      <Card title="最近订单" style={{ marginTop: 16 }} extra={<a onClick={() => navigate('/admin/orders')}>查看全部</a>}>
        <Table
          size="small"
          rowKey="id"
          pagination={false}
          dataSource={recentOrders}
          columns={[
            { title: '订单号', dataIndex: 'orderNo', width: 170 },
            { title: '商户', dataIndex: 'merchantName', width: 110 },
            { title: '状态', dataIndex: 'status', width: 100, render: (s) => <OrderStatusTag status={s} /> },
            { title: '支付通道', dataIndex: 'payChannel', width: 100, render: (c) => CHANNEL_TEXT[c] || '-' },
            { title: '实付金额', dataIndex: 'payAmount', width: 110, align: 'right', render: (v) => money(v) },
            { title: '下单时间', dataIndex: 'createdAt', width: 150, render: (v) => fmtTime(v) }
          ]}
        />
      </Card>
    </>
  );
}
