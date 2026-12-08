import React, { useEffect, useState } from 'react';
import { Plus, Edit2, Trash2, X, AlertCircle } from 'lucide-react';

export default function ManageProducts({ token }) {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Modal Form State
  const [modalOpen, setModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  
  // Fields
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [compareAtPrice, setCompareAtPrice] = useState('');
  const [stock, setStock] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [tagsInput, setTagsInput] = useState('');

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/products?limit=50');
      const data = await res.json();
      if (data.success) {
        setProducts(data.data);
      }
    } catch {
      setError('Error loading products list');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
    // Load categories for selector dropdowns
    fetch('/api/categories')
      .then(res => res.json())
      .then(data => {
        if (data.success) setCategories(data.data);
      });
  }, []);

  const handleOpenCreateModal = () => {
    setEditingProduct(null);
    setName('');
    setDescription('');
    setPrice('');
    setCompareAtPrice('');
    setStock('');
    setCategoryId(categories[0]?._id || '');
    setImageUrl('');
    setTagsInput('');
    setError('');
    setModalOpen(true);
  };

  const handleOpenEditModal = (product) => {
    setEditingProduct(product);
    setName(product.name);
    setDescription(product.description);
    setPrice(product.price);
    setCompareAtPrice(product.compareAtPrice || '');
    setStock(product.stock);
    setCategoryId(product.category?._id || product.category || '');
    setImageUrl(product.images[0] || '');
    setTagsInput(product.tags ? product.tags.join(', ') : '');
    setError('');
    setModalOpen(true);
  };

  const handleSaveProduct = async (e) => {
    e.preventDefault();
    setError('');

    if (!name || !description || !price || !stock || !categoryId) {
      setError('Please fill in all required inputs');
      return;
    }

    const payload = {
      name,
      description,
      price: Number(price),
      compareAtPrice: compareAtPrice ? Number(compareAtPrice) : undefined,
      stock: Number(stock),
      category: categoryId,
      images: imageUrl ? [imageUrl] : undefined,
      tags: tagsInput.split(',').map(t => t.trim()).filter(Boolean),
    };

    try {
      let res;
      if (editingProduct) {
        // Edit Mode
        res = await fetch(`/api/products/${editingProduct._id}`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify(payload)
        });
      } else {
        // Create Mode
        res = await fetch('/api/products', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify(payload)
        });
      }

      const data = await res.json();
      if (data.success) {
        setModalOpen(false);
        fetchProducts(); // Reload lists
      } else {
        setError(data.message);
      }
    } catch {
      setError('Request failed. Verify server state.');
    }
  };

  const handleDeleteProduct = async (prodId) => {
    if (!window.confirm('Are you sure you want to delete this product?')) return;

    try {
      const res = await fetch(`/api/products/${prodId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.success) {
        fetchProducts();
      }
    } catch {
      alert('Delete failed.');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-white">Products Manager</h1>
          <p className="text-xs text-slate-450 mt-1">Configure and audits items available in your storefront.</p>
        </div>
        <button
          onClick={handleOpenCreateModal}
          className="flex items-center gap-1 bg-rose-500 hover:bg-rose-600 text-white rounded-xl text-xs font-bold px-4 py-2.5 transition cursor-pointer shadow-sm shadow-rose-500/10"
        >
          <Plus className="h-4.5 w-4.5" /> Add Product
        </button>
      </div>

      {loading ? (
        <div className="animate-pulse bg-slate-900 h-60 rounded-2xl"></div>
      ) : products.length === 0 ? (
        <div className="text-center py-20 bg-slate-900 border border-slate-850 rounded-2xl text-slate-450 text-xs">No products found.</div>
      ) : (
        <div className="bg-slate-900 border border-slate-850 rounded-2xl overflow-hidden">
          <table className="w-full text-left text-xs font-semibold text-slate-400">
            <thead className="bg-slate-850 text-[10px] text-slate-450 uppercase tracking-wider">
              <tr>
                <th className="p-4">Product Details</th>
                <th className="p-4">Price</th>
                <th className="p-4">Stock count</th>
                <th className="p-4">Category</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {products.map((prod) => (
                <tr key={prod._id} className="hover:bg-slate-850/50 transition">
                  <td className="p-4 flex items-center gap-3">
                    <img
                      src={prod.images[0] || 'https://images.unsplash.com/photo-153275335684-37898b6baf30?w=100'}
                      alt={prod.name}
                      className="h-10 w-10 object-cover rounded-lg bg-slate-800 border border-slate-750"
                    />
                    <div className="truncate max-w-[220px]">
                      <span className="block text-white font-bold">{prod.name}</span>
                      <span className="text-[10px] text-slate-500 font-semibold truncate block">{prod.description}</span>
                    </div>
                  </td>
                  <td className="p-4 text-slate-200">${prod.price.toFixed(2)}</td>
                  <td className={`p-4 font-bold ${prod.stock < 10 ? 'text-rose-450' : 'text-slate-400'}`}>{prod.stock} items</td>
                  <td className="p-4 text-slate-400">{prod.category && prod.category.name ? prod.category.name : 'General'}</td>
                  <td className="p-4 text-right space-x-2">
                    <button
                      onClick={() => handleOpenEditModal(prod)}
                      className="p-2 text-sky-400 hover:bg-sky-450/10 rounded-xl transition cursor-pointer"
                    >
                      <Edit2 className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => handleDeleteProduct(prod._id)}
                      className="p-2 text-rose-500 hover:bg-rose-500/10 rounded-xl transition cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Editor Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm px-4">
          <div className="w-full max-w-2xl bg-slate-900 p-6 rounded-3xl border border-slate-850 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="font-bold text-base text-white">{editingProduct ? 'Edit Product Specifications' : 'Add New Catalog Product'}</h3>
              <button onClick={() => setModalOpen(false)} className="p-1.5 hover:bg-slate-850 rounded-xl cursor-pointer text-slate-450 hover:text-white"><X className="h-5 w-5" /></button>
            </div>

            {error && <div className="p-3 bg-rose-500/10 text-rose-500 rounded-xl text-xs font-bold flex gap-1"><AlertCircle className="h-4 w-4 shrink-0" />{error}</div>}

            <form onSubmit={handleSaveProduct} className="space-y-4 text-xs font-semibold text-slate-400">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Name */}
                <div className="space-y-1">
                  <label className="text-[10px] uppercase font-bold text-slate-500">Product Name</label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2 px-3 text-white outline-none focus:ring-1 focus:ring-rose-500"
                  />
                </div>

                {/* Category */}
                <div className="space-y-1">
                  <label className="text-[10px] uppercase font-bold text-slate-500">Store Category</label>
                  <select
                    value={categoryId}
                    onChange={(e) => setCategoryId(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2 px-3 text-white outline-none focus:ring-1 focus:ring-rose-500"
                  >
                    {categories.map(c => <option key={c._id} value={c._id}>{c.name}</option>)}
                  </select>
                </div>
              </div>

              {/* Description */}
              <div className="space-y-1">
                <label className="text-[10px] uppercase font-bold text-slate-500">Product Description</label>
                <textarea
                  rows="3"
                  required
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2 px-3 text-white outline-none focus:ring-1 focus:ring-rose-500"
                ></textarea>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {/* Price */}
                <div className="space-y-1">
                  <label className="text-[10px] uppercase font-bold text-slate-500">Retail Price ($)</label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2 px-3 text-white outline-none focus:ring-1 focus:ring-rose-500"
                  />
                </div>
                {/* Compare Price */}
                <div className="space-y-1">
                  <label className="text-[10px] uppercase font-bold text-slate-500">Original Price (Compare At)</label>
                  <input
                    type="number"
                    step="0.01"
                    value={compareAtPrice}
                    onChange={(e) => setCompareAtPrice(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2 px-3 text-white outline-none focus:ring-1 focus:ring-rose-500"
                  />
                </div>
                {/* Stock */}
                <div className="space-y-1">
                  <label className="text-[10px] uppercase font-bold text-slate-500">Initial Stock</label>
                  <input
                    type="number"
                    required
                    value={stock}
                    onChange={(e) => setStock(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2 px-3 text-white outline-none focus:ring-1 focus:ring-rose-500"
                  />
                </div>
              </div>

              {/* Image URL */}
              <div className="space-y-1">
                <label className="text-[10px] uppercase font-bold text-slate-500">Image Cover URL</label>
                <input
                  type="text"
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                  placeholder="https://images.unsplash.com/..."
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2 px-3 text-white outline-none focus:ring-1 focus:ring-rose-500"
                />
              </div>

              {/* Tags */}
              <div className="space-y-1">
                <label className="text-[10px] uppercase font-bold text-slate-500">Search Tags (Comma Separated)</label>
                <input
                  type="text"
                  value={tagsInput}
                  onChange={(e) => setTagsInput(e.target.value)}
                  placeholder="wireless, audio, smartwatch"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2 px-3 text-white outline-none focus:ring-1 focus:ring-rose-500"
                />
              </div>

              <div className="flex justify-end gap-3 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="bg-slate-850 hover:bg-slate-800 text-white rounded-xl font-bold px-4 py-2 cursor-pointer transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="bg-rose-500 hover:bg-rose-600 text-white rounded-xl font-bold px-5 py-2 cursor-pointer transition"
                >
                  Save Product
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
