// components/Products/Products.js
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import ProductModal from './ProductModal';
import ConfirmationModal from './ConfirmationModal';
import '../../../public/styles/Products.scss';
import { Gem } from 'lucide-react';

// API base URL
const API_BASE_URL = 'http://localhost:8080';

const Products = () => {
  const [products, setProducts] = useState([]);
  const [filteredProducts, setFilteredProducts] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [materialFilter, setMaterialFilter] = useState('all');
  const [showModal, setShowModal] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [showStatusConfirm, setShowStatusConfirm] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [actionType, setActionType] = useState(''); // 'delete', 'activate', 'deactivate'
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  // Dynamic enum values from API
  const [jewelryTypes, setJewelryTypes] = useState([]);
  const [materials, setMaterials] = useState([]);
  const [gemstones, setGemstones] = useState([]);
  const [imageTypes, setImageTypes] = useState([]);

  // Fetch products and enum values from API
  useEffect(() => {
    const fetchInitialData = async () => {
      try {
        setLoading(true);
        setError(null);
        
        // Fetch all data in parallel
        const [productsResponse, jewelryTypesResponse, materialsResponse, gemstonesResponse, imageTypes_] = await Promise.all([
          axios.get(`${API_BASE_URL}/admins/get-all-products`),
          axios.get(`${API_BASE_URL}/admins/get-jewelry-types`),
          axios.get(`${API_BASE_URL}/admins/get-materials`),
          axios.get(`${API_BASE_URL}/admins/get-gemstones`),
          axios.get(`${API_BASE_URL}/admins/get-image-types`)
        ]);
        
        setProducts(productsResponse.data);
        setFilteredProducts(productsResponse.data);
        setJewelryTypes(jewelryTypesResponse.data);
        setMaterials(materialsResponse.data);
        setGemstones(gemstonesResponse.data);
        setImageTypes(imageTypes_.data);
        
      } catch (err) {
        console.error('Error fetching initial data:', err);
        setError('Failed to fetch data. Please try again later.');
      } finally {
        setLoading(false);
      }
    };

    fetchInitialData();
  }, []);

  // Filter products based on search and filters
  useEffect(() => {
    let result = products;

    // Search filter
    if (searchTerm) {
      result = result.filter(product => 
        product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        product.description.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Category filter
    if (categoryFilter !== 'all') {
      result = result.filter(product => product.jeweleryType === categoryFilter);
    }

    // Status filter
    if (statusFilter !== 'all') {
      result = result.filter(product => 
        statusFilter === 'active' ? product.active : !product.active
      );
    }

    // Material filter
    if (materialFilter !== 'all') {
      result = result.filter(product => 
        product.materials.some(material => material.material === materialFilter && material.active)
      );
    }

    setFilteredProducts(result);
  }, [searchTerm, categoryFilter, statusFilter, materialFilter, products]);

  const handleAddProduct = () => {
    setSelectedProduct(null);
    setShowModal(true);
  };

  const handleEditProduct = (product) => {
    setSelectedProduct(product);
    setShowModal(true);
  };

  const handleSaveProduct = async (productData) => {
    try {
      if (productData.id) {
        // For editing, check what type of update is needed
        const editType = productData.editType;
        
        console.log('Edit type:', editType);
        console.log('Product data:', productData);
        
        if (editType === 'full' || editType === 'images' || editType === 'pricing') {
          // Full product update with images and materials
          console.log('Performing full update');
          await axios.put(`${API_BASE_URL}/admins/update-product/${productData.id}`, productData);
        } else if (editType === 'basic') {
          // Basic info update only
          console.log('Performing basic update');
          await axios.put(`${API_BASE_URL}/admins/edit-product-basic-info/${productData.id}`, {
            name: productData.name,
            description: productData.description,
            active: productData.isActive,
            jewelleryType: productData.jeweleryType,
            gemStones: productData.gemStones
          });
        } else {
          console.log('No changes detected or unknown edit type:', editType);
          // No specific fields modified, maybe just show a message
          alert('No changes were made to the product.');
        }
      } else {
        // Add new product
        console.log('Adding new product');
        await axios.post(`${API_BASE_URL}/admins/add-product`, productData);
      }
      
      // Refresh the product list
      fetchProducts();
      setShowModal(false);
      
      // Clear session storage
      sessionStorage.removeItem('editingProductId');
      sessionStorage.removeItem('editingProductOriginalData');
    } catch (err) {
      console.error('Error saving product:', err);
      setError('Failed to save product. Please try again.');
    }
  };

  const fetchProducts = async () => {
    try {
      const response = await axios.get(`${API_BASE_URL}/admins/get-all-products`);
      setProducts(response.data);
      setFilteredProducts(response.data);
    } catch (err) {
      console.error('Error fetching products:', err);
      setError('Failed to fetch products. Please try again.');
    }
  };

  const confirmAction = (product, type) => {
    setSelectedProduct(product);
    setActionType(type);
    
    if (type === 'delete') {
      setShowDeleteConfirm(true);
    } else {
      setShowStatusConfirm(true);
    }
  };

  const handleDeleteProduct = async () => {
    try {
      await axios.put(`${API_BASE_URL}/admins/removeProduct/${selectedProduct.id}`);
      // Refresh the product list
      fetchProducts();
      setShowDeleteConfirm(false);
    } catch (err) {
      console.error('Error deleting product:', err);
      setError('Failed to delete product. Please try again.');
    }
  };

  const handleToggleStatus = async () => {
    try {
      if (selectedProduct.active) {
        // Deactivate product
        await axios.put(`${API_BASE_URL}/admins/removeProduct/${selectedProduct.id}`);
      } else {
        // Activate product

        await axios.put(`${API_BASE_URL}/admins/add-Product/${selectedProduct.id}`);
      }
      
      // Refresh the product list
      fetchProducts();
      setShowStatusConfirm(false);
    } catch (err) {
      console.error('Error updating product status:', err);
      setError('Failed to update product status. Please try again.');
    }
  };

  const getMainImage = (product) => {
    // Try to find a main image, or use the first image available
    const mainImage = product.productImages?.find(img => 
      img.imageType === 'Secondary' || img.imageType === 'Primary'
    );
    
    return mainImage ? mainImage.imgUrl : 
      (product.productImages?.length > 0 ? product.productImages[0].imgUrl : 
        product.name);
  };

  if (loading) {
    return (
      <div className="products-page">
        <div className="loading-spinner">
          <i className="fas fa-spinner fa-spin"></i>
          <p>Loading products...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="products-page">
        <div className="error-message">
          <i className="fas fa-exclamation-triangle"></i>
          <p>{error}</p>
          <button className="btn btn-primary" onClick={() => window.location.reload()}>
            <i className="fas fa-sync-alt"></i> Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="products-page">
      <div className="page-header">
        <div className="header-content">
          <h2 style={{color: 'white'}}><Gem size={32}/> Products</h2>
          <button className="btn btn-primary" onClick={handleAddProduct}>
            <i className="fas fa-plus"></i> Add New Product
          </button>
        </div>

      </div>

      {/* Filters Section */}
      <div className="card filters-card">
        <h3 style={{color: 'white'}}>Filter Products</h3>
        <div className="filters-grid">
          <div className="filter-group">
            <label style={{color: 'white'}}>Search</label>
            <div className="search-filter">
              <i className="fas fa-search"></i>
              <input 
                type="text" 
                placeholder="Search products..." 
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>

          <div className="filter-group">
            <label style={{color: 'white'}}>Jewelry Type</label>
            <select value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)}>
              <option value="all">All Types</option>
              {jewelryTypes.map(type => (
                <option key={type} value={type}>{type}</option>
              ))}
            </select>
          </div>

          <div className="filter-group">
            <label style={{color: 'white'}} >Status</label>
            <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
              <option value="all">All Statuses</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
          </div>

          <div className="filter-group">
            <label style={{color: 'white'}}>Material</label>
            <select value={materialFilter} onChange={(e) => setMaterialFilter(e.target.value)}>
              <option value="all">All Materials</option>
              {materials.map(material => (
                <option key={material} value={material}>{material}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Products Table */}
      <div className="card">
        <div className="table-header">
          <h3 style={{color: 'white'}} >Jewelry Products ({filteredProducts.length})</h3>
          <div className="table-actions">
            <button className="btn-icon" title="Export">
              <i className="fas fa-download"></i>
            </button>
            <button className="btn-icon" title="Refresh" onClick={fetchProducts}>
              <i className="fas fa-sync-alt"></i>
            </button>
          </div>
        </div>
        
        <div className="table-container">
          {filteredProducts.length > 0 ? (
            <table className="data-table">
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Type</th>
                  <th>Gemstones</th>
                  <th>Materials & Prices</th>
                  <th>Status</th>
                  <th>Created</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredProducts.map(product => (
                  <tr key={product.id}>
                    <td>
                      <div className="product-cell">
                        <div className="product-image">
                          <img src={getMainImage(product)} alt={product.name} />
                        </div>
                        <div className="product-details">
                          <div className="product-name">{product.name}</div>
                          <div className="product-description">{product.description}</div>
                          <div className="product-id">ID: {product.id}</div>
                        </div>
                      </div>
                    </td>
                    <td>{product.jeweleryType}</td>
                    <td>
                      <div className="gemstones-list">
                        {product.gemStones && product.gemStones.map(stone => (
                          <span key={stone} className="gemstone-tag">{stone}</span>
                        ))}
                      </div>
                    </td>
                    <td>
                      <div className="materials-prices">
                        {product.materials && product.materials
                          .filter(material => material.active)
                          .map(material => (
                            <div key={material.material} className="material-price">
                              <span className="material">{material.material}:</span>
                              <span className="price">{material.basePrice}</span>
                            </div>
                          ))
                        }
                      </div>
                    </td>
                    <td>
                      <span className={`status status-${product.active ? 'active' : 'inactive'}`}>
                        {product.active ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td>{new Date(product.createdAt).toLocaleDateString()}</td>
                    <td>
                      <div className="action-buttons">
                        <button 
                          className="btn-icon" 
                          title="Edit"
                          onClick={() => handleEditProduct(product)}
                        >
                          <i className="fas fa-edit"></i>
                        </button>
                        <button 
                          className="btn-icon" 
                          title={product.active ? 'Deactivate' : 'Activate'}
                          onClick={() => confirmAction(product, 'toggleStatus')}
                        >
                          <i className={product.active ? 'fas fa-eye-slash' : 'fas fa-eye'}></i>
                        </button>
                        <button 
                          className="btn-icon btn-danger" 
                          title="Delete"
                          onClick={() => confirmAction(product, 'delete')}
                        >
                          <i className="fas fa-trash"></i>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <div className="no-results">
              <i className="fas fa-search"></i>
              <p>No products found matching your filters</p>
            </div>
          )}
        </div>
      </div>

      {/* Modals */}
      {showModal && (
        <ProductModal 
          product={selectedProduct}
          onClose={() => setShowModal(false)}
          onSave={handleSaveProduct}
          jewelryTypes={jewelryTypes}
          materials={materials}
          gemstones={gemstones}
          imageTypes={imageTypes}
        />
      )}

      {showDeleteConfirm && (
        <ConfirmationModal
          title="Delete Product"
          message={`Are you sure you want to delete "${selectedProduct.name}"? This action cannot be undone.`}
          onConfirm={handleDeleteProduct}
          onCancel={() => setShowDeleteConfirm(false)}
          confirmText="Delete"
          confirmType="danger"
        />
      )}

      {showStatusConfirm && (
        <ConfirmationModal
          title={selectedProduct.active ? "Deactivate Product" : "Activate Product"}
          message={`Are you sure you want to ${selectedProduct.active ? 'deactivate' : 'activate'} "${selectedProduct.name}"?`}
          onConfirm={handleToggleStatus}
          onCancel={() => setShowStatusConfirm(false)}
          confirmText={selectedProduct.active ? "Deactivate" : "Activate"}
        />
      )}
    </div>
  );
};

export default Products;