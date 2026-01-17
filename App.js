import React, { useState, useEffect, useCallback } from 'react';
import {
  ShoppingCart, RefreshCw, ExternalLink, Package,
  AlertTriangle, MapPin, Phone, Mail,
  Instagram, Facebook, Twitter
} from 'lucide-react';

const App = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [parsing, setParsing] = useState(false);
  const [error, setError] = useState(null);

  const API_BASE_URL = 'http://127.0.0.1:8000';

  const fetchProducts = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await fetch(`${API_BASE_URL}/api/products/`);
      if (!response.ok) throw new Error(`Ошибка сервера: ${response.status}`);
      const data = await response.json();
      setProducts(data);
    } catch (err) {
      setError(err.message === 'Failed to fetch' ? 'Сервер Django не запущен.' : err.message);
    } finally {
      setLoading(false);
    }
  }, [API_BASE_URL]);

  const startParsing = async () => {
    try {
      setParsing(true);
      const response = await fetch(`${API_BASE_URL}/api/parse-dns/`, { method: 'POST' });
      if (!response.ok) throw new Error('Ошибка парсинга');
      await fetchProducts();
    } catch (err) {
      alert(`Ошибка: ${err.message}`);
    } finally {
      setParsing(false);
    }
  };

  useEffect(() => { fetchProducts(); }, [fetchProducts]);

  return (
    <div className="min-h-screen flex flex-col bg-gray-50 text-gray-900 font-sans">

      {/* [НОВОЕ] --- ВЕРХНЯЯ ИНФОРМАЦИОННАЯ ПАНЕЛЬ (ШАПКА) --- */}
      <div className="bg-blue-600 text-white text-xs py-2 px-4">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-2">
          <p className="font-bold">🎄 Техника для дома. Рождественские скидки!</p>
          <div className="flex gap-4">
            <span className="flex items-center gap-1">
              <MapPin size={12} /> г. Минск, ул. Радужная, д.3
            </span>
            <span className="flex items-center gap-1">
              <Phone size={12} /> +375 44 560-00-70
            </span>
          </div>
        </div>
      </div>

      {/* [НОВОЕ] --- ОБНОВЛЕННЫЙ ОСНОВНОЙ HEADER --- */}
      <header className="bg-white shadow-sm sticky top-0 z-10 border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
          <div className="flex items-center gap-2 text-blue-600">
            <ShoppingCart size={28} />
            <h1 className="text-xl font-black text-gray-800 uppercase tracking-tight">DNS Store</h1>
          </div>

          <div className="flex gap-3">
            <button onClick={fetchProducts} className="p-2 text-gray-400 hover:text-blue-600 bg-gray-100 rounded-lg transition-colors">
              <RefreshCw size={20} className={loading && !parsing ? 'animate-spin' : ''} />
            </button>
            <button
              onClick={startParsing}
              disabled={parsing}
              className={`flex items-center gap-2 px-5 py-2 rounded-lg font-bold text-white transition-all shadow-md active:scale-95 ${
                parsing ? 'bg-gray-400' : 'bg-blue-600 hover:bg-blue-700'
              }`}
            >
              <RefreshCw className={parsing ? 'animate-spin' : ''} size={18} />
              {parsing ? 'Парсинг...' : 'Обновить базу'}
            </button>
          </div>
        </div>
      </header>

      {/* --- ОСНОВНОЙ КОНТЕНТ (СЕТКА ТОВАРОВ) --- */}
      <main className="flex-grow max-w-7xl mx-auto px-4 py-8 w-full">
        {error && (
          <div className="bg-red-50 text-red-700 p-4 rounded-xl mb-6 border border-red-100 flex items-center gap-3">
            <AlertTriangle size={20} />
            {error}
          </div>
        )}

        {loading && products.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20">
             <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
             <p className="mt-4 text-gray-400 font-medium">Загрузка данных...</p>
          </div>
        ) : products.length === 0 ? (
          <div className="text-center py-24 bg-white rounded-3xl border-2 border-dashed border-gray-200">
            <Package className="mx-auto text-gray-300 mb-4" size={64} />
            <h3 className="text-xl font-bold text-gray-800">Товары не найдены</h3>
            <p className="text-gray-500 mt-2">Нажмите «Обновить базу», чтобы собрать актуальные данные с DNS.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {products.map((product) => (
              <div key={product.id} className="bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-xl transition-all overflow-hidden flex flex-col group">
                <div className="aspect-square bg-gray-50 p-4 relative overflow-hidden">
                  {product.image ? (
                    <img
                      src={product.image.startsWith('http') ? product.image : `${API_BASE_URL}${product.image}`}
                      alt={product.name}
                      className="object-contain h-full w-full group-hover:scale-110 transition-transform duration-500"
                    />
                  ) : (
                    <div className="flex items-center justify-center h-full text-gray-200">
                      <Package size={48} />
                    </div>
                  )}
                </div>
                <div className="p-4 flex flex-col flex-grow">
                  <span className="text-[10px] font-bold text-blue-500 uppercase tracking-wider">{product.category_name}</span>
                  <h3 className="font-bold text-sm text-gray-800 mt-1 line-clamp-2 mb-4 group-hover:text-blue-600 transition-colors">
                    {product.name}
                  </h3>
                  <div className="mt-auto flex justify-between items-center">
                    <div className="flex flex-col">
                      <span className="text-[9px] text-gray-400 uppercase font-bold">Цена сегодня</span>
                      <span className="text-xl font-black text-blue-600">{product.price}</span>
                    </div>
                    <a
                      href={product.link}
                      target="_blank"
                      rel="noreferrer"
                      className="p-2.5 bg-gray-50 text-gray-400 hover:text-white hover:bg-blue-600 rounded-xl transition-all shadow-sm"
                    >
                      <ExternalLink size={18}/>
                    </a>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      {/* [НОВОЕ] --- НОВЫЙ СТИЛЬНЫЙ FOOTER --- */}
      <footer className="bg-gray-900 text-gray-400 mt-12 border-t border-gray-800">
        <div className="max-w-7xl mx-auto px-4 py-12 grid grid-cols-1 md:grid-cols-3 gap-12">

          {/* Секция 1: О нас */}
          <div className="space-y-4">
            <h2 className="text-white text-xl font-bold flex items-center gap-2">
              <ShoppingCart className="text-blue-500" /> DNS Store
            </h2>
            <p className="text-sm leading-relaxed">
              Ваш персональный помощник в мониторинге цен. Мы помогаем находить лучшие предложения на технику для дома в режиме реального времени.
            </p>
            <div className="flex gap-4">
              <Instagram size={20} className="hover:text-white cursor-pointer transition-colors" />
              <Facebook size={20} className="hover:text-white cursor-pointer transition-colors" />
              <Twitter size={20} className="hover:text-white cursor-pointer transition-colors" />
            </div>
          </div>

          {/* Секция 2: Контакты */}
          <div className="space-y-4">
            <h3 className="text-white font-bold text-lg">Наш офис</h3>
            <div className="text-sm space-y-3">
              <p className="flex items-start gap-3">
                <MapPin size={18} className="text-blue-500 shrink-0" />
                <span>г. Минск, ул. Радужная, д.3</span>
              </p>
              <p className="flex items-center gap-3">
                <Phone size={18} className="text-blue-500 shrink-0" />
                <span>+375 44 560-00-70</span>
              </p>
              <p className="flex items-center gap-3">
                <Mail size={18} className="text-blue-500 shrink-0" />
                <span>info@dns-shop.by</span>
              </p>
            </div>
          </div>

          {/* Секция 3: Рассылка */}
          <div className="space-y-4">
            <h3 className="text-white font-bold text-lg">Следите за скидками</h3>
            <p className="text-sm">Подпишитесь, чтобы первыми узнавать о рождественских распродажах.</p>
            <div className="flex gap-2">
              <input
                type="email"
                placeholder="Ваш Email"
                className="bg-gray-800 border-none rounded-lg px-4 py-2.5 text-sm w-full focus:ring-2 ring-blue-500 text-white"
              />
              <button className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 rounded-lg text-sm font-bold transition-colors">
                ОК
              </button>
            </div>
          </div>
        </div>

        {/* Подвал футера */}
        <div className="border-t border-gray-800 py-8 text-center text-[10px] uppercase tracking-[0.2em]">
          <p>© {new Date().getFullYear()} DNS Monitoring System. Сделано с любовью к технике.</p>
        </div>
      </footer>
    </div>
  );
};

export default App;