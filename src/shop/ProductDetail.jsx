import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Button, NavBar, SpinLoading, Stepper, Swiper, Toast } from 'antd-mobile';
import { api, shopApi } from '../lib/api';
import { useShop } from './ShopContext';
import ShopIcon from '../components/ShopIcon';

export default function ProductDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { merchant, ensureLogin, refreshCart, cartCount } = useShop();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [spec, setSpec] = useState('');
  const [qty, setQty] = useState(1);
  const [adding, setAdding] = useState(false);

  useEffect(() => {
    setLoading(true);
    api(`/shop/products/${id}`)
      .then((res) => {
        setProduct(res.product);
        setSpec(res.product.specs?.[0]?.label || '标准装');
      })
      .catch((e) => Toast.show({ content: e.message }))
      .finally(() => setLoading(false));
  }, [id]);

  const currentPrice = useMemo(() => {
    if (!product) return 0;
    const s = product.specs?.find((x) => x.label === spec);
    return Number(product.price) + Number(s?.delta || 0);
  }, [product, spec]);

  const soldOut = product && product.stock <= 0;

  const addToCart = async () => {
    const ok = await ensureLogin('登录后可加入购物车并下单');
    if (!ok) return;
    setAdding(true);
    try {
      await shopApi('/shop/cart', {
        method: 'POST',
        body: { productId: product.id, spec, qty }
      });
      await refreshCart();
      Toast.show({ icon: 'success', content: '已加入购物车' });
    } catch (e) {
      Toast.show({ content: e.message });
    } finally {
      setAdding(false);
    }
  };

  const buyNow = async () => {
    const ok = await ensureLogin('登录后可立即购买');
    if (!ok) return;
    navigate('/shop/checkout', {
      state: {
        buyNow: [{ productId: product.id, spec, qty }],
        items: [{ productId: product.id, spec, qty }],
        snapshot: {
          [product.id]: {
            name: product.name,
            image: product.images?.[0] || '',
            price: currentPrice
          }
        }
      }
    });
  };

  if (loading) {
    return (
      <div className="shop-inner-page" style={{ display: 'flex', paddingTop: 100, justifyContent: 'center' }}>
        <SpinLoading color="#1677ff" />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="shop-inner-page">
        <NavBar onBack={() => navigate(-1)}>商品详情</NavBar>
        <div style={{ padding: 60, textAlign: 'center', color: '#8a919f' }}>商品不存在或已下架</div>
      </div>
    );
  }

  return (
    <div className="shop-inner-page" style={{ paddingBottom: 74 }}>
      <div className="shop-navbar">
        <NavBar
          onBack={() => navigate(-1)}
          right={
            <div style={{ position: 'relative', paddingRight: 4 }} onClick={() => navigate('/shop/cart')}>
              <ShopIcon name="cart" size={22} />
              {cartCount > 0 && (
                <span
                  style={{
                    position: 'absolute',
                    top: -6,
                    right: -4,
                    minWidth: 16,
                    height: 16,
                    padding: '0 4px',
                    borderRadius: 8,
                    background: '#f5222d',
                    color: '#fff',
                    fontSize: 10,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}
                >
                  {cartCount > 99 ? '99+' : cartCount}
                </span>
              )}
            </div>
          }
        >
          商品详情
        </NavBar>
      </div>

      <div className="shop-detail-hero">
        <Swiper autoplay autoplayInterval={4500} indicatorProps={{ color: 'white' }}>
          {(product.images?.length ? product.images : ['']).map((src, idx) => (
            <Swiper.Item key={idx}>
              <div style={{ height: '100%', background: '#f1f4f8' }}>
                {src ? (
                  <img
                    src={src}
                    alt={`${product.name}-${idx}`}
                    onError={(e) => {
                      e.currentTarget.style.visibility = 'hidden';
                    }}
                  />
                ) : null}
              </div>
            </Swiper.Item>
          ))}
        </Swiper>
      </div>

      <div className="shop-detail-price">
        <div style={{ display: 'flex', alignItems: 'baseline', gap: 8 }}>
          <span className="shop-price" style={{ fontSize: 26 }}>
            <small>¥</small>
            {currentPrice.toFixed(2)}
          </span>
          {product.originPrice > 0 && (
            <span className="shop-price-origin" style={{ fontSize: 12 }}>
              ¥{Number(product.originPrice).toFixed(2)}
            </span>
          )}
          <span style={{ marginLeft: 'auto', fontSize: 12, color: '#8a919f' }}>
            已售 {product.sales || 0} · 库存 {product.stock}
          </span>
        </div>
        <div className="shop-detail-name">{product.name}</div>
        <div className="shop-detail-sub">{product.subtitle}</div>
        <div className="shop-tag-row" style={{ marginTop: 10 }}>
          <span className="shop-tag">{product.categoryName}</span>
          <span className="shop-tag">正品保障</span>
          <span className="shop-tag">48 小时发货</span>
        </div>
      </div>

      <div className="shop-page-pad" style={{ paddingTop: 10 }}>
        <div className="shop-card" style={{ marginBottom: 10 }}>
          <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 8 }}>选择规格</div>
          <div className="shop-spec-row">
            {(product.specs || []).map((s) => (
              <span
                key={s.label}
                className={`shop-spec-chip ${spec === s.label ? 'active' : ''}`}
                onClick={() => setSpec(s.label)}
              >
                {s.label}
                {s.delta > 0 ? ` +¥${s.delta}` : ''}
              </span>
            ))}
          </div>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginTop: 16
            }}
          >
            <span style={{ fontSize: 13, fontWeight: 600 }}>购买数量</span>
            <Stepper
              min={1}
              max={Math.max(1, product.stock)}
              value={qty}
              onChange={setQty}
              disabled={soldOut}
            />
          </div>
        </div>

        <div className="shop-card" style={{ marginBottom: 10 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div className="shop-intro-avatar" style={{ width: 38, height: 38, fontSize: 15 }}>
              {merchant.shortName?.slice(0, 1)}
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 13, fontWeight: 600 }}>{merchant.name}</div>
              <div style={{ fontSize: 11, color: '#8a919f', marginTop: 2 }}>
                {product.merchantName} · 供应商直发
              </div>
            </div>
            <span style={{ fontSize: 11, color: 'var(--shop-primary)' }}>
              联系客服
            </span>
          </div>
        </div>

        <div className="shop-card">
          <div className="shop-section-title" style={{ margin: '0 0 8px' }}>
            <h3 style={{ fontSize: 14 }}>商品详情</h3>
          </div>
          <div style={{ fontSize: 13, color: '#5c6470', lineHeight: 1.8 }}>
            {product.description || '暂无商品介绍'}
          </div>
          <div style={{ marginTop: 10 }}>
            {(product.images || []).slice(0, 3).map((src, idx) => (
              <img
                key={idx}
                src={src}
                alt=""
                style={{ width: '100%', borderRadius: 10, marginTop: 8, background: '#f1f4f8' }}
                onError={(e) => {
                  e.currentTarget.style.display = 'none';
                }}
              />
            ))}
          </div>
        </div>
      </div>

      <div className="shop-sticky-bar">
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            fontSize: 10,
            color: '#8a919f',
            cursor: 'pointer',
            minWidth: 44
          }}
          onClick={() => navigate('/shop/cart')}
        >
          <ShopIcon name="cart" size={20} />
          购物车
        </div>
        <Button
          block
          fill="outline"
          color="primary"
          disabled={soldOut}
          loading={adding}
          onClick={addToCart}
          style={{ flex: 1 }}
        >
          加入购物车
        </Button>
        <Button block color="primary" disabled={soldOut} onClick={buyNow} style={{ flex: 1 }}>
          {soldOut ? '已售罄' : '立即购买'}
        </Button>
      </div>
    </div>
  );
}
