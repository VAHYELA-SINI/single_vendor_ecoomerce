import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { 
  fetchCategories, 
  createCategoryAdmin, 
  updateCategoryAdmin, 
  deleteCategoryAdmin, 
  clearCategorySuccess, 
  clearCategoryError 
} from '../../store/slices/categorySlice.js';
import { toast } from 'react-toastify';
import { Plus, Edit, Trash2, Upload, Loader2, X } from 'lucide-react';

export const Categories = () => {
  const dispatch = useDispatch();
  const { categories, loading, success, error } = useSelector((state) => state.categories);

  const [nameInput, setNameInput] = useState('');
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState('');

  // Editing state
  const [editId, setEditId] = useState(null);
  const [editNameInput, setEditNameInput] = useState('');

  useEffect(() => {
    dispatch(fetchCategories());
  }, [dispatch]);

  useEffect(() => {
    if (success) {
      toast.success(editId ? 'Category updated successfully' : 'Category created successfully');
      setNameInput('');
      setImageFile(null);
      setImagePreview('');
      setEditId(null);
      dispatch(clearCategorySuccess());
      dispatch(fetchCategories());
    }
    if (error) {
      toast.error(error);
      dispatch(clearCategoryError());
    }
  }, [success, error, editId, dispatch]);

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImageFile(file);
      setImagePreview(URL.createObjectURL(file));
    }
  };

  const handleCreateSubmit = (e) => {
    e.preventDefault();
    if (!nameInput.trim()) {
      toast.error('Category name is required');
      return;
    }

    const formData = new FormData();
    formData.append('name', nameInput.trim());
    if (imageFile) {
      formData.append('image', imageFile);
    }

    dispatch(createCategoryAdmin(formData));
  };

  const handleEditSubmit = (e) => {
    e.preventDefault();
    if (!editNameInput.trim()) {
      toast.error('Category name is required');
      return;
    }

    const formData = new FormData();
    formData.append('name', editNameInput.trim());
    dispatch(updateCategoryAdmin({ id: editId, formData }));
  };

  const handleDelete = (id) => {
    if (window.confirm('Are you sure you want to delete this category?')) {
      dispatch(deleteCategoryAdmin(id));
      toast.success('Category deleted successfully');
    }
  };

  const handleEditClick = (cat) => {
    setEditId(cat._id);
    setEditNameInput(cat.name);
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Categories</h1>
        <p className="text-slate-500 text-sm mt-1">Manage e-commerce classifications and active banners</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        {/* CATEGORIES TABLE */}
        <div className="lg:col-span-2 bg-white p-6 rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs divide-y divide-slate-100">
              <thead>
                <tr className="text-slate-400 font-semibold uppercase tracking-wider">
                  <th className="pb-3 pl-4">Banner</th>
                  <th className="pb-3">Name</th>
                  <th className="pb-3">Slug</th>
                  <th className="pb-3 text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
                {categories.map((cat) => (
                  <tr key={cat._id} className="hover:bg-slate-50/50">
                    {/* Image banner */}
                    <td className="py-4 pl-4">
                      <img
                        src={cat.image || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=100'}
                        alt=""
                        className="w-14 h-10 rounded-lg object-cover border border-slate-100"
                      />
                    </td>
                    
                    {/* Name / Inline Edit Form */}
                    <td className="py-4 font-bold text-slate-800 text-sm">
                      {editId === cat._id ? (
                        <form onSubmit={handleEditSubmit} className="flex gap-2">
                          <input
                            type="text"
                            value={editNameInput}
                            onChange={(e) => setEditNameInput(e.target.value)}
                            className="bg-white border border-slate-200 rounded-lg px-2.5 py-1 text-xs focus:outline-none focus:ring-1 focus:ring-indigo-500"
                          />
                          <button type="submit" className="bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg px-3 py-1 text-[10px] font-bold">
                            Save
                          </button>
                          <button type="button" onClick={() => setEditId(null)} className="p-1 hover:bg-slate-100 text-slate-400 rounded-lg">
                            <X className="w-4 h-4" />
                          </button>
                        </form>
                      ) : (
                        cat.name
                      )}
                    </td>

                    {/* Slug */}
                    <td className="py-4 font-mono text-slate-500">{cat.slug}</td>

                    {/* Actions */}
                    <td className="py-4 text-center flex items-center justify-center gap-3">
                      {editId !== cat._id && (
                        <button
                          onClick={() => handleEditClick(cat)}
                          className="p-2 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-indigo-600"
                          title="Rename Category"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                      )}

                      <button
                        onClick={() => handleDelete(cat._id)}
                        className="p-2 rounded-lg hover:bg-rose-50 text-slate-400 hover:text-rose-600"
                        title="Delete Category"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
                {categories.length === 0 && (
                  <tr>
                    <td colSpan="4" className="text-center py-6 text-slate-400">No categories found.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* ADD CATEGORY CARD */}
        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm space-y-6">
          <h2 className="text-base font-bold text-slate-800">Add New Category</h2>

          <form onSubmit={handleCreateSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Category Name</label>
              <input
                type="text"
                placeholder="e.g. Smart Electronics"
                value={nameInput}
                onChange={(e) => setNameInput(e.target.value)}
                className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-indigo-500 text-xs"
              />
            </div>

            {/* Category image */}
            <div className="space-y-2">
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Category Image</label>
              
              {imagePreview ? (
                <div className="relative aspect-video border border-slate-100 rounded-xl overflow-hidden group">
                  <img src={imagePreview} alt="" className="w-full h-full object-cover" />
                  <button
                    type="button"
                    onClick={() => { setImageFile(null); setImagePreview(''); }}
                    className="absolute top-2 right-2 p-1.5 bg-rose-600 text-white rounded-full focus:outline-none"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <label className="aspect-video border-2 border-dashed border-slate-200 hover:border-slate-400 rounded-xl flex flex-col items-center justify-center cursor-pointer transition-colors bg-slate-50 text-slate-400">
                  <Upload className="w-6 h-6 mb-1" />
                  <span className="text-[10px] font-bold uppercase tracking-wider">Select Image</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageChange}
                    className="hidden"
                  />
                </label>
              )}
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl py-3 text-sm transition-all shadow-sm shadow-indigo-600/10 flex items-center justify-center"
            >
              {loading ? <Loader2 className="w-4 h-4 mr-1.5 animate-spin" /> : <Plus className="w-4 h-4 mr-1.5" />}
              Create Category
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Categories;
