import { useEffect, useState } from 'react';
import { Card, Col, Progress, Row, Spin, Table, Tag, message } from 'antd';
import { CloudSyncOutlined, ReloadOutlined } from '@ant-design/icons';
import { Button } from 'antd';
import { api } from '../lib/api';
import { PageHead, StatCard, TrendChart } from './common';
import { fmtTime, money } from '../lib/format';

export default function Reports() {
  const [overview, setOverview] = useState(null);
  const [sync, setSync] = useState(null);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const [ov, sy] = await Promise.all([
        api('/admin/reports/overview'),
        api('/admin/reports/sync')
      ]);
      setOverview(ov);
      setSync(sy);
    } catch (e) {
      message.error(e.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  if (loading || !overview || !sync) {
    return (
      <div style={{ padding: 80, textAlign: 'center' }}>
        <Spin size="large" />
      </div>
    );
  }

  const totalChannel = overview.channelSplit.reduce((s, c) => s + c.amount, 0) || 1;

  return (
    <>
      <PageHead
        title="数据报表"
        desc="订单量、销售额、退款额、热销商品与中兵商品同步质量看板"
        extra={
          <Button icon={<ReloadOutlined />} onClick={load}>
            刷新报表
          </Button>
        }
      />

      <Row gutter={[16, 16]}>
        <Col xs={12} md={6}>
          <StatCard
            title="商品同步成功率"
            value={sync.summary.rate}
            suffix="%"
            icon={<CloudSyncOutlined />}
            color="#13c2c2"
            hint={`近 7 日 ${sync.summary.total} 次同步`}
          />
        </Col>
        <Col xs={12} md={6}>
          <StatCard title="同步失败次数" value={sync.summary.fail} suffix="次" icon="!" color="#f5222d" />
        </Col>
        <Col xs={12} md={6}>
          <StatCard title="累计退款额" value={money(overview.cards.refundTotal)} icon="¥" color="#eb2f96" />
        </Col>
        <Col xs={12} md={6}>
          <StatCard title="今日销售额" value={money(overview.cards.todaySales)} icon="¥" color="#1677ff" />
        </Col>
      </Row>

      <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
        <Col xs={24} xl={16}>
          <Card title="近 7 日销售额与订单趋势">
            <TrendChart data={overview.trend} />
          </Card>
        </Col>
        <Col xs={24} xl={8}>
          <Card title="支付通道占比">
            {overview.channelSplit.map((c) => (
              <div key={c.channel} style={{ marginBottom: 18 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, marginBottom: 6 }}>
                  <span>
                    <Tag color={c.channel === 'zhongbing' ? 'blue' : 'green'}>{c.label}</Tag>
                    {c.orders} 单
                  </span>
                  <span style={{ color: '#8a919f' }}>{money(c.amount)}</span>
                </div>
                <Progress
                  percent={Math.round((c.amount / totalChannel) * 100)}
                  strokeColor={c.channel === 'zhongbing' ? '#1677ff' : '#52c41a'}
                  size="small"
                />
              </div>
            ))}
            <div style={{ borderTop: '1px solid #f0f0f0', paddingTop: 10, fontSize: 12, color: '#8a919f' }}>
              支持按商户独立配置支付通道路由与优先级
            </div>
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
              dataSource={overview.hotProducts}
              columns={[
                { title: '商品', dataIndex: 'name', ellipsis: true },
                { title: '销量', dataIndex: 'qty', width: 80, align: 'right' },
                { title: '销售额', dataIndex: 'amount', width: 110, align: 'right', render: (v) => money(v) }
              ]}
            />
          </Card>
        </Col>
        <Col xs={24} xl={12}>
          <Card title="商户销售排行">
            <Table
              size="small"
              rowKey="merchantId"
              pagination={false}
              dataSource={overview.merchantRank}
              columns={[
                { title: '商户', dataIndex: 'name' },
                { title: '订单量', dataIndex: 'orders', width: 90, align: 'right' },
                { title: '销售额', dataIndex: 'sales', width: 120, align: 'right', render: (v) => money(v) }
              ]}
            />
          </Card>
        </Col>
      </Row>

      <Card title="中兵商品同步质量（近 7 日）" style={{ marginTop: 16 }}>
        <Table
          size="small"
          rowKey="date"
          pagination={false}
          dataSource={sync.stats}
          expandable={{
            rowExpandable: (r) => (r.failures || []).length > 0,
            expandedRowRender: (r) => (
              <Table
                size="small"
                rowKey={(f) => f.productId + f.time}
                pagination={false}
                dataSource={r.failures}
                columns={[
                  { title: '商品', dataIndex: 'name' },
                  { title: '失败原因', dataIndex: 'reason' },
                  { title: '失败时间', dataIndex: 'time', width: 160, render: (v) => fmtTime(v) }
                ]}
              />
            )
          }}
          columns={[
            { title: '日期', dataIndex: 'date', width: 120 },
            { title: '同步总数', dataIndex: 'total', width: 100, align: 'right' },
            { title: '成功', dataIndex: 'success', width: 90, align: 'right' },
            {
              title: '失败',
              dataIndex: 'fail',
              width: 90,
              align: 'right',
              render: (v) => (v ? <Tag color="red">{v}</Tag> : <span style={{ color: '#52c41a' }}>0</span>)
            },
            {
              title: '成功率',
              width: 220,
              render: (_, r) => {
                const rate = Math.round((r.success / r.total) * 1000) / 10;
                return (
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <Progress percent={rate} size="small" style={{ flex: 1 }} strokeColor={rate < 95 ? '#fa8c16' : '#52c41a'} />
                    <span style={{ fontSize: 12, color: '#8a919f', width: 46, textAlign: 'right' }}>{rate}%</span>
                  </div>
                );
              }
            },
            {
              title: '失败明细',
              render: (_, r) => (r.fail ? <span style={{ fontSize: 12, color: '#f5222d' }}>展开查看 {r.fail} 条失败原因</span> : '-')
            }
          ]}
        />
      </Card>
    </>
  );
}
