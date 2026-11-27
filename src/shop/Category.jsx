import { useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Button, Empty, Input, Popup, SearchBar, SpinLoading, Toast } from 'antd-mobile';
import { api, getAppId } from '../lib/api';
import { useShop } from './ShopContext';
import ProductCard from './ProductCard';
import ShopIcon from '../components/ShopIcon';

const SORTS = [
  { key: 'default', label: '综合' },
  { key: 'sales', label: '销量' },
  { key: 'price', label: '价格' }
];

export default function Category() {
  const { categories } = useShop();
  const location = useLocation();
  const navigate = useNavigate();
  const initialCategory = new URLSearchParams(location.search).get('categoryId') || '';
  const [categoryId, setCategoryId] = useState(initialCategory);
  const [keyword, setKeyword] = useState('');
  const [sort, setSort] = useState('default');
  const [priceDir, setPriceDir] = useState('asc');
  const [priceMin, setPriceMin] = useState('');
  const [priceMax, setPriceMax] = useState('');
  const [filterOpen, setFilterOpen] = useState(false);
  const [tempMin, setTempMin] = useState('');
  const [tempMax, setTempMax] = useState('');
  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(true);

  const sortParam = useMemo(() => {
    if (sort === 'sales') return 'sales';
    if (sort === 'price') return priceDir === 'asc' ? 'priceAsc' : 'priceDesc';
    return 'default';
  }, [sort, priceDir]);

  useEffect(() => {
    let alive = true;
    setLoading(true);
    const timer = setTimeout(async () => {
      try {
        const qs = new URLSearchParams({
          appId: getAppId(),
          keyword,
          categoryId,
          minPrice: priceMin,
          maxPrice: priceMax,
          sort: sortParam
        });
        const res = await api(`/shop/products?${qs.toString()}`);
        if (!alive) return;
        setList(res.list);
      } catch (e) {
        if (alive) Toast.show({ content: e.message });
      } finally {
        if (alive) setLoading(false);
      }
    }, 250);
    return () => {
      alive = false;
      clearTimeout(timer);
    };
  }, [categoryId, keyword, priceMin, priceMax, sortParam]);

  const clickSort = (key) => {
    if (key === 'price') {
      if (sort === 'price') setPriceDir((d) => (d === 'asc' ? 'desc' : 'asc'));
      else {
        setSort('price');
        setPriceDir('asc');
      }
    } else {
      setSort(key);
    }
  };

  const applyPrice = () => {
    if (tempMin && tempMax && Number(tempMin) > Number(tempMax)) {
      Toast.show({ content: '最低价不能高于最高价' });
      return;
    }
    setPriceMin(tempMin);
    setPriceMax(tempMax);
    setFilterOpen(false);
  };

  const resetPrice = () => {
    setTempMin('');
    setTempMax('');
    setPriceMin('');
    setPriceMax('');
    setFilterOpen(false);
  };

  return (
    <div className="shop-inner-page" style={{ minHeight: 'auto' }}>
      <div className="shop-navbar" style={{ padding: '10px 12px 8px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <SearchBar
            placeholder="搜索商品名称、产地"
            value={keyword}
            onChange={setKeyword}
            style={{ '--height': '36px', '--border-radius': '999px', flex: 1 }}
          />
        </div>
        <div className="shop-chip-row">
          <span
            className={`shop-chip ${!categoryId ? 'active' : ''}`}
            onClick={() => setCategoryId('')}
          >
            全部
          </span>
          {categories.map((c) => (
            <span
              key={c.id}
              className={`shop-chip ${categoryId === c.id ? 'active' : ''}`}
              onClick={() => setCategoryId(c.id)}
            >
              {c.icon} {c.name}
            </span>
          ))}
        </div>
        <div className="shop-sort-row">
          {SORTS.map((s) => (
            <span
              key={s.key}
              className={`shop-sort-item ${sort === s.key ? 'active' : ''}`}
              onClick={() => clickSort(s.key)}
            >
              {s.label}
              {s.key === 'price' && (
                <span className="shop-sort-arrows">
                  <i className={priceDir === 'asc' ? 'on' : ''}>▲</i>
                  <i className={priceDir === 'desc' ? 'on' : ''}>▼</i>
                </span>
              )}
            </span>
          ))}
          <span
            className={`shop-sort-item ${priceMin || priceMax ? 'active' : ''}`}
            style={{ marginLeft: 'auto' }}
            onClick={() => {
              setTempMin(priceMin);
              setTempMax(priceMax);
              setFilterOpen(true);
            }}
          >
            筛选 <ShopIcon name="down" size={12} />
          </span>
        </div>
      </div>

      <div className="shop-page-pad">
        {loading ? (
          <div style={{ padding: 48, textAlign: 'center' }}>
            <SpinLoading color="#1677ff" />
          </div>
        ) : list.length === 0 ? (
          <Empty
            description="没有找到相关商品"
            style={{ padding: '56px 0' }}
          />
        ) : (
          <div className="shop-product-grid">
            {list.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        )}
      </div>

      <Popup
        visible={filterOpen}
        onMaskClick={() => setFilterOpen(false)}
        onClose={() => setFilterOpen(false)}
        bodyStyle={{ borderTopLeftRadius: 16, borderTopRightRadius: 16, padding: 20 }}
      >
        <div style={{ fontSize: 16, fontWeight: 600, marginBottom: 16 }}>价格筛选</div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <Input
            placeholder="最低价"
            type="number"
            value={tempMin}
            onChange={setTempMin}
            style={{ '--text-align': 'center', background: '#f5f7fa', borderRadius: 8, padding: '8px 10px' }}
          />
          <span style={{ color: '#8a919f' }}>—</span>
          <Input
            placeholder="最高价"
            type="number"
            value={tempMax}
            onChange={setTempMax}
            style={{ '--text-align': 'center', background: '#f5f7fa', borderRadius: 8, padding: '8px 10px' }}
          />
        </div>
        <div style={{ display: 'flex', gap: 10, marginTop: 20 }}>
          <Button block fill="outline" onClick={resetPrice}>
            重置
          </Button>
          <Button block color="primary" onClick={applyPrice}>
            确定
          </Button>
        </div>
        <div style={{ textAlign: 'center', marginTop: 14 }}>
          <span
            style={{ fontSize: 12, color: '#8a919f', cursor: 'pointer' }}
            onClick={() => {
              setFilterOpen(false);
              navigate('/shop/home');
            }}
          >
            返回首页
          </span>
        </div>
      </Popup>
    </div>
  );
}
