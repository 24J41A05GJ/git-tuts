import React, { useEffect, useState } from 'react';
import { Plus, Trash2, AlertCircle } from 'lucide-react';

export default function ManageCategories({ token }) {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Form State
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [imageUrl, setImageUrl] = useState('');

  const fetchCategories = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/categories');
      const data = await res.json();
      if (data.success) {
        setCategories(data.data);
      }
    } catch {
      setError('Error fetching categories');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  const handleAddCategory = async (e) => {
    e.preventDefault();
    setError('');

    if (!name) {
      setError('Category Name is required');
      return;
    }

    try {
      const res = await fetch('/api/categories', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ name, description, image: imageUrl })
      });
      const data = await res.json();

      if (data.success) {
        setName('');
        setDescription('');
        setImageUrl('');
        fetchCategories();
      } else {
        setError(data.message);
      }
    } catch {
      setError('Failed to create category');
    }
  };

  const handleDeleteCategory = async (catId) => {
    if (!window.confirm('Are you sure you want to delete this category?')) return;

    try {
      const res = await fetch(`/api/categories/${catId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.success) {
        fetchCategories();
      }
    } catch {
      alert('Delete failed');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-white">Categories Manager</h1>
        <p className="text-xs text-slate-450 mt-1">Structure product classifications and cover badges.</p>
      </div>

      {error && <div className="p-3 bg-rose-500/10 text-rose-500 rounded-xl text-xs font-bold flex gap-1"><AlertCircle className="h-4 w-4 shrink-0" />{error}</div>}

      <div className="flex flex-col lg:flex-row gap-8">
        {/* Create form */}
        <form onSubmit={handleAddCategory} className="w-full lg:w-80 bg-slate-900 border border-slate-850 p-5 rounded-2xl h-fit space-y-4 text-xs font-semibold text-slate-450">
          <h3 className="font-bold text-sm text-white border-b border-slate-800 pb-3">New Category</h3>

          <div className="space-y-1">
            <label className="text-[10px] uppercase font-bold text-slate-500">Category Name</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Sports Equipment"
              className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2 px-3 text-white outline-none focus:ring-1 focus:ring-rose-500"
            />
          </div>

          <div className="space-y-1">
            <label className="text-[10px] uppercase font-bold text-slate-500">Description</label>
            <textarea
              rows="3"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Enter category tags description..."
              className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2 px-3 text-white outline-none focus:ring-1 focus:ring-rose-500"
            ></textarea>
          </div>

          <div className="space-y-1">
            <label className="text-[10px] uppercase font-bold text-slate-500">Cover Image URL</label>
            <input
              type="text"
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
              placeholder="https://images.unsplash.com/..."
              className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2 px-3 text-white outline-none focus:ring-1 focus:ring-rose-500"
            />
          </div>

          <button
            type="submit"
            className="w-full flex justify-center items-center gap-1 bg-rose-500 hover:bg-rose-600 text-white rounded-xl py-2.5 font-bold transition cursor-pointer"
          >
            <Plus className="h-4.5 w-4.5" /> Save Category
          </button>
        </form>

        {/* Categories List grid */}
        <div className="flex-1">
          {loading ? (
            <div className="animate-pulse bg-slate-900 h-60 rounded-2xl"></div>
          ) : categories.length === 0 ? (
            <div className="text-center py-20 bg-slate-900 border border-slate-850 rounded-2xl text-slate-450 text-xs">No categories found.</div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
              {categories.map((cat) => (
                <div key={cat._id} className="relative group bg-slate-900 border border-slate-850 rounded-2xl overflow-hidden p-4 flex flex-col justify-between">
                  <div className="flex items-start gap-3">
                    <img
                      src={cat.image || 'https://images.unsplash.com/photo-1556911220-e15b29be8c8f?w=100'}
                      alt={cat.name}
                      className="h-12 w-12 object-cover rounded-lg border border-slate-800"
                    />
                    <div className="truncate">
                      <h4 className="font-bold text-white text-sm truncate">{cat.name}</h4>
                      <p className="text-[10px] text-slate-500 leading-snug line-clamp-2 mt-1">{cat.description || 'No description provided'}</p>
                    </div>
                  </div>

                  <div className="flex justify-end pt-4 border-t border-slate-850/50 mt-4">
                    <button
                      onClick={() => handleDeleteCategory(cat._id)}
                      className="p-1.5 text-rose-500 hover:bg-rose-500/10 rounded-xl transition cursor-pointer"
                      title="Remove category classification"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
