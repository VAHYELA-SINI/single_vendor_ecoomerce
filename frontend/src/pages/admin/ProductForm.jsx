import React, { useEffect, useState } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { useForm, useFieldArray } from 'react-hook-form';
import { useDispatch, useSelector } from 'react-redux';
import { 
  createProductAdmin, 
  updateProductAdmin, 
  fetchProductDetails, 
  clearProductSuccess, 
  clearProductError 
} from '../../store/slices/productSlice.js';
import { fetchCategories } from '../../store/slices/categorySlice.js';
import { toast } from 'react-toastify';
import { ArrowLeft, Loader2, Plus, Trash2, Upload, X } from 'lucide-react';

export const ProductForm = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const isEditMode = !!id;

  const { selectedProduct: product, loading, success, error } = useSelector((state) => state.products);
  const { categories } = useSelector((state) => state.categories);

  const [imageFiles, setImageFiles] = useState([]);
  const [imagePreviews, setImagePreviews] = useState([]);
  const [existingImages, setExistingImages] = useState([]);

  const { register, handleSubmit, control, reset, setValue, formState: { errors } } = useForm({
    defaultValues: {
      name: '',
      description: '',
      price: '',
      discountPrice: '0',
      stock: '',
      category: '',
      featured: false,
      isActive: true,
      variants: []
    }
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: 'variants'
  });

  useEffect(() => {
    dispatch(fetchCategories());
    if (isEditMode) {
      dispatch(fetchProductDetails(id));
    } else {
      reset({
        name: '',
        description: '',
        price: '',
        discountPrice: '0',
        stock: '',
        category: '',
        featured: false,
        isActive: true,
        variants: []
      });
      setImageFiles([]);
      setImagePreviews([]);
      setExistingImages([]);
    }
  }, [dispatch, id, isEditMode, reset]);

  useEffect(() => {
    if (isEditMode && product) {
      reset({
        name: product.name,
        description: product.description,
        price: product.price,
        discountPrice: product.discountPrice || '0',
        stock: product.stock,
        category: product.category?._id || product.category,
        featured: product.featured,
        isActive: product.isActive,
        variants: product.variants || []
      });
      setExistingImages(product.images || []);
    }
  }, [product, isEditMode, reset]);

  useEffect(() => {
    if (success) {
      toast.success(isEditMode ? 'Product updated successfully' : 'Product created successfully');
      dispatch(clearProductSuccess());
      navigate('/admin/products');
    }
    if (error) {
      toast.error(error);
      dispatch(clearProductError());
    }
  }, [success, error, isEditMode, navigate, dispatch]);

  const handleImageChange = (e) => {
    const files = Array.from(e.target.files);
    setImageFiles(prev => [...prev, ...files]);

    const previews = files.map(file => URL.createObjectURL(file));
    setImagePreviews(prev => [...prev, ...previews]);
  };

  const handleRemovePreview = (index) => {
    setImageFiles(prev => prev.filter((_, i) => i !== index));
    setImagePreviews(prev => prev.filter((_, i) => i !== index));
  };

  const handleRemoveExistingImage = (imgUrl) => {
    setExistingImages(prev => prev.filter(url => url !== imgUrl));
  };

  const onSubmit = (data) => {
    const formData = new FormData();
    formData.append('name', data.name);
    formData.append('description', data.description);
    formData.append('price', data.price);
    formData.append('discountPrice', data.discountPrice || '0');
    formData.append('stock', data.stock);
    formData.append('category', data.category);
    formData.append('featured', data.featured);
    formData.append('isActive', data.isActive);
    
    // Stringify variants before sending
    formData.append('variants', JSON.stringify(data.variants || []));

    // Append newly uploaded image files
    imageFiles.forEach(file => {
      formData.append('images', file);
    });

    // Append existing images if editing
    if (isEditMode) {
      existingImages.forEach(url => {
        formData.append('images', url);
      });
    }

    if (isEditMode) {
      dispatch(updateProductAdmin({ id, formData }));
    } else {
      dispatch(createProductAdmin(formData));
    }
  };

  return (
    <div className="space-y-6 max-w-3xl mx-auto pb-12">
      <div className="flex items-center gap-3 border-b border-slate-200 pb-5">
        <Link to="/admin/products" className="p-2 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-xl transition-all">
          <ArrowLeft className="w-4 h-4" />
        </Link>
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">
            {isEditMode ? 'Edit Product' : 'Add New Product'}
          </h1>
          <p className="text-slate-500 text-sm mt-0.5">
            {isEditMode ? 'Edit details, stock counts and images' : 'Create a new catalog item'}
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-100 shadow-sm space-y-6">
        {/* Core fields */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="sm:col-span-2">
            <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Product Name</label>
            <input
              type="text"
              placeholder="e.g. Phone Case"
              {...register('name', { required: 'Product name is required' })}
              className={`w-full px-3 py-2.5 bg-slate-50 border ${errors.name ? 'border-rose-500' : 'border-slate-200'} rounded-xl focus:outline-none focus:ring-1 focus:ring-indigo-500 text-xs`}
            />
            {errors.name && <p className="text-xs text-rose-500 mt-1">{errors.name.message}</p>}
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Description</label>
            <textarea
              rows="4"
              placeholder="Describe the product details..."
              {...register('description', { required: 'Description is required' })}
              className={`w-full px-3 py-2.5 bg-slate-50 border ${errors.description ? 'border-rose-500' : 'border-slate-200'} rounded-xl focus:outline-none focus:ring-1 focus:ring-indigo-500 text-xs`}
            />
            {errors.description && <p className="text-xs text-rose-500 mt-1">{errors.description.message}</p>}
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Regular Price (₦)</label>
            <input
              type="number"
              placeholder="5000"
              {...register('price', { required: 'Price is required', min: 0 })}
              className={`w-full px-3 py-2.5 bg-slate-50 border ${errors.price ? 'border-rose-500' : 'border-slate-200'} rounded-xl focus:outline-none focus:ring-1 focus:ring-indigo-500 text-xs`}
            />
            {errors.price && <p className="text-xs text-rose-500 mt-1">{errors.price.message}</p>}
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Discount Price (₦ - Optional)</label>
            <input
              type="number"
              placeholder="4500"
              {...register('discountPrice', { min: 0 })}
              className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-indigo-500 text-xs"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Available Stock</label>
            <input
              type="number"
              placeholder="10"
              {...register('stock', { required: 'Stock count is required', min: 0 })}
              className={`w-full px-3 py-2.5 bg-slate-50 border ${errors.stock ? 'border-rose-500' : 'border-slate-200'} rounded-xl focus:outline-none focus:ring-1 focus:ring-indigo-500 text-xs`}
            />
            {errors.stock && <p className="text-xs text-rose-500 mt-1">{errors.stock.message}</p>}
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Category</label>
            <select
              {...register('category', { required: 'Please select a category' })}
              className={`w-full px-3 py-2.5 bg-slate-50 border ${errors.category ? 'border-rose-500' : 'border-slate-200'} rounded-xl focus:outline-none focus:ring-1 focus:ring-indigo-500 text-xs text-slate-700`}
            >
              <option value="">Choose Category</option>
              {categories.map(cat => (
                <option key={cat._id} value={cat._id}>{cat.name}</option>
              ))}
            </select>
            {errors.category && <p className="text-xs text-rose-500 mt-1">{errors.category.message}</p>}
          </div>
        </div>

        {/* Visibility Toggles */}
        <div className="flex gap-6 py-2 border-y border-slate-100">
          <label className="flex items-center space-x-2 text-xs font-semibold text-slate-700 cursor-pointer select-none">
            <input
              type="checkbox"
              {...register('featured')}
              className="w-4 h-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
            />
            <span>Featured Product</span>
          </label>

          <label className="flex items-center space-x-2 text-xs font-semibold text-slate-700 cursor-pointer select-none">
            <input
              type="checkbox"
              {...register('isActive')}
              className="w-4 h-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
            />
            <span>Product Visible (Active)</span>
          </label>
        </div>

        {/* Variants config */}
        <div className="space-y-4 pt-3">
          <div className="flex justify-between items-center">
            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block">Product Variants</label>
            <button
              type="button"
              onClick={() => append({ name: '', options: [] })}
              className="text-indigo-600 hover:text-indigo-700 text-xs font-semibold flex items-center gap-1 focus:outline-none"
            >
              <Plus className="w-3.5 h-3.5" /> Add Variant Category
            </button>
          </div>

          <div className="space-y-3">
            {fields.map((field, index) => (
              <div key={field.id} className="flex gap-3 bg-slate-50 p-4 rounded-xl border border-slate-100 items-start">
                <div className="flex-1 space-y-3">
                  {/* Variant name */}
                  <div>
                    <input
                      type="text"
                      placeholder="Variant Name (e.g. Size, Color)"
                      {...register(`variants.${index}.name`, { required: 'Variant name required' })}
                      className="w-full px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg focus:outline-none text-xs"
                    />
                  </div>

                  {/* Options */}
                  <div>
                    <input
                      type="text"
                      placeholder="Options (comma separated, e.g. S, M, L)"
                      onChange={(e) => {
                        const opts = e.target.value.split(',').map(s => s.trim()).filter(s => s);
                        setValue(`variants.${index}.options`, opts);
                      }}
                      defaultValue={field.options?.join(', ')}
                      className="w-full px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg focus:outline-none text-xs"
                    />
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => remove(index)}
                  className="p-1.5 text-slate-400 hover:text-rose-600 transition-colors focus:outline-none mt-1"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Multi-Image File uploader */}
        <div className="space-y-3 pt-3">
          <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block">Product Images</label>
          
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
            {/* Existing Images (for edit mode) */}
            {existingImages.map((url, i) => (
              <div key={i} className="relative aspect-square border border-slate-100 rounded-xl overflow-hidden group">
                <img src={url} alt="" className="w-full h-full object-cover" />
                <button
                  type="button"
                  onClick={() => handleRemoveExistingImage(url)}
                  className="absolute top-1 right-1 p-1 bg-rose-600 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity focus:outline-none"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}

            {/* New Previews */}
            {imagePreviews.map((url, i) => (
              <div key={i} className="relative aspect-square border border-slate-100 rounded-xl overflow-hidden group">
                <img src={url} alt="" className="w-full h-full object-cover" />
                <button
                  type="button"
                  onClick={() => handleRemovePreview(i)}
                  className="absolute top-1 right-1 p-1 bg-rose-600 text-white rounded-full focus:outline-none"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}

            {/* File Upload Box */}
            <label className="aspect-square border-2 border-dashed border-slate-200 hover:border-slate-400 rounded-xl flex flex-col items-center justify-center cursor-pointer transition-colors bg-slate-50 text-slate-400">
              <Upload className="w-6 h-6 mb-1" />
              <span className="text-[10px] font-bold uppercase tracking-wider">Upload</span>
              <input
                type="file"
                multiple
                accept="image/*"
                onChange={handleImageChange}
                className="hidden"
              />
            </label>
          </div>
        </div>

        <div className="pt-6 border-t border-slate-100">
          <button
            type="submit"
            disabled={loading}
            className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl px-6 py-3 text-xs transition-all shadow-md shadow-indigo-600/10 flex items-center"
          >
            {loading ? <Loader2 className="w-4 h-4 mr-1.5 animate-spin" /> : null}
            {isEditMode ? 'Update Product' : 'Create Product'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default ProductForm;
