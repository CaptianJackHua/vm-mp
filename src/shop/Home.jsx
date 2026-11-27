import { NoticeBar, Swiper } from 'antd-mobile';
import { useNavigate } from 'react-router-dom';
import { useShop } from './ShopContext';
import ProductCard from './ProductCard';
import ShopIcon from '../components/ShopIcon';

export default function Home() {
  const {
    merchant,
    homeConfig,
    categories,
    hotProducts,
    promotion,
    freightRule,
    switchStore
  } = useShop();
  const navigate = useNavigate();

  if (!homeConfig) return null;

  const goLink = (link) => {
    if (!link) return;
    const [type, id] = link.split(':');
    if (type === 'product') navigate(`/shop/product/${id}`);
    else if (type === 'category') navigate(`/shop/category${id ? `?categoryId=${id}` : ''}`);
  };

  const freeShipping = freightRule?.freeOver
    ? `满 ¥${freightRule.freeOver} 包邮`
    : '全场包邮';

  return (
    <>
      <div className="shop-header">
        <div className="shop-header-top">
          <div className="shop-logo">{merchant.shortName?.slice(0, 1) || '供'}</div>
          <div>
            <div className="shop-title">{merchant.shortName}</div>
            <div className="shop-slogan">{homeConfig.slogan}</div>
          </div>
          <div className="shop-store-switch" onClick={switchStore}>
            切换店铺
          </div>
        </div>
        <div className="shop-search" onClick={() => navigate('/shop/category')}>
          <ShopIcon name="search" size={17} />
          <span>搜索店内商品 / 产地好物</span>
        </div>
      </div>

      <div className="shop-body">
        {homeConfig.banners?.length > 0 && (
          <div className="shop-banner-wrap">
            <Swiper autoplay autoplayInterval={4200} loop indicatorProps={{ color: 'white' }}>
              {homeConfig.banners.map((b) => (
                <Swiper.Item key={b.id}>
                  <div className="shop-banner" onClick={() => goLink(b.link)}>
                    <img
                      src={b.image}
                      alt={b.title}
                      onError={(e) => {
                        e.currentTarget.style.visibility = 'hidden';
                      }}
                    />
                    <div className="shop-banner-overlay">
                      <h4>{b.title}</h4>
                      <p>{b.subtitle}</p>
                    </div>
                  </div>
                </Swiper.Item>
              ))}
            </Swiper>
          </div>
        )}

        <div className="shop-promo-banner">
          <ShopIcon name="star" size={18} />
          <div style={{ flex: 1 }}>
            <b>{promotion ? promotion.label : '店铺专享优惠'}</b>
            <div style={{ fontSize: 11, opacity: 0.82, marginTop: 2 }}>
              {freeShipping} · 品质保障 · 售后无忧
            </div>
          </div>
          <ShopIcon name="right" size={16} />
        </div>

        <div className="shop-card" style={{ padding: '10px 12px' }}>
          <NoticeBar
            content={homeConfig.notice}
            icon={<ShopIcon name="bell" size={15} />}
            style={{ '--background': 'transparent', '--border': 'none', padding: 0 }}
          />
        </div>

        {homeConfig.quickNav?.length > 0 && (
          <div className="shop-card">
            <div className="shop-quicknav">
              {homeConfig.quickNav.map((q) => (
                <div
                  key={q.id}
                  className="shop-quicknav-item"
                  onClick={() =>
                    q.categoryId
                      ? navigate(`/shop/category?categoryId=${q.categoryId}`)
                      : navigate('/shop/category')
                  }
                >
                  <div className="shop-quicknav-icon">{q.icon}</div>
                  <div className="shop-quicknav-text">{q.text}</div>
                </div>
              ))}
            </div>
          </div>
        )}

        {hotProducts.length > 0 && (
          <>
            <div className="shop-section-title">
              <h3>热销好物</h3>
              <span onClick={() => navigate('/shop/category')} style={{ cursor: 'pointer' }}>
                查看全部 <ShopIcon name="right" size={12} style={{ verticalAlign: -1 }} />
              </span>
            </div>
            <div className="shop-product-grid" style={{ marginBottom: 12 }}>
              {hotProducts.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </>
        )}

        {homeConfig.sections?.map((s) => (
          <div key={s.id} className="shop-card">
            <div className="shop-section-image" onClick={() => goLink(s.link)}>
              <img
                src={s.image}
                alt={s.title}
                onError={(e) => {
                  e.currentTarget.style.visibility = 'hidden';
                }}
              />
              <div style={{ flex: 1 }}>
                <h4>{s.title}</h4>
                <p>{s.desc}</p>
                <div style={{ marginTop: 8, color: 'var(--shop-primary)', fontSize: 12 }}>
                  立即查看 <ShopIcon name="right" size={11} style={{ verticalAlign: -1 }} />
                </div>
              </div>
            </div>
          </div>
        ))}

        {homeConfig.intro && (
          <div className="shop-card shop-intro">
            <div className="shop-intro-head">
              <div className="shop-intro-avatar">{merchant.shortName?.slice(0, 1) || '供'}</div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 15, fontWeight: 600 }}>{homeConfig.intro.title}</div>
                <div style={{ fontSize: 11, color: '#8a919f', marginTop: 2 }}>
                  {merchant.subject}
                </div>
              </div>
              <span
                style={{ fontSize: 11, color: '#8a919f', cursor: 'pointer' }}
                onClick={() => navigate('/shop/category')}
              >
                进店逛逛
              </span>
            </div>
            <p>{homeConfig.intro.desc}</p>
            <div className="shop-tag-row">
              {homeConfig.intro.tags?.map((t) => (
                <span key={t} className="shop-tag">
                  {t}
                </span>
              ))}
            </div>
          </div>
        )}

        <div style={{ textAlign: 'center', color: '#a8afbd', fontSize: 11, padding: '10px 0 18px' }}>
          共 {categories.length} 个分类 · 数据由后台实时配置
        </div>
      </div>
    </>
  );
}
