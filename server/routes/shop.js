import { Router } from 'express';
import { db, save, nextSeq } from '../db.js';
import { nowISO, uid, money, dateKey } from '../utils.js';
import { attachUser, requireShopUser } from '../auth.js';

const router = Router();

const findMerchant = (d, appId) => d.merchants.find((m) => m.appId === appId);
const findProduct = (d, id) => d.products.find((p) => p.id === id);

function productPublicView(d, p) {
  const category = d.categories.find((c) => c.id === p.categoryId);
  const merchant = d.merchants.find((m) => m.id === p.merchantId);
  return {
    ...p,
    categoryName: category ? category.name : '',
    merchantName: merchant ? merchant.shortName : '',
    merchantAppId: merchant ? merchant.appId : ''
  };
}

function specPrice(p, specLabel) {
  const spec = (p.specs || []).find((s) => s.label === specLabel);
  if (!spec) return null;
  return money(p.price + (spec.delta || 0));
}

function settle(d, merchant, goodsAmount) {
  const promotion = d.config.promotions[merchant.id] || null;
  const discount = promotion && goodsAmount >= promotion.threshold ? promotion.reduce : 0;
  const freightRule = merchant.freight || { base: 0, freeOver: 0 };
  const freight = goodsAmount >= freightRule.freeOver ? 0 : freightRule.base;
  return {
    discount: money(discount),
    freight: money(freight),
    payAmount: money(goodsAmount + freight - discount),
    promotion
  };
}

function cartView(d, userId, merchantId, appId) {
  const merchant = merchantId
    ? d.merchants.find((m) => m.id === merchantId)
    : findMerchant(d, appId);
  if (!merchant) return null;
  const items = d.carts
    .filter((c) => c.userId === userId && c.merchantId === merchant.id)
    .map((c) => {
      const p = findProduct(d, c.productId);
      const valid =
        p && p.status === 'approved' && p.channelStatus === 'on' && !!specPrice(p, c.spec);
      const price = p && specPrice(p, c.spec);
      return {
        id: c.id,
        cartId: c.id,
        productId: c.productId,
        merchantId: c.merchantId,
        spec: c.spec,
        qty: c.qty,
        name: p ? p.name : '商品已下架',
        image: p ? p.images?.[0] : '',
        price: price || 0,
        stock: p ? p.stock : 0,
        valid,
        enough: p ? p.stock >= c.qty : false,
        invalidReason: !p
          ? '商品不存在'
          : p.status !== 'approved'
          ? '商品未通过审核'
          : p.channelStatus !== 'on'
          ? '商品已下架'
          : !price
          ? '规格已失效'
          : ''
      };
    });
  const validItems = items.filter((i) => i.valid && i.enough);
  const goodsAmount = money(validItems.reduce((s, i) => s + i.price * i.qty, 0));
  const totals = settle(d, merchant, goodsAmount);
  return {
    items,
    count: items.reduce((s, i) => s + i.qty, 0),
    goodsAmount,
    ...totals
  };
}

router.get('/merchants', (_req, res) => {
  const d = db();
  const list = d.merchants
    .filter((m) => m.status === 'active')
    .map((m) => {
      const home = d.homeConfig[m.id] || {};
      return {
        id: m.id,
        name: m.name,
        shortName: m.shortName,
        appId: m.appId,
        theme: m.theme,
        slogan: home.slogan || '',
        intro: home.intro
          ? { title: home.intro.title, desc: home.intro.desc }
          : { title: m.name, desc: '' },
        banner: home.banners?.[0]?.image || ''
      };
    });
  res.json({ list });
});

router.get('/home', (req, res) => {
  const d = db();
  const merchant = findMerchant(d, req.query.appId);
  if (!merchant) return res.status(404).json({ message: '未识别到所属供应商' });
  const home = d.homeConfig[merchant.id];
  const recommendProducts = d.products
    .filter(
      (p) => p.merchantId === merchant.id && p.status === 'approved' && p.channelStatus === 'on'
    )
    .sort((a, b) => (b.sales || 0) - (a.sales || 0))
    .slice(0, 6)
    .map((p) => productPublicView(d, p));
  res.json({
    merchant,
    homeConfig: home,
    categories: d.categories,
    recommendProducts,
    announcements: home?.announcements || [],
    promotion: d.config.promotions[merchant.id] || null,
    freightRule: merchant.freight,
    payChannels: {
      zhongbing: !!(d.config.zbPayEnabled && d.config.merchantPaySwitch[merchant.id] !== false),
      wxpay: true
    }
  });
});

router.get('/products', (req, res) => {
  const d = db();
  const merchant = findMerchant(d, req.query.appId);
  if (!merchant) return res.status(404).json({ message: '未识别到所属供应商' });
  const { keyword = '', categoryId = '', minPrice = '', maxPrice = '', sort = 'default' } = req.query;
  let list = d.products.filter(
    (p) => p.merchantId === merchant.id && p.status === 'approved' && p.channelStatus === 'on'
  );
  if (categoryId) list = list.filter((p) => p.categoryId === categoryId);
  if (keyword) list = list.filter((p) => p.name.includes(keyword) || (p.subtitle || '').includes(keyword));
  if (minPrice !== '') list = list.filter((p) => p.price >= Number(minPrice));
  if (maxPrice !== '') list = list.filter((p) => p.price <= Number(maxPrice));
  if (sort === 'sales') list = list.sort((a, b) => (b.sales || 0) - (a.sales || 0));
  else if (sort === 'priceAsc') list = list.sort((a, b) => a.price - b.price);
  else if (sort === 'priceDesc') list = list.sort((a, b) => b.price - a.price);
  res.json({ list: list.map((p) => productPublicView(d, p)), categories: d.categories });
});

router.get('/products/:id', (req, res) => {
  const d = db();
  const p = findProduct(d, req.params.id);
  if (!p || p.status !== 'approved' || p.channelStatus !== 'on') {
    return res.status(404).json({ message: '商品不存在或已下架' });
  }
  res.json({ product: productPublicView(d, p) });
});

router.get('/freight', (req, res) => {
  const d = db();
  const merchant =
    d.merchants.find((m) => m.id === req.query.merchantId) || findMerchant(d, req.query.appId);
  if (!merchant) return res.status(404).json({ message: '商户不存在' });
  const goodsAmount = Number(req.query.goodsAmount || 0);
  res.json(settle(d, merchant, goodsAmount));
});

/* ---------------- 需要登录（微信授权） ---------------- */
router.use(attachUser, requireShopUser);

function currentUser(req) {
  const d = db();
  return d.shopUsers.find((u) => u.id === req.user.uid);
}

router.get('/cart', (req, res) => {
  const d = db();
  const result = cartView(d, req.user.uid, null, req.query.appId);
  if (!result) return res.status(400).json({ message: '缺少 appId' });
  res.json(result);
});

router.post('/cart', (req, res) => {
  const d = db();
  const user = currentUser(req);
  const { productId, spec, qty = 1 } = req.body || {};
  const p = findProduct(d, productId);
  if (!p) return res.status(404).json({ message: '商品不存在' });
  if (p.merchantId !== user.merchantId) return res.status(400).json({ message: '该商品不属于当前供应商' });
  if (p.status !== 'approved' || p.channelStatus !== 'on') return res.status(400).json({ message: '商品已下架' });
  const price = specPrice(p, spec || (p.specs?.[0]?.label ?? ''));
  if (price === null) return res.status(400).json({ message: '请选择有效规格' });
  if (p.stock <= 0) return res.status(400).json({ message: '该商品已售罄' });
  const label = spec || p.specs[0].label;
  const exist = d.carts.find(
    (c) => c.userId === user.id && c.productId === p.id && c.spec === label
  );
  const addQty = Math.max(1, Number(qty) || 1);
  if (exist) {
    exist.qty = Math.min(p.stock, exist.qty + addQty);
  } else {
    d.carts.push({
      id: uid('cart'),
      userId: user.id,
      merchantId: p.merchantId,
      productId: p.id,
      spec: label,
      qty: Math.min(p.stock, addQty),
      createdAt: nowISO()
    });
  }
  save();
  res.json(cartView(d, user.id, null, p.merchantId ? d.merchants.find((m) => m.id === p.merchantId).appId : undefined));
});

router.patch('/cart/:id', (req, res) => {
  const d = db();
  const item = d.carts.find((c) => c.id === req.params.id && c.userId === req.user.uid);
  if (!item) return res.status(404).json({ message: '购物车商品不存在' });
  const p = findProduct(d, item.productId);
  const qty = Number(req.body?.qty);
  if (!qty || qty < 1) return res.status(400).json({ message: '数量不能小于 1' });
  if (p && qty > p.stock) return res.status(400).json({ message: `库存不足，仅剩 ${p.stock} 件` });
  item.qty = qty;
  save();
  res.json({ ok: true });
});

router.delete('/cart/:id', (req, res) => {
  const d = db();
  const idx = d.carts.findIndex((c) => c.id === req.params.id && c.userId === req.user.uid);
  if (idx >= 0) d.carts.splice(idx, 1);
  save();
  res.json({ ok: true });
});

router.delete('/cart', (req, res) => {
  const d = db();
  const ids = Array.isArray(req.body?.ids) ? req.body.ids : [];
  d.carts = d.carts.filter(
    (c) => c.userId !== req.user.uid || (ids.length > 0 && !ids.includes(c.id))
  );
  save();
  res.json({ ok: true });
});

/* 地址 */
router.get('/addresses', (req, res) => {
  const d = db();
  res.json({ list: d.addresses.filter((a) => a.userId === req.user.uid) });
});

router.post('/addresses', (req, res) => {
  const d = db();
  const { name, phone, region, detail, isDefault } = req.body || {};
  if (!name || !phone || !region || !detail) return res.status(400).json({ message: '请完整填写地址信息' });
  const list = d.addresses.filter((a) => a.userId === req.user.uid);
  const address = {
    id: uid('addr'),
    userId: req.user.uid,
    name,
    phone,
    region,
    detail,
    isDefault: !!isDefault || list.length === 0
  };
  if (address.isDefault) list.forEach((a) => (a.isDefault = false));
  d.addresses.push(address);
  save();
  res.json({ address });
});

router.put('/addresses/:id', (req, res) => {
  const d = db();
  const address = d.addresses.find((a) => a.id === req.params.id && a.userId === req.user.uid);
  if (!address) return res.status(404).json({ message: '地址不存在' });
  const { name, phone, region, detail, isDefault } = req.body || {};
  Object.assign(address, {
    name: name ?? address.name,
    phone: phone ?? address.phone,
    region: region ?? address.region,
    detail: detail ?? address.detail
  });
  if (isDefault) {
    d.addresses
      .filter((a) => a.userId === req.user.uid)
      .forEach((a) => (a.isDefault = a.id === address.id));
  }
  save();
  res.json({ address });
});

router.delete('/addresses/:id', (req, res) => {
  const d = db();
  d.addresses = d.addresses.filter(
    (a) => !(a.id === req.params.id && a.userId === req.user.uid)
  );
  save();
  res.json({ ok: true });
});

/* 订单 */
router.post('/orders', (req, res) => {
  const d = db();
  const user = currentUser(req);
  const { items = [], addressId, remark = '' } = req.body || {};
  const address = d.addresses.find((a) => a.id === addressId && a.userId === user.id);
  if (!address) return res.status(400).json({ message: '请选择收货地址' });
  if (!Array.isArray(items) || items.length === 0) return res.status(400).json({ message: '订单商品不能为空' });

  const merchantId = items[0].merchantId || findProduct(d, items[0].productId)?.merchantId;
  const merchant = d.merchants.find((m) => m.id === merchantId);
  if (!merchant || merchant.id !== user.merchantId) return res.status(400).json({ message: '商品不属于当前供应商' });

  const orderItems = [];
  for (const raw of items) {
    const p = findProduct(d, raw.productId);
    if (!p) return res.status(400).json({ message: '存在已失效商品，请返回购物车刷新' });
    if (p.merchantId !== merchant.id) return res.status(400).json({ message: '不同供应商商品需分开下单' });
    if (p.status !== 'approved' || p.channelStatus !== 'on') return res.status(400).json({ message: `${p.name} 已下架` });
    const qty = Math.max(1, Number(raw.qty) || 1);
    const specLabel = raw.spec || p.specs?.[0]?.label || '标准装';
    const price = specPrice(p, specLabel);
    if (price === null) return res.status(400).json({ message: `${p.name} 规格已失效` });
    if (p.stock < qty) return res.status(400).json({ message: `${p.name} 库存不足，仅剩 ${p.stock} 件` });
    orderItems.push({
      productId: p.id,
      name: p.name,
      image: p.images?.[0] || '',
      spec: specLabel,
      price,
      qty
    });
  }

  const goodsAmount = money(orderItems.reduce((s, i) => s + i.price * i.qty, 0));
  const totals = settle(d, merchant, goodsAmount);
  const order = {
    id: uid('o'),
    orderNo: `ZB${dateKey(0).replaceAll('-', '')}${String(nextSeq('')).slice(-4)}`,
    merchantId: merchant.id,
    userId: user.id,
    items: orderItems,
    goodsAmount,
    freight: totals.freight,
    discount: totals.discount,
    payAmount: totals.payAmount,
    payChannel: '',
    status: 'pending_pay',
    address: { name: address.name, phone: address.phone, region: address.region, detail: address.detail },
    remark,
    logistics: null,
    paidAt: null,
    shippedAt: null,
    finishedAt: null,
    refundId: null,
    createdAt: nowISO()
  };
  d.orders.unshift(order);
  // 清理购物车中已下单的商品
  d.carts = d.carts.filter(
    (c) =>
      !(
        c.userId === user.id &&
        orderItems.some((i) => i.productId === c.productId && i.spec === c.spec)
      )
  );
  save();
  res.json({ order });
});

router.get('/orders', (req, res) => {
  const d = db();
  const { status = 'all', appId } = req.query;
  const merchant = appId ? findMerchant(d, appId) : null;
  let list = d.orders.filter((o) => o.userId === req.user.uid);
  if (merchant) list = list.filter((o) => o.merchantId === merchant.id);
  if (status !== 'all') list = list.filter((o) => o.status === status);
  list = [...list].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  const withMeta = list.map((o) => ({
    ...o,
    merchantName: d.merchants.find((m) => m.id === o.merchantId)?.shortName || '',
    refund: o.refundId ? d.refunds.find((r) => r.id === o.refundId) : null
  }));
  res.json({ list: withMeta });
});

router.get('/orders/:id', (req, res) => {
  const d = db();
  const order = d.orders.find((o) => o.id === req.params.id && o.userId === req.user.uid);
  if (!order) return res.status(404).json({ message: '订单不存在' });
  res.json({
    order: {
      ...order,
      merchantName: d.merchants.find((m) => m.id === order.merchantId)?.shortName || '',
      merchantPhone: d.merchants.find((m) => m.id === order.merchantId)?.phone || '',
      refund: order.refundId ? d.refunds.find((r) => r.id === order.refundId) : null
    }
  });
});

router.post('/orders/:id/pay', (req, res) => {
  const d = db();
  const order = d.orders.find((o) => o.id === req.params.id && o.userId === req.user.uid);
  if (!order) return res.status(404).json({ message: '订单不存在' });
  if (order.status !== 'pending_pay') return res.status(400).json({ message: '订单当前状态不可支付' });
  const channel = req.body?.channel === 'wxpay' ? 'wxpay' : 'zhongbing';
  const merchant = d.merchants.find((m) => m.id === order.merchantId);
  const zbSwitch = d.config.zbPayEnabled && d.config.merchantPaySwitch[merchant.id] !== false;
  if (channel === 'zhongbing' && !zbSwitch) {
    return res.status(400).json({ message: '该供应商已关闭中兵收银链路，请选择微信支付' });
  }
  for (const item of order.items) {
    const p = findProduct(d, item.productId);
    if (!p || p.stock < item.qty) {
      return res.status(400).json({ message: `${item.name} 库存不足，支付失败` });
    }
  }
  order.items.forEach((item) => {
    const p = findProduct(d, item.productId);
    p.stock = Math.max(0, p.stock - item.qty);
    p.sales = (p.sales || 0) + item.qty;
  });
  order.status = 'pending_ship';
  order.payChannel = channel;
  order.paidAt = nowISO();
  save();
  res.json({ order });
});

router.post('/orders/:id/cancel', (req, res) => {
  const d = db();
  const order = d.orders.find((o) => o.id === req.params.id && o.userId === req.user.uid);
  if (!order) return res.status(404).json({ message: '订单不存在' });
  if (order.status !== 'pending_pay') return res.status(400).json({ message: '当前订单不可取消' });
  order.status = 'cancelled';
  save();
  res.json({ order });
});

router.post('/orders/:id/confirm', (req, res) => {
  const d = db();
  const order = d.orders.find((o) => o.id === req.params.id && o.userId === req.user.uid);
  if (!order) return res.status(404).json({ message: '订单不存在' });
  if (order.status !== 'pending_receive') return res.status(400).json({ message: '当前订单不可确认收货' });
  order.status = 'completed';
  order.finishedAt = nowISO();
  save();
  res.json({ order });
});

router.post('/orders/:id/refund', (req, res) => {
  const d = db();
  const order = d.orders.find((o) => o.id === req.params.id && o.userId === req.user.uid);
  if (!order) return res.status(404).json({ message: '订单不存在' });
  if (!['pending_ship', 'pending_receive', 'completed'].includes(order.status)) {
    return res.status(400).json({ message: '当前订单状态不支持申请退款' });
  }
  const reason = String(req.body?.reason || '').trim();
  if (!reason) return res.status(400).json({ message: '请填写退款原因' });
  const amount = money(Number(req.body?.amount) || order.payAmount);
  if (amount <= 0 || amount > order.payAmount) {
    return res.status(400).json({ message: '退款金额需大于 0 且不超过实付金额' });
  }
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
    timeline: [{ time: nowISO(), text: '买家发起退款申请，等待商家处理' }]
  };
  d.refunds.unshift(refund);
  order.refundId = refund.id;
  order.status = 'refunding';
  save();
  res.json({ refund, order });
});

router.get('/refunds', (req, res) => {
  const d = db();
  const list = d.refunds
    .filter((r) => r.userId === req.user.uid)
    .map((r) => ({
      ...r,
      merchantName: d.merchants.find((m) => m.id === r.merchantId)?.shortName || ''
    }));
  res.json({ list });
});

router.get('/profile/summary', (req, res) => {
  const d = db();
  const orders = d.orders.filter((o) => o.userId === req.user.uid);
  const count = (s) => orders.filter((o) => o.status === s).length;
  res.json({
    pendingPay: count('pending_pay'),
    pendingShip: count('pending_ship'),
    pendingReceive: count('pending_receive'),
    refunding: orders.filter((o) => ['refunding', 'refunded'].includes(o.status)).length,
    refundPending: d.refunds.filter((r) => r.userId === req.user.uid && r.status === 'pending').length,
    cartCount: d.carts.filter((c) => c.userId === req.user.uid).reduce((s, c) => s + c.qty, 0),
    couponCount: 3
  });
});

export default router;
