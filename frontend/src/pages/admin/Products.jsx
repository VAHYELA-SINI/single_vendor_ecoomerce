import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchAdminProducts, deleteProductAdmin, updateProductAdmin, clearProductSuccess } from '../../store/slices/productSlice.js';
import { toast } from 'react-toastify';
import { Plus, Edit, Trash2, Eye, EyeOff, Loader2 } from 'lucide-react';

export const Products = () => {
  const dispatch = useDispatch();
  const { products, loading, success } = useSelector((state) => state.products);

  useEffect(() => {
    dispatch(fetchAdminProducts({ limit: 100 })); // fetch all products for admin list
  }, [dispatch]);

  useEffect(() => {
    if (success) {
      dispatch(clearProductSuccess());
      dispatch(fetchAdminProducts({ limit: 100 }));
    }
  }, [success, dispatch]);

  const handleDelete = (id) => {
    if (window.confirm('Are you sure you want to delete this product?')) {
      dispatch(deleteProductAdmin(id));
      toast.success('Product deleted successfully');
    }
  };

  const handleToggleActive = (product) => {
    dispatch(updateProductAdmin({
      id: product._id,
      formData: { isActive: !product.isActive }
    }));
    toast.success(`Product is now ${!product.isActive ? 'Visible' : 'Hidden'}`);
  };

  const formatCurrency = (val) => {
    return new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: 'NGN',
      maximumFractionDigits: 0
    }).format(val);
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center border-b border-slate-200 pb-5">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Products Catalog</h1>
          <p className="text-slate-500 text-sm mt-1">Manage e-commerce inventory details and active stocks</p>
        </div>
        <Link
          to="/admin/products/new"
          className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl px-5 py-3 text-xs transition-all flex items-center shadow-md shadow-indigo-600/10"
        >
          <Plus className="w-4 h-4 mr-1.5" /> Add New Product
        </Link>
      </div>

      {loading && products.length === 0 ? (
        <div className="flex justify-center py-20">
          <Loader2 className="w-10 h-10 text-indigo-600 animate-spin" />
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs divide-y divide-slate-100">
              <thead>
                <tr className="text-slate-400 font-semibold uppercase tracking-wider">
                  <th className="p-5">Image</th>
                  <th className="p-5">Name</th>
                  <th className="p-5">Category</th>
                  <th className="p-5">Price</th>
                  <th className="p-5">Stock</th>
                  <th className="p-5 text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
                {products.map((prod) => (
                  <tr key={prod._id} className={`hover:bg-slate-50/50 ${!prod.isActive ? 'bg-slate-50/40 opacity-70' : ''}`}>
                    {/* Image */}
                    <td className="p-5">
                      <img
                        src={prod.images?.[0] || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=100'}
                        alt=""
                        className="w-12 h-12 rounded-lg object-cover border border-slate-100"
                      />
                    </td>
                    
                    {/* Title */}
                    <td className="p-5">
                      <span className="font-bold text-slate-800 text-sm block truncate max-w-xs">{prod.name}</span>
                      <span className="font-mono text-[9px] text-slate-400 block mt-0.5">ID: {prod._id}</span>
                    </td>

                    {/* Category */}
                    <td className="p-5">
                      <span className="bg-slate-100 text-slate-600 px-2 py-0.5 rounded text-[10px] font-semibold">
                        {prod.category?.name || 'Category'}
                      </span>
                    </td>

                    {/* Price */}
                    <td className="p-5 font-bold text-slate-900">{formatCurrency(prod.price)}</td>

                    {/* Stock */}
                    <td className="p-5">
                      {prod.stock === 0 ? (
                        <span className="text-rose-600 font-extrabold text-[10px]">Out of Stock</span>
                      ) : prod.stock < 5 ? (
                        <span className="text-amber-600 font-extrabold text-[10px]">Low Stock ({prod.stock})</span>
                      ) : (
                        <span className="text-slate-500 font-bold">{prod.stock} Units</span>
                      )}
                    </td>

                    {/* Actions */}
                    <td className="p-5 flex items-center justify-center gap-3">
                      {/* Active Toggle */}
                      <button
                        onClick={() => handleToggleActive(prod)}
                        className={`p-2 rounded-lg hover:bg-slate-100 ${prod.isActive ? 'text-indigo-600' : 'text-slate-400'}`}
                        title={prod.isActive ? 'Hide Product' : 'Make Visible'}
                      >
                        {prod.isActive ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                      </button>

                      {/* Edit */}
                      <Link
                        to={`/admin/products/edit/${prod._id}`}
                        className="p-2 rounded-lg hover:bg-slate-100 text-slate-500 hover:text-indigo-600"
                        title="Edit Details"
                      >
                        <Edit className="w-4 h-4" />
                      </Link>

                      {/* Delete */}
                      <button
                        onClick={() => handleDelete(prod._id)}
                        className="p-2 rounded-lg hover:bg-rose-50 text-slate-400 hover:text-rose-600"
                        title="Delete Product"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
                {products.length === 0 && (
                  <tr>
                    <td colSpan="6" className="text-center py-8 text-slate-400">No products found. Add some to get started.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default Products;
