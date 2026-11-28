import { Router } from 'express';
import { db, save } from '../db.js';
import { uid, nowISO, money, dateKey, daysAgo } from '../utils.js';
import { attachUser, requireAdmin, requireSuper } from '../auth.js';

const router = Router();
router.use(attachUser, requireAdmin);

const isSuper = (req) => req.user.role === 'super';
const myMerchant = (req) => (isSuper(req) ? null : req.user.merchantId);
const inScope = (req, merchantId) => {
  const m = myMerchant(req);
  return !m || m === merchantId;
};

function addLog(req, module, action, target, detail) {
  const d = db();
  d.logs.unshift({
    id: uid('log'),
    operator: req.user.role === 'super' ? '平台超管' : '供应商运营',
    module,
    action,
    target,
    detail,
    ip: '10.20.31.8',
    time: nowISO()
  });
}

function merchantName(d, id) {
  return d.merchants.find((m) => m.id === id)?.shortName || '-';
}

/* ---------------- 商户与权限 ---------------- */
router.get('/merchants', requireSuper, (_req, res) => {
  const d = db();
  const list = d.merchants.map((m) => {
    const products = d.products.filter((p) => p.merchantId === m.id);
    const orders = d.orders.filter((o) => o.merchantId === m.id);
    const paid = orders.filter((o) => !['pending_pay', 'cancelled'].includes(o.status));
    return {
      ...m,
      productCount: products.length,
      orderCount: orders.length,
      salesAmount: money(paid.reduce((s, o) => s + o.payAmount, 0)),
      pendingAudits: d.audits.filter((a) => a.merchantId === m.id && a.status === 'pending').length
    };
  });
  res.json({ list });
});

router.post('/merchants', requireSuper, (req, res) => {
  const d = db();
  const { name, shortName, subject, contact, phone, appId, settlement } = req.body || {};
  if (!name || !appId) return res.status(400).json({ message: '商户名称与 AppID 不能为空' });
  if (d.merchants.some((m) => m.appId === appId)) return res.status(400).json({ message: 'AppID 已存在' });
  const id = uid('m');
  const merchant = {
    id,
    name,
    shortName: shortName || name,
    appId,
    subject: subject || name,
    contact: contact || '',
    phone: phone || '',
    status: 'active',
    settlement: settlement || { bank: '', account: '', cycle: 'T+1', rate: 0.6 },
    theme: { primary: '#1677ff' },
    freight: { base: 8, freeOver: 99 },
    createdAt: nowISO()
  };
  d.merchants.push(merchant);
  d.homeConfig[id] = {
    themeColor: '#1677ff',
    slogan: '健康好物 · 优选直供',
    banners: [],
    announcements: [],
    intro: {
      title: shortName || name,
      desc: '专注健康好物供应，为您提供优质服务。',
      tags: ['品质保障'],
      stats: [],
      image: ''
    }
  };
  d.config.merchantPaySwitch[id] = true;
  d.config.freight[id] = merchant.freight;
  d.config.promotions[id] = { threshold: 99, reduce: 5, label: '满 99 减 5' };
  addLog(req, '商户与权限', '新增商户', name, `AppID：${appId}`);
  save();
  res.json({ merchant });
});

router.put('/merchants/:id', requireSuper, (req, res) => {
  const d = db();
  const merchant = d.merchants.find((m) => m.id === req.params.id);
  if (!merchant) return res.status(404).json({ message: '商户不存在' });
  const { name, shortName, subject, contact, phone, settlement, freight } = req.body || {};
  Object.assign(merchant, {
    name: name ?? merchant.name,
    shortName: shortName ?? merchant.shortName,
    subject: subject ?? merchant.subject,
    contact: contact ?? merchant.contact,
    phone: phone ?? merchant.phone
  });
  if (settlement) merchant.settlement = { ...merchant.settlement, ...settlement };
  if (freight) {
    merchant.freight = { ...merchant.freight, ...freight };
    d.config.freight[merchant.id] = merchant.freight;
  }
  addLog(req, '商户与权限', '编辑商户', merchant.name, '更新商户档案与结算信息');
  save();
  res.json({ merchant });
});

router.post('/merchants/:id/status', requireSuper, (req, res) => {
  const d = db();
  const merchant = d.merchants.find((m) => m.id === req.params.id);
  if (!merchant) return res.status(404).json({ message: '商户不存在' });
  merchant.status = req.body?.status === 'disabled' ? 'disabled' : 'active';
  addLog(req, '商户与权限', '变更商户状态', merchant.name, merchant.status === 'active' ? '启用商户' : '停用商户');
  save();
  res.json({ merchant });
});

router.get('/roles', requireSuper, (_req, res) => {
  res.json({ list: db().roles });
});

router.post('/roles', requireSuper, (req, res) => {
  const d = db();
  const { name, desc, permissions, dataScope } = req.body || {};
  if (!name) return res.status(400).json({ message: '角色名称不能为空' });
  const role = {
    id: uid('role'),
    name,
    desc: desc || '',
    permissions: Array.isArray(permissions) ? permissions : [],
    dataScope: dataScope === 'own' ? 'own' : 'all',
    builtIn: false
  };
  d.roles.push(role);
  addLog(req, '商户与权限', '新增角色', name, `数据范围：${role.dataScope === 'all' ? '全部数据' : '本商户数据'}`);
  save();
  res.json({ role });
});

router.put('/roles/:id', requireSuper, (req, res) => {
  const d = db();
  const role = d.roles.find((r) => r.id === req.params.id);
  if (!role) return res.status(404).json({ message: '角色不存在' });
  if (role.builtIn) return res.status(400).json({ message: '内置角色不可修改' });
  const { name, desc, permissions, dataScope } = req.body || {};
  Object.assign(role, {
    name: name ?? role.name,
    desc: desc ?? role.desc,
    permissions: Array.isArray(permissions) ? permissions : role.permissions,
    dataScope: dataScope ?? role.dataScope
  });
  addLog(req, '商户与权限', '编辑角色', role.name, '更新角色菜单与数据权限');
  save();
  res.json({ role });
});

router.delete('/roles/:id', requireSuper, (req, res) => {
  const d = db();
  const role = d.roles.find((r) => r.id === req.params.id);
  if (!role) return res.status(404).json({ message: '角色不存在' });
  if (role.builtIn) return res.status(400).json({ message: '内置角色不可删除' });
  d.roles = d.roles.filter((r) => r.id !== req.params.id);
  addLog(req, '商户与权限', '删除角色', role.name, '删除自定义角色');
  save();
  res.json({ ok: true });
});

router.get('/logs', requireSuper, (req, res) => {
  const d = db();
  const { module = '', keyword = '' } = req.query;
  let list = [...d.logs].sort((a, b) => new Date(b.time) - new Date(a.time));
  if (module) list = list.filter((l) => l.module === module);
  if (keyword)
    list = list.filter(
      (l) =>
        l.operator.includes(keyword) ||
        l.action.includes(keyword) ||
        l.target.includes(keyword) ||
        (l.detail || '').includes(keyword)
    );
  res.json({ list });
});

/* ---------------- 商品中心 ---------------- */
function productView(d, p) {
  return {
    ...p,
    merchantName: merchantName(d, p.merchantId),
    categoryName: d.categories.find((c) => c.id === p.categoryId)?.name || '',
    audit: d.audits.find((a) => a.productId === p.id) || null
  };
}

router.get('/products', (req, res) => {
  const d = db();
  const { merchantId = '', source = '', status = '', channelStatus = '', keyword = '' } = req.query;
  let list = [...d.products];
  const scope = myMerchant(req);
  if (scope) list = list.filter((p) => p.merchantId === scope);
  else if (merchantId) list = list.filter((p) => p.merchantId === merchantId);
  if (source) list = list.filter((p) => p.source === source);
  if (status) list = list.filter((p) => p.status === status);
  if (channelStatus) list = list.filter((p) => p.channelStatus === channelStatus);
  if (keyword) list = list.filter((p) => p.name.includes(keyword));
  list.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  res.json({
    list: list.map((p) => productView(d, p)),
    merchants: d.merchants.map((m) => ({ id: m.id, name: m.name })),
    categories: d.categories
  });
});

router.get('/products/:id', (req, res) => {
  const d = db();
  const p = d.products.find((x) => x.id === req.params.id);
  if (!p || !inScope(req, p.merchantId)) return res.status(404).json({ message: '商品不存在' });
  res.json({ product: productView(d, p) });
});

function createAudit(d, product, merchantId) {
  const audit = {
    id: uid('a'),
    productId: product.id,
    merchantId,
    submittedAt: nowISO(),
    status: 'pending',
    rejectReason: '',
    auditor: '',
    auditedAt: null
  };
  d.audits.unshift(audit);
  return audit;
}

router.post('/products', (req, res) => {
  const d = db();
  const body = req.body || {};
  const scope = myMerchant(req);
  const merchantId = scope || body.merchantId;
  if (!merchantId) return res.status(400).json({ message: '请选择所属商户' });
  if (!body.name || !body.price) return res.status(400).json({ message: '商品名称与价格不能为空' });
  const product = {
    id: uid('p'),
    name: body.name,
    subtitle: body.subtitle || '',
    categoryId: body.categoryId || 'c1',
    merchantId,
    source: 'local',
    price: Number(body.price) || 0,
    originPrice: Number(body.originPrice) || 0,
    stock: Number(body.stock) || 0,
    sales: 0,
    unit: body.unit || '件',
    images: body.images?.length ? body.images : [],
    specs: body.specs?.length ? body.specs : [{ label: '标准装', delta: 0 }],
    description: body.description || '',
    status: body.submit ? 'pending' : 'draft',
    channelStatus: 'off',
    version: 1,
    mirrorVersion: '',
    mirrorRefId: null,
    createdAt: nowISO()
  };
  d.products.unshift(product);
  if (body.submit) createAudit(d, product, merchantId);
  addLog(req, '商品中心', body.submit ? '新增并提交审核' : '新增本地商品', product.name, `商户：${merchantName(d, merchantId)}`);
  save();
  res.json({ product: productView(d, product) });
});

router.put('/products/:id', (req, res) => {
  const d = db();
  const product = d.products.find((p) => p.id === req.params.id);
  if (!product || !inScope(req, product.merchantId)) return res.status(404).json({ message: '商品不存在' });
  if (product.source === 'zhongbing') {
    return res.status(400).json({ message: '中兵镜像商品只读，如需修改请使用「另存本地版本」' });
  }
  const body = req.body || {};
  const fields = ['name', 'subtitle', 'categoryId', 'unit', 'description', 'channelStatus'];
  fields.forEach((f) => {
    if (body[f] !== undefined) product[f] = body[f];
  });
  ['price', 'originPrice', 'stock'].forEach((f) => {
    if (body[f] !== undefined) product[f] = Number(body[f]) || 0;
  });
  if (body.images) product.images = body.images;
  if (body.specs) product.specs = body.specs;
  product.version = (product.version || 1) + 1;
  if (body.submit) {
    product.status = 'pending';
    createAudit(d, product, product.merchantId);
  }
  addLog(req, '商品中心', body.submit ? '更新并提交审核' : '更新商品', product.name, `版本号 v${product.version}`);
  save();
  res.json({ product: productView(d, product) });
});

router.post('/products/batch-status', (req, res) => {
  const d = db();
  const { ids = [], channelStatus } = req.body || {};
  if (!['on', 'off'].includes(channelStatus)) return res.status(400).json({ message: '批量操作类型错误' });
  let changed = 0;
  let skipped = 0;
  ids.forEach((id) => {
    const p = d.products.find((x) => x.id === id);
    if (!p || !inScope(req, p.merchantId)) {
      skipped += 1;
      return;
    }
    if (channelStatus === 'on' && p.status !== 'approved') {
      skipped += 1;
      return;
    }
    p.channelStatus = channelStatus;
    changed += 1;
  });
  addLog(req, '商品中心', channelStatus === 'on' ? '批量上架' : '批量下架', `${changed} 条商品`, `跳过 ${skipped} 条不符合条件商品`);
  save();
  res.json({ changed, skipped });
});

router.post('/products/:id/clone', (req, res) => {
  const d = db();
  const source = d.products.find((p) => p.id === req.params.id);
  if (!source || !inScope(req, source.merchantId)) return res.status(404).json({ message: '商品不存在' });
  if (source.source !== 'zhongbing') return res.status(400).json({ message: '仅中兵镜像商品支持另存本地版本' });
  const copy = {
    ...source,
    id: uid('p'),
    source: 'local',
    mirrorRefId: source.id,
    mirrorVersion: source.mirrorVersion,
    version: 1,
    status: 'pending',
    channelStatus: 'off',
    sales: 0,
    createdAt: nowISO()
  };
  d.products.unshift(copy);
  createAudit(d, copy, copy.merchantId);
  addLog(req, '商品中心', '镜像另存本地版本', source.name, '生成本地版本并提交平台审核');
  save();
  res.json({ product: productView(d, copy) });
});

/* ---------------- 商品审核 ---------------- */
router.get('/audits', (req, res) => {
  const d = db();
  const { status = 'pending', merchantId = '', keyword = '' } = req.query;
  let list = [...d.audits];
  const scope = myMerchant(req);
  if (scope) list = list.filter((a) => a.merchantId === scope);
  else if (merchantId) list = list.filter((a) => a.merchantId === merchantId);
  if (status && status !== 'all') list = list.filter((a) => a.status === status);
  let rows = list.map((a) => {
    const product = d.products.find((p) => p.id === a.productId);
    const pendingHours =
      a.status === 'pending' ? (Date.now() - new Date(a.submittedAt).getTime()) / 3600000 : 0;
    return {
      ...a,
      product: product || null,
      merchantName: merchantName(d, a.merchantId),
      pendingHours: Math.round(pendingHours * 10) / 10,
      overdue: pendingHours >= 24
    };
  });
  if (keyword)
    rows = rows.filter((r) => (r.product?.name || '').includes(keyword) || r.merchantName.includes(keyword));
  rows.sort((a, b) => {
    if (a.status === 'pending' && b.status !== 'pending') return -1;
    if (b.status === 'pending' && a.status !== 'pending') return 1;
    return new Date(b.submittedAt) - new Date(a.submittedAt);
  });
  res.json({ list: rows });
});

router.get('/audits/:id/diff', (req, res) => {
  const d = db();
  const audit = d.audits.find((a) => a.id === req.params.id);
  if (!audit || !inScope(req, audit.merchantId)) return res.status(404).json({ message: '审核记录不存在' });
  const local = d.products.find((p) => p.id === audit.productId);
  const mirror = local?.mirrorRefId ? d.products.find((p) => p.id === local.mirrorRefId) : null;
  if (!mergeCheck(local, mirror)) {
    return res.json({ local, mirror: null, diffs: [] });
  }
  const map = [
    ['name', '商品名称'],
    ['price', '销售价'],
    ['stock', '库存'],
    ['unit', '单位'],
    ['subtitle', '副标题'],
    ['description', '商品描述']
  ];
  const diffs = map.map(([field, label]) => ({
    field,
    label,
    zb: mirror[field],
    local: local[field],
    same: String(mirror[field] ?? '') === String(local[field] ?? '')
  }));
  diffs.push({
    field: 'images',
    label: '主图数量',
    zb: mirror.images?.length || 0,
    local: local.images?.length || 0,
    same: (mirror.images?.length || 0) === (local.images?.length || 0)
  });
  diffs.push({
    field: 'channelStatus',
    label: '渠道状态',
    zb: mirror.channelStatus === 'on' ? '上架' : '下架',
    local: local.channelStatus === 'on' ? '上架' : '下架',
    same: mirror.channelStatus === local.channelStatus
  });
  res.json({ local, mirror, diffs });
});

function mergeCheck(local, mirror) {
  return !!(local && mirror);
}

function auditAction(req, res, action) {
  const d = db();
  const audit = d.audits.find((a) => a.id === req.params.id);
  if (!audit || !inScope(req, audit.merchantId)) return res.status(404).json({ message: '审核记录不存在' });
  if (audit.status !== 'pending') return res.status(400).json({ message: '该审核记录已处理' });
  const product = d.products.find((p) => p.id === audit.productId);
  if (!product) return res.status(404).json({ message: '商品不存在' });
  if (action === 'reject') {
    const reason = String(req.body?.reason || '').trim();
    if (!reason) return res.status(400).json({ message: '请填写驳回原因' });
    audit.rejectReason = reason;
    product.status = 'rejected';
    product.channelStatus = 'off';
  } else {
    product.status = 'approved';
    product.channelStatus = 'on';
  }
  audit.status = action === 'reject' ? 'rejected' : 'approved';
  audit.auditor = req.user.role === 'super' ? '平台超管' : '供应商运营';
  audit.auditedAt = nowISO();
  addLog(
    req,
    '商品审核',
    action === 'reject' ? '审核驳回' : '审核通过',
    product.name,
    action === 'reject' ? `驳回原因：${audit.rejectReason}` : '商品已通过审核并上架'
  );
  save();
  return product;
}

router.post('/audits/:id/approve', (req, res) => {
  const product = auditAction(req, res, 'approve');
  if (!product) return;
  res.json({ ok: true });
});

router.post('/audits/:id/reject', (req, res) => {
  const product = auditAction(req, res, 'reject');
  if (!product) return;
  res.json({ ok: true });
});

router.post('/audits/batch', (req, res) => {
  const d = db();
  const { ids = [], action, reason = '' } = req.body || {};
  if (!['approve', 'reject'].includes(action)) return res.status(400).json({ message: '操作类型错误' });
  if (action === 'reject' && !String(reason).trim()) return res.status(400).json({ message: '请填写驳回原因' });
  let changed = 0;
  ids.forEach((id) => {
    const audit = d.audits.find((a) => a.id === id);
    if (!audit || audit.status !== 'pending' || !inScope(req, audit.merchantId)) return;
    const product = d.products.find((p) => p.id === audit.productId);
    if (!product) return;
    audit.status = action === 'approve' ? 'approved' : 'rejected';
    audit.rejectReason = action === 'reject' ? reason : '';
    audit.auditor = req.user.role === 'super' ? '平台超管' : '供应商运营';
    audit.auditedAt = nowISO();
    product.status = action === 'approve' ? 'approved' : 'rejected';
    product.channelStatus = action === 'approve' ? 'on' : 'off';
    changed += 1;
  });
  addLog(req, '商品审核', action === 'approve' ? '批量审核通过' : '批量审核驳回', `${changed} 条商品`, reason);
  save();
  res.json({ changed });
});

/* ---------------- 订单与售后 ---------------- */
function orderView(d, o) {
  return {
    ...o,
    merchantName: merchantName(d, o.merchantId),
    buyerName: d.shopUsers.find((u) => u.id === o.userId)?.nickname || '-',
    refund: o.refundId ? d.refunds.find((r) => r.id === o.refundId) : null,
    channelLabel: o.payChannel === 'zhongbing' ? '中兵收银' : o.payChannel === 'wxpay' ? '微信支付' : '未支付'
  };
}

router.get('/orders/export', (req, res) => {
  const d = db();
  const { merchantId = '', status = '', channel = '', keyword = '' } = req.query;
  let list = [...d.orders];
  const scope = myMerchant(req);
  if (scope) list = list.filter((o) => o.merchantId === scope);
  else if (merchantId) list = list.filter((o) => o.merchantId === merchantId);
  if (status && status !== 'all') list = list.filter((o) => o.status === status);
  if (channel) list = list.filter((o) => o.payChannel === channel);
  if (keyword)
    list = list.filter(
      (o) => o.orderNo.includes(keyword) || o.address.name.includes(keyword) || o.address.phone.includes(keyword)
    );
  const statusMap = {
    pending_pay: '待付款',
    pending_ship: '待发货',
    pending_receive: '待收货',
    completed: '已完成',
    cancelled: '已取消',
    refunding: '退款中',
    refunded: '已退款'
  };
  const esc = (v) => `"${String(v ?? '').replaceAll('"', '""')}"`;
  const rows = [
    ['订单号', '商户', '支付通道', '订单状态', '商品件数', '实付金额', '下单时间', '收货人', '联系电话', '收货地址'].map(esc).join(',')
  ];
  list.forEach((o) => {
    rows.push(
      [
        o.orderNo,
        merchantName(d, o.merchantId),
        o.payChannel === 'zhongbing' ? '中兵收银' : o.payChannel === 'wxpay' ? '微信支付' : '未支付',
        statusMap[o.status] || o.status,
        o.items.reduce((s, i) => s + i.qty, 0),
        o.payAmount.toFixed(2),
        new Date(o.createdAt).toLocaleString('zh-CN'),
        o.address.name,
        o.address.phone,
        `${o.address.region} ${o.address.detail}`
      ]
        .map(esc)
        .join(',')
    );
  });
  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', `attachment; filename="orders-${dateKey(0)}.csv"`);
  res.send('\uFEFF' + rows.join('\r\n'));
});

router.get('/orders', (req, res) => {
  const d = db();
  const { merchantId = '', status = '', channel = '', keyword = '', start = '', end = '' } = req.query;
  let list = [...d.orders];
  const scope = myMerchant(req);
  if (scope) list = list.filter((o) => o.merchantId === scope);
  else if (merchantId) list = list.filter((o) => o.merchantId === merchantId);
  if (status && status !== 'all') list = list.filter((o) => o.status === status);
  if (channel) list = list.filter((o) => o.payChannel === channel);
  if (keyword)
    list = list.filter(
      (o) => o.orderNo.includes(keyword) || o.address.name.includes(keyword) || o.address.phone.includes(keyword)
    );
  if (start) list = list.filter((o) => new Date(o.createdAt) >= new Date(start));
  if (end) list = list.filter((o) => new Date(o.createdAt) <= new Date(`${end}T23:59:59`));
  list.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  res.json({
    list: list.map((o) => orderView(d, o)),
    merchants: d.merchants.map((m) => ({ id: m.id, name: m.name })),
    summary: {
      total: list.length,
      amount: money(list.reduce((s, o) => s + (o.payChannel ? o.payAmount : 0), 0))
    }
  });
});

router.get('/orders/:id', (req, res) => {
  const d = db();
  const o = d.orders.find((x) => x.id === req.params.id);
  if (!o || !inScope(req, o.merchantId)) return res.status(404).json({ message: '订单不存在' });
  res.json({ order: orderView(d, o) });
});

router.post('/orders/:id/ship', (req, res) => {
  const d = db();
  const order = d.orders.find((o) => o.id === req.params.id);
  if (!order || !inScope(req, order.merchantId)) return res.status(404).json({ message: '订单不存在' });
  if (order.status !== 'pending_ship') return res.status(400).json({ message: '仅待发货订单可发货' });
  const { company, no } = req.body || {};
  if (!company || !no) return res.status(400).json({ message: '请填写物流公司与运单号' });
  order.logistics = {
    company,
    no,
    tracks: [{ time: nowISO(), desc: `【${company}】商家已发货，运单号 ${no}` }]
  };
  order.status = 'pending_receive';
  order.shippedAt = nowISO();
  addLog(req, '订单售后', '订单发货', order.orderNo, `${company} ${no}`);
  save();
  res.json({ order: orderView(d, order) });
});

router.post('/orders/:id/refund', (req, res) => {
  const d = db();
  const order = d.orders.find((o) => o.id === req.params.id);
  if (!order || !inScope(req, order.merchantId)) return res.status(404).json({ message: '订单不存在' });
  if (!['pending_ship', 'pending_receive', 'completed'].includes(order.status)) {
    return res.status(400).json({ message: '当前订单状态不支持发起退款' });
  }
  if (order.refundId && d.refunds.find((r) => r.id === order.refundId)?.status === 'pending') {
    return res.status(400).json({ message: '该订单已有处理中的退款申请' });
  }
  const reason = String(req.body?.reason || '').trim() || '平台发起退款';
  const amount = money(Number(req.body?.amount) || order.payAmount);
  if (amount <= 0 || amount > order.payAmount) return res.status(400).json({ message: '退款金额不合法' });
  const refund = {
    id: uid('r'),
    orderId: order.id,
    orderNo: order.orderNo,
    merchantId: order.merchantId,
    userId: order.userId,
    amount,
    reason,
    type: '仅退款',
    status: 'pending',
    createdAt: nowISO(),
    handledAt: null,
    remark: '',
    source: 'platform',
    timeline: [{ time: nowISO(), text: '平台发起退款，等待审核处理' }]
  };
  d.refunds.unshift(refund);
  order.refundId = refund.id;
  order.status = 'refunding';
  addLog(req, '订单售后', '发起退款', order.orderNo, `退款金额 ¥${amount.toFixed(2)}，原因：${reason}`);
  save();
  res.json({ refund, order: orderView(d, order) });
});

router.get('/refunds', (req, res) => {
  const d = db();
  const { status = '', merchantId = '' } = req.query;
  let list = [...d.refunds];
  const scope = myMerchant(req);
  if (scope) list = list.filter((r) => r.merchantId === scope);
  else if (merchantId) list = list.filter((r) => r.merchantId === merchantId);
  if (status && status !== 'all') list = list.filter((r) => r.status === status);
  list.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  res.json({
    list: list.map((r) => {
      const order = d.orders.find((o) => o.id === r.orderId);
      return {
        ...r,
        merchantName: merchantName(d, r.merchantId),
        buyerName: d.shopUsers.find((u) => u.id === r.userId)?.nickname || '-',
        order: order || null
      };
    })
  });
});

router.post('/refunds/:id/handle', (req, res) => {
  const d = db();
  const refund = d.refunds.find((r) => r.id === req.params.id);
  if (!refund || !inScope(req, refund.merchantId)) return res.status(404).json({ message: '退款单不存在' });
  if (refund.status !== 'pending') return res.status(400).json({ message: '该退款单已处理' });
  const { action, remark = '' } = req.body || {};
  if (!['approve', 'reject'].includes(action)) return res.status(400).json({ message: '操作类型错误' });
  const order = d.orders.find((o) => o.id === refund.orderId);
  refund.status = action === 'approve' ? 'done' : 'rejected';
  refund.remark = remark;
  refund.handledAt = nowISO();
  refund.timeline.push({
    time: nowISO(),
    text: action === 'approve' ? '审核通过，退款已原路退回' : `审核驳回：${remark || '不符合退款条件'}`
  });
  if (order) {
    if (action === 'approve') {
      order.status = 'refunded';
    } else {
      order.status = order.finishedAt ? 'completed' : order.shippedAt ? 'pending_receive' : 'pending_ship';
    }
  }
  addLog(
    req,
    '订单售后',
    action === 'approve' ? '退款审核通过' : '退款审核驳回',
    refund.orderNo,
    `金额 ¥${refund.amount.toFixed(2)}${remark ? '，备注：' + remark : ''}`
  );
  save();
  res.json({ refund });
});

/* ---------------- 对账与报表 ---------------- */
function recView(d, r) {
  return { ...r, merchantName: merchantName(d, r.merchantId) };
}

router.get('/reports/overview', (req, res) => {
  const d = db();
  const scope = myMerchant(req);
  const recs = d.reconciliation.filter((r) => !scope || r.merchantId === scope);
  const todayRecs = recs.filter((r) => r.date === dateKey(0));
  const orderList = d.orders.filter((o) => !scope || o.merchantId === scope);
  const refundList = d.refunds.filter((r) => !scope || r.merchantId === scope);
  const pendingAudits = d.audits.filter((a) => a.status === 'pending' && (!scope || a.merchantId === scope));
  const diffTickets = recs.filter((r) => r.status === 'diff' && (!r.ticket || r.ticket.status !== 'closed'));

  const trend = [];
  for (let day = 6; day >= 0; day--) {
    const date = dateKey(day);
    const dayRecs = recs.filter((r) => r.date === date);
    trend.push({
      date,
      sales: money(dayRecs.reduce((s, r) => s + r.payAmount, 0)),
      orders: dayRecs.reduce((s, r) => s + r.orderCount, 0)
    });
  }

  const hotMap = {};
  orderList.forEach((o) => {
    o.items.forEach((i) => {
      if (!hotMap[i.productId]) hotMap[i.productId] = { productId: i.productId, name: i.name, qty: 0, amount: 0 };
      hotMap[i.productId].qty += i.qty;
      hotMap[i.productId].amount += i.price * i.qty;
    });
  });
  const hotProducts = Object.values(hotMap)
    .sort((a, b) => b.qty - a.qty)
    .slice(0, 5)
    .map((h) => ({ ...h, amount: money(h.amount) }));

  const merchantRank = d.merchants
    .filter((m) => !scope || m.id === scope)
    .map((m) => {
      const mRecs = d.reconciliation.filter((r) => r.merchantId === m.id);
      return {
        merchantId: m.id,
        name: m.shortName,
        sales: money(mRecs.reduce((s, r) => s + r.payAmount, 0)),
        orders: mRecs.reduce((s, r) => s + r.orderCount, 0)
      };
    })
    .sort((a, b) => b.sales - a.sales);

  const channelSplit = ['zhongbing', 'wxpay'].map((ch) => ({
    channel: ch,
    label: ch === 'zhongbing' ? '中兵收银' : '微信支付',
    amount: money(recs.filter((r) => r.channel === ch).reduce((s, r) => s + r.payAmount, 0)),
    orders: recs.filter((r) => r.channel === ch).reduce((s, r) => s + r.orderCount, 0)
  }));

  const recentOrders = [...orderList]
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, 6)
    .map((o) => orderView(d, o));

  res.json({
    cards: {
      todaySales: money(todayRecs.reduce((s, r) => s + r.payAmount, 0)),
      todayOrders: todayRecs.reduce((s, r) => s + r.orderCount, 0),
      pendingAudits: pendingAudits.length,
      overdueAudits: pendingAudits.filter(
        (a) => Date.now() - new Date(a.submittedAt).getTime() >= 24 * 3600 * 1000
      ).length,
      diffTickets: diffTickets.length,
      refundPending: refundList.filter((r) => r.status === 'pending').length,
      refundTotal: money(refundList.reduce((s, r) => s + r.amount, 0)),
      productCount: d.products.filter((p) => !scope || p.merchantId === scope).length,
      merchantCount: d.merchants.length,
      syncRate: (() => {
        const stats = d.syncStats;
        const total = stats.reduce((s, x) => s + x.total, 0);
        const success = stats.reduce((s, x) => s + x.success, 0);
        return total ? Math.round((success / total) * 1000) / 10 : 0;
      })()
    },
    trend,
    hotProducts,
    merchantRank,
    channelSplit,
    recentOrders
  });
});

router.get('/reconciliation', (req, res) => {
  const d = db();
  const { date = '', status = '', merchantId = '' } = req.query;
  const scope = myMerchant(req);
  let list = [...d.reconciliation];
  if (scope) list = list.filter((r) => r.merchantId === scope);
  else if (merchantId) list = list.filter((r) => r.merchantId === merchantId);
  if (date) list = list.filter((r) => r.date === date);
  if (status && status !== 'all') list = list.filter((r) => r.status === status);
  list.sort((a, b) => (a.date === b.date ? a.merchantId.localeCompare(b.merchantId) : b.date.localeCompare(a.date)));
  res.json({
    list: list.map((r) => recView(d, r)),
    summary: {
      orderAmount: money(list.reduce((s, r) => s + r.orderAmount, 0)),
      payAmount: money(list.reduce((s, r) => s + r.payAmount, 0)),
      diff: money(list.reduce((s, r) => s + r.diff, 0)),
      diffCount: list.filter((r) => r.status === 'diff').length
    }
  });
});

router.post('/reconciliation/generate', (req, res) => {
  const d = db();
  const date = req.body?.date || dateKey(0);
  if (d.reconciliation.some((r) => r.date === date)) {
    return res.status(400).json({ message: `${date} 的对账单已生成` });
  }
  let count = 0;
  d.merchants.forEach((m, mi) => {
    ['zhongbing', 'wxpay'].forEach((channel, ci) => {
      const orderCount = 15 + mi * 6 + ci * 4;
      const orderAmount = money(1200 + mi * 900 + ci * 520 + orderCount * 36.5);
      d.reconciliation.push({
        id: uid('rec'),
        date,
        merchantId: m.id,
        channel,
        orderCount,
        orderAmount,
        payAmount: orderAmount,
        diff: 0,
        status: 'matched',
        ticket: null,
        createdAt: nowISO()
      });
      count += 1;
    });
  });
  addLog(req, '对账与报表', '生成日账单', date, `生成 ${count} 条对账记录`);
  save();
  res.json({ count });
});

router.post('/reconciliation/:id/assign', (req, res) => {
  const d = db();
  const rec = d.reconciliation.find((r) => r.id === req.params.id);
  if (!rec || !inScope(req, rec.merchantId)) return res.status(404).json({ message: '对账记录不存在' });
  const assignee = String(req.body?.assignee || '').trim();
  if (!assignee) return res.status(400).json({ message: '请选择处理人' });
  rec.ticket = { ...(rec.ticket || { id: uid('tk') }), assignee, status: 'processing', note: req.body?.note || '' };
  addLog(req, '对账与报表', '差异工单指派', `${rec.date} ${merchantName(d, rec.merchantId)}`, `指派给 ${assignee}`);
  save();
  res.json({ record: recView(d, rec) });
});

router.post('/reconciliation/:id/resolve', (req, res) => {
  const d = db();
  const rec = d.reconciliation.find((r) => r.id === req.params.id);
  if (!rec || !inScope(req, rec.merchantId)) return res.status(404).json({ message: '对账记录不存在' });
  rec.ticket = { ...(rec.ticket || { id: uid('tk'), assignee: '' }), status: 'closed', note: req.body?.note || '已核对处理' };
  addLog(req, '对账与报表', '差异工单关闭', `${rec.date} ${merchantName(d, rec.merchantId)}`, rec.ticket.note);
  save();
  res.json({ record: recView(d, rec) });
});

router.get('/reports/sync', (_req, res) => {
  const d = db();
  const stats = [...d.syncStats].sort((a, b) => b.date.localeCompare(a.date));
  const total = stats.reduce((s, x) => s + x.total, 0);
  const success = stats.reduce((s, x) => s + x.success, 0);
  const fail = stats.reduce((s, x) => s + x.fail, 0);
  res.json({
    stats,
    summary: {
      total,
      success,
      fail,
      rate: total ? Math.round((success / total) * 1000) / 10 : 0
    }
  });
});

/* ---------------- 系统配置 ---------------- */
router.get('/config', requireSuper, (_req, res) => {
  const d = db();
  res.json({
    config: d.config,
    merchants: d.merchants.map((m) => ({ id: m.id, name: m.shortName })),
    logs: [...d.configLogs].sort((a, b) => new Date(b.time) - new Date(a.time))
  });
});

router.put('/config', requireSuper, (req, res) => {
  const d = db();
  const patch = req.body?.config || {};
  const summary = req.body?.summary || '更新系统配置';
  const before = {};
  const after = {};
  Object.keys(patch).forEach((key) => {
    before[key] = JSON.parse(JSON.stringify(d.config[key] ?? null));
    after[key] = JSON.parse(JSON.stringify(patch[key]));
    d.config[key] = patch[key];
  });
  d.configLogs.unshift({
    id: uid('cl'),
    module: summary.includes('同步') ? '商品同步' : summary.includes('支付') ? '支付路由' : '系统配置',
    operator: '平台超管',
    time: nowISO(),
    summary,
    before,
    after
  });
  addLog(req, '系统配置', '更新配置', '系统配置', summary);
  save();
  res.json({ config: d.config });
});

router.post('/config/rollback/:id', requireSuper, (req, res) => {
  const d = db();
  const log = d.configLogs.find((l) => l.id === req.params.id);
  if (!log) return res.status(404).json({ message: '配置记录不存在' });
  const applied = {};
  Object.keys(log.before || {}).forEach((key) => {
    applied[key] = JSON.parse(JSON.stringify(log.before[key]));
    d.config[key] = log.before[key];
  });
  d.configLogs.unshift({
    id: uid('cl'),
    module: log.module,
    operator: '平台超管',
    time: nowISO(),
    summary: `回滚配置：${log.summary}`,
    before: JSON.parse(JSON.stringify(log.after || {})),
    after: applied
  });
  addLog(req, '系统配置', '配置回滚', log.summary, '已恢复至变更前状态');
  save();
  res.json({ config: d.config });
});

/* ---------------- 模板与授权 ---------------- */
router.get('/templates', (_req, res) => {
  const d = db();
  res.json({
    list: [...d.templates].sort((a, b) => (b.version > a.version ? 1 : -1)),
    authorization: d.authorization
  });
});

router.get('/authorization', (_req, res) => {
  res.json({ authorization: db().authorization });
});

router.post('/templates/release', requireSuper, (req, res) => {
  const d = db();
  const { version, remark = '' } = req.body || {};
  if (!version) return res.status(400).json({ message: '请填写模板版本号' });
  if (d.templates.some((t) => t.version === version)) return res.status(400).json({ message: '版本号已存在' });
  d.templates.forEach((t) => {
    t.isCurrent = false;
    t.status = t.status === 'draft' ? 'draft' : 'released';
  });
  const template = {
    id: uid('t'),
    version,
    status: 'released',
    releasedAt: nowISO(),
    operator: '平台超管',
    remark,
    isCurrent: true
  };
  d.templates.push(template);
  d.authorization.templateId = template.id;
  d.authorization.templateVersion = version;
  addLog(req, '模板与授权', '模板发版', `小程序模板 ${version}`, remark || '发布新模板版本');
  save();
  res.json({ template });
});

router.post('/templates/:id/rollback', requireSuper, (req, res) => {
  const d = db();
  const target = d.templates.find((t) => t.id === req.params.id);
  if (!target) return res.status(404).json({ message: '模板版本不存在' });
  if (target.isCurrent) return res.status(400).json({ message: '该版本已是当前版本' });
  d.templates.forEach((t) => {
    if (t.isCurrent) {
      t.isCurrent = false;
      if (t.status === 'released') {
        t.status = 'rolled_back';
        t.rolledBackAt = nowISO();
      }
    }
  });
  target.status = 'released';
  target.isCurrent = true;
  target.rolledBackAt = null;
  d.authorization.templateId = target.id;
  d.authorization.templateVersion = target.version;
  addLog(req, '模板与授权', '模板回退', `小程序模板 ${target.version}`, '回退至指定历史版本');
  save();
  res.json({ template: target });
});

router.post('/authorization/refresh', requireSuper, (req, res) => {
  const d = db();
  d.authorization.verifiedAt = nowISO();
  d.authorization.expiresAt = new Date(Date.now() + 365 * 24 * 3600 * 1000).toISOString();
  d.authorization.status = 'authorized';
  addLog(req, '模板与授权', '刷新授权', '微信服务商授权', '授权状态校验通过，有效期已顺延');
  save();
  res.json({ authorization: d.authorization });
});

export default router;
