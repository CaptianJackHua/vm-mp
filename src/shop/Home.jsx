import { useNavigate } from 'react-router-dom';
import { useShop } from './ShopContext';
import ProductCard from './ProductCard';
import ShopIcon from '../components/ShopIcon';

export default function Home() {
  const { merchant, homeConfig, categories, recommendProducts, switchStore } = useShop();
  const navigate = useNavigate();

  if (!homeConfig) return null;

  const intro = homeConfig.intro || {};
  const announcements = homeConfig.announcements || [];

  const goLink = (link) => {
    if (!link) return;
    const [type, id] = link.split(':');
    if (type === 'product') navigate(`/shop/product/${id}`);
    else if (type === 'category') navigate(`/shop/category${id ? `?categoryId=${id}` : ''}`);
  };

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
          <span>搜索店内药材 / 保健品</span>
        </div>
      </div>

      <div className="shop-body">
        <div className="shop-block">
          <div className="shop-section-title">
            <h3>推荐商品</h3>
            <span onClick={() => navigate('/shop/category')} style={{ cursor: 'pointer' }}>
              查看全部 <ShopIcon name="right" size={12} style={{ verticalAlign: -1 }} />
            </span>
          </div>
          {recommendProducts.length > 0 ? (
            <div className="shop-product-grid">
              {recommendProducts.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          ) : (
            <div className="shop-card shop-empty">暂无推荐商品</div>
          )}
        </div>

        <div className="shop-block">
          <div className="shop-section-title">
            <h3>供应商介绍</h3>
          </div>
          <div className="shop-card shop-intro">
            <div className="shop-intro-head">
              <div className="shop-intro-avatar">{merchant.shortName?.slice(0, 1) || '供'}</div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 15, fontWeight: 600 }}>{intro.title || merchant.name}</div>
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
            {intro.desc && <p>{intro.desc}</p>}
            {intro.stats?.length > 0 && (
              <div className="shop-intro-stats">
                {intro.stats.map((s) => (
                  <div key={s.label} className="shop-intro-stat">
                    <b>{s.value}</b>
                    <span>{s.label}</span>
                  </div>
                ))}
              </div>
            )}
            {intro.tags?.length > 0 && (
              <div className="shop-tag-row">
                {intro.tags.map((t) => (
                  <span key={t} className="shop-tag">
                    {t}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="shop-block">
          <div className="shop-section-title">
            <h3>活动公告</h3>
            <span>{announcements.length} 条</span>
          </div>
          <div className="shop-card shop-announce">
            {announcements.map((a, i) => (
              <div
                key={a.id}
                className={`shop-announce-item ${i === announcements.length - 1 ? 'last' : ''}`}
                onClick={() => goLink(a.link)}
              >
                <span className={`shop-announce-tag tag-${a.tag}`}>{a.tag}</span>
                <div className="shop-announce-main">
                  <div className="shop-announce-title">{a.title}</div>
                  <div className="shop-announce-desc">{a.desc}</div>
                </div>
                <div className="shop-announce-date">{String(a.date || '').slice(5, 10)}</div>
              </div>
            ))}
          </div>
        </div>

        <div style={{ textAlign: 'center', color: '#a8afbd', fontSize: 11, padding: '6px 0 18px' }}>
          共 {categories.length} 个分类 · 数据由后台实时配置
        </div>
      </div>
    </>
  );
}