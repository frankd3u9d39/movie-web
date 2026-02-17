'use client';

import { useEffect, useState } from 'react';
import { Category } from '@/types';
import { adminApi } from '@/lib/api';
import { Edit, Trash2, Plus, Search, FolderTree } from 'lucide-react';
import AdminLayout from '@/components/admin/AdminLayout';
import Modal from '@/components/admin/Modal';
import CategoryForm from '@/components/admin/CategoryForm';
import Toast from '@/components/admin/Toast';

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' | 'info' | 'warning' } | null>(null);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const res = await adminApi.getCategories();
        setCategories(res.data.categories || []);
      } catch (error) {
        console.error('Error fetching categories:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchCategories();
  }, []);

  const showToast = (message: string, type: 'success' | 'error' | 'info' | 'warning') => {
    setToast({ message, type });
  };

  const handleAdd = () => {
    setEditingCategory(null);
    setIsModalOpen(true);
  };

  const handleEdit = (category: Category) => {
    setEditingCategory(category);
    setIsModalOpen(true);
  };

  const handleSubmit = async (data: any) => {
    try {
      if (editingCategory) {
        // Update existing category
        await adminApi.updateCategory(editingCategory.id, data);

        // Refresh list
        const res = await adminApi.getCategories();
        setCategories(res.data.categories || []);

        showToast('Category updated successfully!', 'success');
      } else {
        // Create new category
        await adminApi.createCategory(data);

        // Refresh list
        const res = await adminApi.getCategories();
        setCategories(res.data.categories || []);

        showToast('Category created successfully!', 'success');
      }
      setIsModalOpen(false);
      setEditingCategory(null);
    } catch (error) {
      showToast('Failed to save category', 'error');
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Are you sure you want to delete this category?')) return;

    try {
      await adminApi.deleteCategory(id);

      // Refresh list
      const res = await adminApi.getCategories();
      setCategories(res.data.categories || []);

      showToast('Category deleted successfully!', 'success');
    } catch (error) {
      showToast('Failed to delete category', 'error');
    }
  };

  const filteredCategories = categories.filter(category =>
    category.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (loading) {
    return (
      <AdminLayout>
        <div className="flex items-center justify-center h-96">
          <div className="text-center">
            <div className="inline-block h-12 w-12 animate-spin rounded-full border-4 border-solid border-primary border-r-transparent mb-4"></div>
            <p className="text-white text-xl">Loading categories...</p>
          </div>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      {/* Toast Notification */}
      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}

      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl md:text-4xl font-bold text-white mb-2">Categories</h1>
          <p className="text-gray-400">{filteredCategories.length} total categories</p>
        </div>
        <button
          onClick={handleAdd}
          className="flex items-center gap-2 bg-primary text-white px-6 py-3 rounded-lg hover:bg-primary/90 transition-colors font-medium"
        >
          <Plus className="h-5 w-5" />
          Add Category
        </button>
      </div>

      {/* Search */}
      <div className="bg-gray-900/50 backdrop-blur-sm border border-gray-800 rounded-xl p-4 mb-6">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
          <input
            type="text"
            placeholder="Search categories..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-primary transition-colors"
          />
        </div>
      </div>

      {/* Categories Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {filteredCategories.map((category) => (
          <div
            key={category.id}
            className="bg-gray-900/50 backdrop-blur-sm border border-gray-800 rounded-xl p-6 hover:border-gray-700 transition-all group"
          >
            <div className="flex items-start justify-between mb-4">
              <div className="bg-primary/10 p-3 rounded-lg group-hover:scale-110 transition-transform">
                <FolderTree className="h-6 w-6 text-primary" />
              </div>
              <span className={`px-3 py-1 rounded-full text-xs font-medium ${category.is_active
                ? 'bg-green-500/20 text-green-500'
                : 'bg-gray-500/20 text-gray-500'
                }`}>
                {category.is_active ? 'Active' : 'Inactive'}
              </span>
            </div>

            <h3 className="text-white font-semibold text-lg mb-2">{category.name}</h3>
            <p className="text-gray-400 text-sm mb-4 line-clamp-2">
              {category.description || 'No description available'}
            </p>

            <div className="flex items-center gap-2 pt-4 border-t border-gray-800">
              <button
                onClick={() => handleEdit(category)}
                className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-gray-800 hover:bg-gray-700 text-white rounded-lg transition-colors text-sm font-medium"
                title="Edit"
              >
                <Edit className="h-4 w-4" />
                Edit
              </button>
              <button
                onClick={() => handleDelete(category.id)}
                className="px-4 py-2 bg-red-600/10 hover:bg-red-600/20 text-red-400 rounded-lg transition-colors"
                title="Delete"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {filteredCategories.length === 0 && (
        <div className="bg-gray-900/50 backdrop-blur-sm border border-gray-800 rounded-xl p-16 text-center">
          <div className="text-gray-400 mb-2">No categories found</div>
          <p className="text-gray-500 text-sm">Try adjusting your search</p>
        </div>
      )}

      {/* Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setEditingCategory(null);
        }}
        title={editingCategory ? 'Edit Category' : 'Add New Category'}
        size="md"
      >
        <CategoryForm
          category={editingCategory}
          onSubmit={handleSubmit}
          onCancel={() => {
            setIsModalOpen(false);
            setEditingCategory(null);
          }}
        />
      </Modal>
    </AdminLayout>
  );
}
