import { useNavigate } from 'react-router-dom';

export default function ProductCard({ product }) {
  const navigate = useNavigate();
  return (
    <div className="shop-product-card" onClick={() => navigate(`/shop/product/${product.id}`)}>
      <div className="shop-product-thumb">
        <img
          src={product.images?.[0]}
          alt={product.name}
          loading="lazy"
          onError={(e) => {
            e.currentTarget.style.visibility = 'hidden';
          }}
        />
        {product.stock <= 0 && (
          <div className="shop-soldout-mask">
            <span>已售罄</span>
          </div>
        )}
      </div>
      <div className="shop-product-info">
        <div className="shop-product-name">{product.name}</div>
        <div className="shop-product-sub">{product.subtitle}</div>
        <div
          style={{
            display: 'flex',
            alignItems: 'baseline',
            justifyContent: 'space-between',
            marginTop: 6
          }}
        >
          <span className="shop-price">
            <small>¥</small>
            {Number(product.price).toFixed(2)}
          </span>
          <span className="shop-sales">已售 {product.sales || 0}</span>
        </div>
      </div>
    </div>
  );
}
