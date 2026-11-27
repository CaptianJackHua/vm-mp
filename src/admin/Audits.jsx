import { useEffect, useState } from 'react';
import {
  Button,
  Card,
  Col,
  Descriptions,
  Empty,
  Input,
  Modal,
  Row,
  Segmented,
  Select,
  Space,
  Table,
  Tag,
  message
} from 'antd';
import { CheckOutlined, CloseOutlined, DiffOutlined, ReloadOutlined } from '@ant-design/icons';
import { api } from '../lib/api';
import { useAdmin } from './AdminLayout';
import { PageHead, StatCard } from './common';
import { AUDIT_STATUS, fmtTime } from '../lib/format';

export default function Audits() {
  const { isSuper } = useAdmin();
  const [status, setStatus] = useState('pending');
  const [keyword, setKeyword] = useState('');
  const [merchantId, setMerchantId] = useState('');
  const [merchants, setMerchants] = useState([]);
  const [list, setList] = useState([]);
  const [stats, setStats] = useState({ pending: 0, overdue: 0, approved: 0, rejected: 0 });
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState([]);
  const [rejectModal, setRejectModal] = useState({ open: false, ids: [], reason: '' });
  const [diffModal, setDiffModal] = useState({ open: false, data: null, loading: false });

  const load = async () => {
    setLoading(true);
    try {
      const qs = new URLSearchParams({ status, keyword, merchantId });
      const [res, pendingAll] = await Promise.all([
        api(`/admin/audits?${qs.toString()}`),
        api('/admin/audits?status=all')
      ]);
      setList(res.list);
      setSelected([]);
      setStats({
        pending: pendingAll.list.filter((a) => a.status === 'pending').length,
        overdue: pendingAll.list.filter((a) => a.status === 'pending' && a.overdue).length,
        approved: pendingAll.list.filter((a) => a.status === 'approved').length,
        rejected: pendingAll.list.filter((a) => a.status === 'rejected').length
      });
    } catch (e) {
      message.error(e.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status]);

  useEffect(() => {
    if (isSuper) {
      api('/admin/merchants')
        .then((res) => setMerchants(res.list))
        .catch(() => {});
    }
  }, [isSuper]);

  const approve = async (ids) => {
    try {
      if (ids.length === 1) {
        await api(`/admin/audits/${ids[0]}/approve`, { method: 'POST' });
      } else {
        await api('/admin/audits/batch', { method: 'POST', body: { ids, action: 'approve' } });
      }
      message.success(`已通过 ${ids.length} 条商品审核`);
      load();
    } catch (e) {
      message.error(e.message);
    }
  };

  const doReject = async () => {
    if (!rejectModal.reason.trim()) {
      message.warning('请填写驳回原因');
      return;
    }
    try {
      if (rejectModal.ids.length === 1) {
        await api(`/admin/audits/${rejectModal.ids[0]}/reject`, {
          method: 'POST',
          body: { reason: rejectModal.reason }
        });
      } else {
        await api('/admin/audits/batch', {
          method: 'POST',
          body: { ids: rejectModal.ids, action: 'reject', reason: rejectModal.reason }
        });
      }
      message.success('已驳回并回传商户端');
      setRejectModal({ open: false, ids: [], reason: '' });
      load();
    } catch (e) {
      message.error(e.message);
    }
  };

  const openDiff = async (record) => {
    setDiffModal({ open: true, data: null, loading: true });
    try {
      const res = await api(`/admin/audits/${record.id}/diff`);
      setDiffModal({ open: true, data: { ...res, audit: record }, loading: false });
    } catch (e) {
      message.error(e.message);
      setDiffModal({ open: false, data: null, loading: false });
    }
  };

  const pendingRows = list.filter((a) => a.status === 'pending');
  const selectedPending = selected.filter((id) => pendingRows.some((a) => a.id === id));

  return (
    <>
      <PageHead
        title="商品审核"
        desc="接收商户提交的本地商品，支持单条与批量审核，展示待审时长与超时提醒"
        extra={
          <Button icon={<ReloadOutlined />} onClick={load}>
            刷新
          </Button>
        }
      />

      <Row gutter={[16, 16]} style={{ marginBottom: 16 }}>
        <Col xs={12} md={6}>
          <StatCard title="待审核" value={stats.pending} suffix="条" color="#fa8c16" icon="⏳" />
        </Col>
        <Col xs={12} md={6}>
          <StatCard title="超时未审（>24h）" value={stats.overdue} suffix="条" color="#f5222d" icon="⚠️" />
        </Col>
        <Col xs={12} md={6}>
          <StatCard title="累计通过" value={stats.approved} suffix="条" color="#52c41a" icon="✓" />
        </Col>
        <Col xs={12} md={6}>
          <StatCard title="累计驳回" value={stats.rejected} suffix="条" color="#8c8c8c" icon="✕" />
        </Col>
      </Row>

      <Card size="small" style={{ marginBottom: 16 }}>
        <Space wrap>
          <Segmented
            value={status}
            onChange={setStatus}
            options={[
              { label: '待审核', value: 'pending' },
              { label: '已通过', value: 'approved' },
              { label: '已驳回', value: 'rejected' },
              { label: '全部', value: 'all' }
            ]}
          />
          {isSuper && (
            <Select
              allowClear
              placeholder="全部商户"
              style={{ width: 160 }}
              value={merchantId || undefined}
              onChange={(v) => setMerchantId(v || '')}
              options={merchants.map((m) => ({ value: m.id, label: m.name }))}
            />
          )}
          <Input.Search
            placeholder="搜索商品 / 商户"
            style={{ width: 220 }}
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            onSearch={load}
            allowClear
          />
          <Button onClick={load}>查询</Button>
          <span style={{ flex: 1 }} />
          <Button
            type="primary"
            icon={<CheckOutlined />}
            disabled={!selectedPending.length}
            onClick={() => approve(selectedPending)}
          >
            批量通过（{selectedPending.length}）
          </Button>
          <Button
            danger
            icon={<CloseOutlined />}
            disabled={!selectedPending.length}
            onClick={() => setRejectModal({ open: true, ids: selectedPending, reason: '' })}
          >
            批量驳回
          </Button>
        </Space>
      </Card>

      <Table
        rowKey="id"
        loading={loading}
        dataSource={list}
        rowSelection={{
          selectedRowKeys: selected,
          onChange: setSelected,
          getCheckboxProps: (row) => ({ disabled: row.status !== 'pending' })
        }}
        pagination={{ pageSize: 8, showSizeChanger: false }}
        scroll={{ x: 1100 }}
        columns={[
          {
            title: '商品',
            width: 240,
            render: (_, r) => (
              <div>
                <div style={{ fontWeight: 500 }}>{r.product?.name || '商品已删除'}</div>
                <div style={{ fontSize: 11, color: '#8a919f' }}>
                  {r.product?.subtitle || `${r.product?.price ? `¥${r.product.price}` : ''}`}
                </div>
              </div>
            )
          },
          { title: '商户', dataIndex: 'merchantName', width: 120 },
          { title: '提交时间', dataIndex: 'submittedAt', width: 150, render: (v) => fmtTime(v) },
          {
            title: '待审时长',
            width: 120,
            render: (_, r) =>
              r.status === 'pending' ? (
                <Tag color={r.overdue ? 'red' : r.pendingHours >= 12 ? 'orange' : 'blue'}>
                  {r.pendingHours} 小时{r.overdue ? ' · 超时' : ''}
                </Tag>
              ) : (
                <span style={{ color: '#c6ccd6' }}>-</span>
              )
          },
          {
            title: '状态',
            dataIndex: 'status',
            width: 100,
            render: (v) => <Tag color={AUDIT_STATUS[v]?.color}>{AUDIT_STATUS[v]?.text}</Tag>
          },
          {
            title: '审核信息',
            width: 200,
            render: (_, r) => (
              <div style={{ fontSize: 12, color: '#8a919f' }}>
                {r.auditor ? `${r.auditor} · ${fmtTime(r.auditedAt, 'MM-DD HH:mm')}` : '尚未审核'}
                {r.rejectReason && <div style={{ color: '#f5222d' }}>驳回：{r.rejectReason}</div>}
              </div>
            )
          },
          {
            title: '操作',
            width: 220,
            fixed: 'right',
            render: (_, r) => (
              <Space size={2}>
                <Button type="link" size="small" icon={<DiffOutlined />} onClick={() => openDiff(r)}>
                  差异对比
                </Button>
                {r.status === 'pending' && (
                  <>
                    <Button type="link" size="small" onClick={() => approve([r.id])}>
                      通过
                    </Button>
                    <Button
                      type="link"
                      size="small"
                      danger
                      onClick={() => setRejectModal({ open: true, ids: [r.id], reason: '' })}
                    >
                      驳回
                    </Button>
                  </>
                )}
              </Space>
            )
          }
        ]}
      />

      <Modal
        open={rejectModal.open}
        title={`驳回商品审核（${rejectModal.ids.length} 条）`}
        okText="确认驳回"
        okButtonProps={{ danger: true }}
        onCancel={() => setRejectModal({ open: false, ids: [], reason: '' })}
        onOk={doReject}
      >
        <div style={{ fontSize: 12, color: '#8a919f', marginBottom: 8 }}>
          驳回原因将回传至商户端，请填写清晰明确的整改要求。
        </div>
        <Input.TextArea
          rows={4}
          placeholder="例如：商品主图不清晰，缺少质检报告，请补充后重新提交"
          value={rejectModal.reason}
          onChange={(e) => setRejectModal((prev) => ({ ...prev, reason: e.target.value }))}
        />
      </Modal>

      <Modal
        open={diffModal.open}
        title="中兵镜像 vs 本地商品字段差异"
        width={800}
        footer={null}
        onCancel={() => setDiffModal({ open: false, data: null })}
        loading={diffModal.loading}
      >
        {diffModal.data && (
          <>
            <Row gutter={12} style={{ marginBottom: 12 }}>
              <Col span={12}>
                <Card size="small" title="本地商品（待审）">
                  <div style={{ fontSize: 13, fontWeight: 600 }}>{diffModal.data.local?.name}</div>
                  <div style={{ fontSize: 12, color: '#8a919f', marginTop: 6 }}>
                    {diffModal.data.local?.merchantName} · v{diffModal.data.local?.version}
                  </div>
                  <div style={{ fontSize: 12, marginTop: 4 }}>
                    价格 ¥{diffModal.data.local?.price} · 库存 {diffModal.data.local?.stock}
                  </div>
                </Card>
              </Col>
              <Col span={12}>
                <Card size="small" title="中兵镜像商品">
                  {diffModal.data.mirror ? (
                    <>
                      <div style={{ fontSize: 13, fontWeight: 600 }}>{diffModal.data.mirror.name}</div>
                      <div style={{ fontSize: 12, color: '#8a919f', marginTop: 6 }}>
                        镜像版本 {diffModal.data.mirror.mirrorVersion}
                      </div>
                      <div style={{ fontSize: 12, marginTop: 4 }}>
                        价格 ¥{diffModal.data.mirror.price} · 库存 {diffModal.data.mirror.stock}
                      </div>
                    </>
                  ) : (
                    <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="无关联镜像商品" />
                  )}
                </Card>
              </Col>
            </Row>
            <Table
              size="small"
              rowKey="field"
              pagination={false}
              dataSource={diffModal.data.diffs || []}
              rowClassName={(r) => (r.same ? '' : 'diff-row')}
              columns={[
                { title: '字段', dataIndex: 'label', width: 120 },
                { title: '中兵镜像', dataIndex: 'zb', render: (v) => String(v ?? '-') },
                { title: '本地商品', dataIndex: 'local', render: (v) => String(v ?? '-') },
                {
                  title: '对比',
                  dataIndex: 'same',
                  width: 90,
                  render: (v) => (v ? <Tag color="green">一致</Tag> : <Tag color="orange">有差异</Tag>)
                }
              ]}
            />
            <div style={{ marginTop: 12, fontSize: 12, color: '#8a919f' }}>
              渠道上下架范围：审核通过后本地商品将上架至本供应商小程序，不影响中兵镜像商品。
            </div>
          </>
        )}
      </Modal>
    </>
  );
}
