import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Button, Input, NavBar, Switch, TextArea, Toast } from 'antd-mobile';
import { shopApi } from '../lib/api';

export default function AddressEdit() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', phone: '', region: '', detail: '', isDefault: false });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!id) return;
    shopApi('/shop/addresses')
      .then((res) => {
        const address = res.list.find((a) => a.id === id);
        if (address) setForm(address);
      })
      .catch((e) => Toast.show({ content: e.message }));
  }, [id]);

  const save = async () => {
    if (!form.name || !form.phone || !form.region || !form.detail) {
      Toast.show({ content: '请完整填写地址信息' });
      return;
    }
    if (!/^1[3-9]\d{9}$/.test(form.phone)) {
      Toast.show({ content: '请输入正确的手机号' });
      return;
    }
    setSaving(true);
    try {
      if (id) {
        await shopApi(`/shop/addresses/${id}`, { method: 'PUT', body: form });
      } else {
        await shopApi('/shop/addresses', { method: 'POST', body: form });
      }
      Toast.show({ icon: 'success', content: '地址已保存' });
      navigate(-1);
    } catch (e) {
      Toast.show({ content: e.message });
    } finally {
      setSaving(false);
    }
  };

  const field = (placeholder, key, extra = {}) => (
    <Input
      placeholder={placeholder}
      value={form[key]}
      onChange={(v) => setForm((prev) => ({ ...prev, [key]: v }))}
      style={{ background: '#f7f9fc', borderRadius: 8, padding: '10px 12px', marginBottom: 10 }}
      {...extra}
    />
  );

  return (
    <div className="shop-inner-page" style={{ paddingBottom: 80 }}>
      <div className="shop-navbar">
        <NavBar onBack={() => navigate(-1)}>{id ? '编辑地址' : '新增地址'}</NavBar>
      </div>

      <div className="shop-page-pad">
        <div className="shop-card">
          {field('收货人姓名', 'name')}
          {field('手机号', 'phone', { type: 'tel' })}
          {field('省 / 市 / 区，例如：北京市 海淀区', 'region')}
          <TextArea
            placeholder="详细地址：街道、门牌号、楼层"
            value={form.detail}
            onChange={(v) => setForm((prev) => ({ ...prev, detail: v }))}
            rows={3}
            style={{ background: '#f7f9fc', borderRadius: 8, padding: 12, marginBottom: 10 }}
          />
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '6px 2px' }}>
            <span style={{ fontSize: 13 }}>设为默认地址</span>
            <Switch
              checked={!!form.isDefault}
              onChange={(v) => setForm((prev) => ({ ...prev, isDefault: v }))}
            />
          </div>
        </div>
      </div>

      <div className="shop-sticky-bar">
        <Button block color="primary" loading={saving} onClick={save}>
          保存地址
        </Button>
      </div>
    </div>
  );
}
