import { useEffect, useState } from 'react';
import {
  Button,
  Card,
  Col,
  Descriptions,
  Drawer,
  Form,
  Image,
  Input,
  InputNumber,
  Modal,
  Row,
  Select,
  Space,
  Switch,
  Table,
  Tag,
  Tooltip,
  message
} from 'antd';
import { CopyOutlined, EditOutlined, EyeOutlined, PlusOutlined, ReloadOutlined } from '@ant-design/icons';
import { api } from '../lib/api';
import { useAdmin } from './AdminLayout';
import { PageHead, SOURCE_LABEL } from './common';
import { PRODUCT_STATUS, fmtTime, money } from '../lib/format';

const STATUS_OPTIONS = [
  { value: 'approved', label: '审核通过' },
  { value: 'pending', label: '待审核' },
  { value: 'rejected', label: '已驳回' },
  { value: 'draft', label: '草稿' }
];

export default function Products() {
  const { isSuper } = useAdmin();
  const [filters, setFilters] = useState({ merchantId: '', source: '', status: '', channelStatus: '', keyword: '' });
  const [list, setList] = useState([]);
  const [merchants, setMerchants] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState([]);
  const [drawer, setDrawer] = useState({ open: false, record: null, mode: 'view' });
  const [saving, setSaving] = useState(false);
  const [form] = Form.useForm();

  const load = async () => {
    setLoading(true);
    try {
      const qs = new URLSearchParams(filters);
      const res = await api(`/admin/products?${qs.toString()}`);
      setList(res.list);
      setMerchants(res.merchants);
      setCategories(res.categories);
      setSelected([]);
    } catch (e) {
      message.error(e.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filters]);

  const patchFilter = (patch) => setFilters((prev) => ({ ...prev, ...patch }));

  const openDrawer = (record, mode) => {
    setDrawer({ open: true, record, mode });
    if (mode !== 'view') {
      setTimeout(() => {
        if (record) {
          form.setFieldsValue({
            ...record,
            images: (record.images || []).join('\n'),
            specs: record.specs?.length ? record.specs : [{ label: '标准装', delta: 0 }],
            submit: false
          });
        } else {
          form.resetFields();
          form.setFieldsValue({
            merchantId: filters.merchantId || undefined,
            categoryId: 'c1',
            unit: '件',
            stock: 100,
            specs: [{ label: '标准装', delta: 0 }],
            images: '',
            submit: true
          });
        }
      });
    }
  };

  const submit = async () => {
    try {
      const values = await form.validateFields();
      const payload = {
        ...values,
        images: (values.images || '')
          .split('\n')
          .map((s) => s.trim())
          .filter(Boolean),
        specs: (values.specs || []).map((s) => ({ label: s.label, delta: Number(s.delta) || 0 }))
      };
      setSaving(true);
      if (drawer.record) {
        await api(`/admin/products/${drawer.record.id}`, { method: 'PUT', body: payload });
        message.success(payload.submit ? '商品已更新并提交审核' : '商品已更新，版本号 +1');
      } else {
        await api('/admin/products', { method: 'POST', body: payload });
        message.success(payload.submit ? '商品已提交平台审核' : '商品草稿已保存');
      }
      setDrawer({ open: false, record: null, mode: 'view' });
      load();
    } catch (e) {
      if (e.message) message.error(e.message);
    } finally {
      setSaving(false);
    }
  };

  const cloneProduct = (record) => {
    Modal.confirm({
      title: '另存本地版本',
      content: `将以「${record.name}」为基准创建本地商品并提交审核，镜像商品本身保持只读。`,
      okText: '生成并提交',
      onOk: async () => {
        try {
          await api(`/admin/products/${record.id}/clone`, { method: 'POST' });
          message.success('本地版本已生成并提交审核');
          load();
        } catch (e) {
          message.error(e.message);
        }
      }
    });
  };

  const toggleChannel = async (record, on) => {
    try {
      await api('/admin/products/batch-status', {
        method: 'POST',
        body: { ids: [record.id], channelStatus: on ? 'on' : 'off' }
      });
      message.success(on ? '商品已上架' : '商品已下架');
      load();
    } catch (e) {
      message.error(e.message);
    }
  };

  const batchChannel = async (channelStatus) => {
    try {
      const res = await api('/admin/products/batch-status', {
        method: 'POST',
        body: { ids: selected, channelStatus }
      });
      message.success(`成功${channelStatus === 'on' ? '上架' : '下架'} ${res.changed} 条，跳过 ${res.skipped} 条`);
      load();
    } catch (e) {
      message.error(e.message);
    }
  };

  const record = drawer.record;
  const isMirror = record?.source === 'zhongbing';

  return (
    <>
      <PageHead
        title="商品中心"
        desc="统一管理中兵镜像商品与本地自建商品；镜像商品只读，本地改动另存版本"
        extra={
          <Space>
            <Button icon={<ReloadOutlined />} onClick={load}>
              刷新
            </Button>
            <Button type="primary" icon={<PlusOutlined />} onClick={() => openDrawer(null, 'create')}>
              新增本地商品
            </Button>
          </Space>
        }
      />

      <Card size="small" style={{ marginBottom: 16 }} className="admin-filter-card">
        <Row gutter={[12, 12]}>
          {isSuper && (
            <Col xs={12} md={4}>
              <Select
                allowClear
                style={{ width: '100%' }}
                placeholder="全部商户"
                value={filters.merchantId || undefined}
                onChange={(v) => patchFilter({ merchantId: v || '' })}
                options={merchants.map((m) => ({ value: m.id, label: m.name }))}
              />
            </Col>
          )}
          <Col xs={12} md={3}>
            <Select
              allowClear
              style={{ width: '100%' }}
              placeholder="商品来源"
              value={filters.source || undefined}
              onChange={(v) => patchFilter({ source: v || '' })}
              options={[
                { value: 'zhongbing', label: '中兵镜像' },
                { value: 'local', label: '本地自建' }
              ]}
            />
          </Col>
          <Col xs={12} md={3}>
            <Select
              allowClear
              style={{ width: '100%' }}
              placeholder="审核状态"
              value={filters.status || undefined}
              onChange={(v) => patchFilter({ status: v || '' })}
              options={STATUS_OPTIONS}
            />
          </Col>
          <Col xs={12} md={3}>
            <Select
              allowClear
              style={{ width: '100%' }}
              placeholder="渠道状态"
              value={filters.channelStatus || undefined}
              onChange={(v) => patchFilter({ channelStatus: v || '' })}
              options={[
                { value: 'on', label: '已上架' },
                { value: 'off', label: '已下架' }
              ]}
            />
          </Col>
          <Col xs={24} md={6}>
            <Input.Search
              placeholder="搜索商品名称"
              allowClear
              value={filters.keyword}
              onChange={(e) => patchFilter({ keyword: e.target.value })}
              onSearch={() => load()}
            />
          </Col>
          <Col xs={24} md={5}>
            <Space>
              <Button size="small" disabled={!selected.length} onClick={() => batchChannel('on')}>
                批量上架
              </Button>
              <Button size="small" disabled={!selected.length} onClick={() => batchChannel('off')}>
                批量下架
              </Button>
            </Space>
          </Col>
        </Row>
      </Card>

      <Table
        rowKey="id"
        loading={loading}
        dataSource={list}
        rowSelection={{ selectedRowKeys: selected, onChange: setSelected }}
        scroll={{ x: 1200 }}
        pagination={{ pageSize: 8, showSizeChanger: false }}
        columns={[
          {
            title: '商品',
            dataIndex: 'name',
            fixed: 'left',
            width: 280,
            render: (v, r) => (
              <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                <Image
                  src={r.images?.[0]}
                  width={44}
                  height={44}
                  style={{ objectFit: 'cover', borderRadius: 6, background: '#f5f7fa' }}
                  fallback="data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciLz4="
                />
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontWeight: 500, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {v}
                  </div>
                  <div style={{ fontSize: 11, color: '#8a919f' }}>{r.subtitle || r.categoryName}</div>
                </div>
              </div>
            )
          },
          {
            title: '来源',
            dataIndex: 'source',
            width: 100,
            render: (v) => <Tag color={SOURCE_LABEL[v]?.color}>{SOURCE_LABEL[v]?.text}</Tag>
          },
          { title: '商户', dataIndex: 'merchantName', width: 110 },
          {
            title: '售价 / 库存',
            width: 130,
            render: (_, r) => (
              <div>
                <div style={{ color: '#f5222d', fontWeight: 600 }}>{money(r.price)}</div>
                <div style={{ fontSize: 11, color: r.stock > 0 ? '#8a919f' : '#f5222d' }}>
                  库存 {r.stock}
                </div>
              </div>
            )
          },
          {
            title: '渠道状态',
            dataIndex: 'channelStatus',
            width: 110,
            render: (v, r) => (
              <Tooltip title={r.status !== 'approved' ? '仅审核通过的商品可上架' : ''}>
                <Switch
                  size="small"
                  checked={v === 'on'}
                  disabled={r.status !== 'approved'}
                  onChange={(on) => toggleChannel(r, on)}
                />
              </Tooltip>
            )
          },
          {
            title: '审核状态',
            dataIndex: 'status',
            width: 120,
            render: (v) => <Tag color={PRODUCT_STATUS[v]?.color}>{PRODUCT_STATUS[v]?.text}</Tag>
          },
          {
            title: '版本',
            width: 110,
            render: (_, r) => (
              <div style={{ fontSize: 12 }}>
                <div>v{r.version}</div>
                <div style={{ color: '#a8afbd', fontSize: 10 }}>{r.mirrorVersion || '本地商品'}</div>
              </div>
            )
          },
          { title: '创建时间', dataIndex: 'createdAt', width: 140, render: (v) => fmtTime(v, 'MM-DD HH:mm') },
          {
            title: '操作',
            width: 190,
            fixed: 'right',
            render: (_, r) => (
              <Space size={2}>
                <Button type="link" size="small" icon={<EyeOutlined />} onClick={() => openDrawer(r, 'view')}>
                  查看
                </Button>
                {r.source === 'local' ? (
                  <Button type="link" size="small" icon={<EditOutlined />} onClick={() => openDrawer(r, 'edit')}>
                    编辑
                  </Button>
                ) : (
                  <Tooltip title="镜像商品只读，可另存本地版本">
                    <Button type="link" size="small" icon={<CopyOutlined />} onClick={() => cloneProduct(r)}>
                      另存
                    </Button>
                  </Tooltip>
                )}
              </Space>
            )
          }
        ]}
      />

      <Drawer
        open={drawer.open}
        width={600}
        title={
          drawer.mode === 'create'
            ? '新增本地商品'
            : drawer.mode === 'edit'
            ? '编辑商品'
            : '商品详情'
        }
        onClose={() => setDrawer({ open: false, record: null, mode: 'view' })}
        extra={
          drawer.mode !== 'view' && (
            <Space>
              <Button onClick={() => setDrawer({ open: false, record: null, mode: 'view' })}>取消</Button>
              <Button type="primary" loading={saving} onClick={submit}>
                {form.getFieldValue('submit') ? '保存并提交审核' : '保存'}
              </Button>
            </Space>
          )
        }
      >
        {drawer.mode === 'view' && record ? (
          <>
            <Image.PreviewGroup>
              <Space wrap style={{ marginBottom: 16 }}>
                {(record.images || []).map((src, i) => (
                  <Image key={i} src={src} width={90} height={90} style={{ objectFit: 'cover', borderRadius: 8 }} />
                ))}
              </Space>
            </Image.PreviewGroup>
            <Descriptions column={1} size="small" bordered>
              <Descriptions.Item label="商品名称">{record.name}</Descriptions.Item>
              <Descriptions.Item label="副标题">{record.subtitle || '-'}</Descriptions.Item>
              <Descriptions.Item label="所属商户">{record.merchantName}</Descriptions.Item>
              <Descriptions.Item label="商品来源">
                <Tag color={SOURCE_LABEL[record.source]?.color}>{SOURCE_LABEL[record.source]?.text}</Tag>
                {record.mirrorVersion && <span style={{ fontSize: 12, color: '#8a919f' }}>版本 {record.mirrorVersion}</span>}
              </Descriptions.Item>
              <Descriptions.Item label="价格 / 库存">
                <span style={{ color: '#f5222d', fontWeight: 600 }}>{money(record.price)}</span> / {record.stock} {record.unit}
              </Descriptions.Item>
              <Descriptions.Item label="规格">
                {(record.specs || []).map((s) => (
                  <Tag key={s.label}>
                    {s.label}
                    {s.delta ? ` +¥${s.delta}` : ''}
                  </Tag>
                ))}
              </Descriptions.Item>
              <Descriptions.Item label="渠道状态">
                <Tag color={record.channelStatus === 'on' ? 'green' : 'default'}>
                  {record.channelStatus === 'on' ? '已上架' : '已下架'}
                </Tag>
                <Tag color={PRODUCT_STATUS[record.status]?.color}>{PRODUCT_STATUS[record.status]?.text}</Tag>
              </Descriptions.Item>
              <Descriptions.Item label="版本号">v{record.version}</Descriptions.Item>
              <Descriptions.Item label="商品描述">{record.description || '-'}</Descriptions.Item>
            </Descriptions>
            {record.source === 'zhongbing' && (
              <Button block icon={<CopyOutlined />} style={{ marginTop: 16 }} onClick={() => cloneProduct(record)}>
                镜像商品只读 · 另存为本地版本
              </Button>
            )}
          </>
        ) : (
          <Form form={form} layout="vertical">
            {isSuper && (
              <Form.Item name="merchantId" label="所属商户" rules={[{ required: !drawer.record }]}>
                <Select
                  disabled={!!drawer.record}
                  placeholder="选择商户"
                  options={merchants.map((m) => ({ value: m.id, label: m.name }))}
                />
              </Form.Item>
            )}
            <Form.Item name="name" label="商品名称" rules={[{ required: true, message: '请输入商品名称' }]}>
              <Input />
            </Form.Item>
            <Form.Item name="subtitle" label="副标题">
              <Input />
            </Form.Item>
            <Row gutter={12}>
              <Col span={12}>
                <Form.Item name="categoryId" label="商品分类" rules={[{ required: true }]}>
                  <Select options={categories.map((c) => ({ value: c.id, label: c.name }))} />
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item name="unit" label="单位">
                  <Input />
                </Form.Item>
              </Col>
              <Col span={8}>
                <Form.Item name="price" label="售价（元）" rules={[{ required: true }]}>
                  <InputNumber min={0} precision={2} style={{ width: '100%' }} />
                </Form.Item>
              </Col>
              <Col span={8}>
                <Form.Item name="originPrice" label="划线价（元）">
                  <InputNumber min={0} precision={2} style={{ width: '100%' }} />
                </Form.Item>
              </Col>
              <Col span={8}>
                <Form.Item name="stock" label="库存" rules={[{ required: true }]}>
                  <InputNumber min={0} style={{ width: '100%' }} />
                </Form.Item>
              </Col>
            </Row>
            <Form.Item label="商品图片（每行一个 URL）" name="images">
              <Input.TextArea rows={3} placeholder="https://..." />
            </Form.Item>
            <Form.Item label="规格（名称 / 加价）">
              <Form.List name="specs">
                {(fields, { add, remove }) => (
                  <>
                    {fields.map((field) => (
                      <Space key={field.key} align="baseline" style={{ display: 'flex', marginBottom: 8 }}>
                        <Form.Item name={[field.name, 'label']} rules={[{ required: true, message: '规格名称必填' }]} noStyle>
                          <Input placeholder="规格名称，如 500g/份" style={{ width: 240 }} />
                        </Form.Item>
                        <Form.Item name={[field.name, 'delta']} noStyle>
                          <InputNumber placeholder="加价" min={0} precision={2} style={{ width: 100 }} />
                        </Form.Item>
                        <Button type="link" size="small" danger onClick={() => remove(field.name)}>
                          删除
                        </Button>
                      </Space>
                    ))}
                    <Button type="dashed" size="small" onClick={() => add({ label: '', delta: 0 })}>
                      + 添加规格
                    </Button>
                  </>
                )}
              </Form.List>
            </Form.Item>
            <Form.Item name="description" label="商品描述">
              <Input.TextArea rows={3} />
            </Form.Item>
            <Form.Item name="submit" label="保存后提交平台审核" valuePropName="checked">
              <Switch />
            </Form.Item>
            <div style={{ fontSize: 12, color: '#8a919f' }}>
              本地商品提交后进入「商品审核」列表，平台审核通过后自动上架；本地修改会提升版本号。
            </div>
          </Form>
        )}
      </Drawer>
    </>
  );
}
