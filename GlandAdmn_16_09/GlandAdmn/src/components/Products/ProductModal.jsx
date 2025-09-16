// components/Products/ProductModal.js
import React, { useState, useEffect } from 'react';
import '../../../public/styles/ProductModal.scss';

const ProductModal = ({ product, onClose, onSave, jewelryTypes, materials, gemstones, imageTypes }) => {
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    jeweleryType: '',
    isActive: true,
    gemStones: [],
    productImages: [{ imgUrl: '', imageType: 'Primary', material: '' }],
    materials: [{ material: '', basePrice: 0, discountPercentage: 0, onDiscount: false, isActive: true }]
  });
  
  const [errors, setErrors] = useState({});
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [currentPriceIndex, setCurrentPriceIndex] = useState(0);
  const [editMode, setEditMode] = useState({
    isEditing: false,
    editType: null, // 'basic', 'images', 'pricing', or 'full'
    productId: null
  });

  useEffect(() => {
    if (product) {
      setFormData({
        name: product.name || '',
        description: product.description || '',
        jeweleryType: product.jeweleryType || '',
        isActive: product.isActive !== undefined ? product.isActive : true,
        gemStones: product.gemStones ? [...product.gemStones] : [],
        productImages: product.productImages && product.productImages.length > 0 
          ? [...product.productImages] 
          : [{ imgUrl: '', imageType: 'Primary', material: '' }],
        materials: product.materials && product.materials.length > 0 
          ? [...product.materials] 
          : [{ material: '', basePrice: 0, discountPercentage: 0, onDiscount: false, isActive: true }]
      });
      
      // Set edit mode when product is provided (editing mode)
      setEditMode({
        isEditing: true,
        editType: null,
        productId: product.id
      });
      
      // Store product ID in sessionStorage for tracking
      sessionStorage.setItem('editingProductId', product.id);
      sessionStorage.setItem('editingProductOriginalData', JSON.stringify(product));
    } else {
      // Clear edit mode when adding new product
      setEditMode({
        isEditing: false,
        editType: null,
        productId: null
      });
      sessionStorage.removeItem('editingProductId');
      sessionStorage.removeItem('editingProductOriginalData');
    }
  }, [product]);

  // Track what fields are being modified
  const trackFieldModification = (fieldType) => {
    if (editMode.isEditing) {
      let newEditType = editMode.editType;
      
      if (fieldType === 'basic' && editMode.editType !== 'full') {
        newEditType = editMode.editType === 'images' || editMode.editType === 'pricing' ? 'full' : 'basic';
      } else if (fieldType === 'images' && editMode.editType !== 'full') {
        newEditType = editMode.editType === 'basic' || editMode.editType === 'pricing' ? 'full' : 'images';
      } else if (fieldType === 'pricing' && editMode.editType !== 'full') {
        newEditType = editMode.editType === 'basic' || editMode.editType === 'images' ? 'full' : 'pricing';
      }
      
      setEditMode(prev => ({
        ...prev,
        editType: newEditType
      }));
    }
  };

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
    
    // Track basic info modifications
    if (['name', 'description', 'jeweleryType', 'isActive'].includes(name)) {
      trackFieldModification('basic');
    }
  };

  const handleGemstoneChange = (gemstone) => {
    setFormData(prev => {
      const gemStones = prev.gemStones.includes(gemstone)
        ? prev.gemStones.filter(g => g !== gemstone)
        : [...prev.gemStones, gemstone];
      
      return { ...prev, gemStones };
    });
    
    // Track basic info modifications
    trackFieldModification('basic');
  };

  const handleImageChange = (index, field, value) => {
    setFormData(prev => {
      const newImages = [...prev.productImages];
      newImages[index] = { ...newImages[index], [field]: value };
      return { ...prev, productImages: newImages };
    });
    
    // Track image modifications
    trackFieldModification('images');
  };

  const addNewImage = () => {
    setFormData(prev => ({
      ...prev,
      productImages: [...prev.productImages, { imgUrl: '', imageType: 'MAIN', material: '' }]
    }));
    
    // Track image modifications
    trackFieldModification('images');
  };

  const removeImage = (index) => {
    if (formData.productImages.length > 1) {
      setFormData(prev => ({
        ...prev,
        productImages: prev.productImages.filter((_, i) => i !== index)
      }));
      
      // Track image modifications
      trackFieldModification('images');
    }
  };

  const handlePriceChange = (index, field, value) => {
    setFormData(prev => {
      const newPrices = [...prev.materials];
      newPrices[index] = { ...newPrices[index], [field]: value };
      
      // Calculate discount amount if discount percentage changes
      if (field === 'discountPercentage') {
        const discountPercent = parseFloat(value) || 0;
        newPrices[index].onDiscount = discountPercent > 0;
        if (newPrices[index].onDiscount) {
          newPrices[index].discountAmount = newPrices[index].basePrice * (1 - (discountPercent / 100));
        }
      }
      
      // Calculate discount percentage if base price changes and discount exists
      if (field === 'basePrice' && newPrices[index].onDiscount) {
        const basePrice = parseFloat(value) || 0;
        const discountAmount = newPrices[index].discountAmount || 0;
        if (basePrice > 0) {
          newPrices[index].discountPercentage = ((basePrice - discountAmount) / basePrice) * 100;
        }
      }
      
      return { ...prev, materials: newPrices };
    });
    
    // Track pricing modifications
    trackFieldModification('pricing');
  };

  const addNewPrice = () => {
    setFormData(prev => ({
      ...prev,
      materials: [...prev.materials, { material: '', basePrice: 0, discountPercentage: 0, onDiscount: false, isActive: true }]
    }));
    
    // Track pricing modifications
    trackFieldModification('pricing');
  };

  const removePrice = (index) => {
    if (formData.materials.length > 1) {
      setFormData(prev => ({
        ...prev,
        materials: prev.materials.filter((_, i) => i !== index)
      }));
      
      // Track pricing modifications
      trackFieldModification('pricing');
    }
  };

  const validateForm = () => {
    const newErrors = {};
    
    if (!formData.name.trim()) newErrors.name = 'Product name is required';
    if (!formData.description.trim()) newErrors.description = 'Description is required';
    if (!formData.jeweleryType) newErrors.jeweleryType = 'Jewelry type is required';
    if (formData.gemStones.length === 0) newErrors.gemStones = 'At least one gemstone is required';
    
    // Validate images
    formData.productImages.forEach((image, index) => {
      if (!image.imgUrl.trim()) newErrors[`imageUrl_${index}`] = 'Image URL is required';
      if (!image.material) newErrors[`imageMaterial_${index}`] = 'Material is required';
    });
    
    // Validate prices
    formData.materials.forEach((price, index) => {
      if (!price.material) newErrors[`priceMaterial_${index}`] = 'Material is required';
      if (price.basePrice <= 0) newErrors[`priceBase_${index}`] = 'Base price must be greater than 0';
    });
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // In ProductModal.js, update the handleSubmit function
const handleSubmit = (e) => {
  e.preventDefault();
  
  if (validateForm()) {
    // Determine what type of edit this is
    let finalEditType = editMode.editType;
    
    // If we're editing but no specific edit type was detected, check if anything changed
    if (editMode.isEditing && !finalEditType) {
      const originalData = getOriginalProductData();
      if (originalData) {
        // Check if basic info changed
        const basicChanged = 
          formData.name !== originalData.name ||
          formData.description !== originalData.description ||
          formData.jeweleryType !== originalData.jeweleryType ||
          formData.isActive !== originalData.active ||
          JSON.stringify(formData.gemStones) !== JSON.stringify(originalData.gemStones);
        
        // Check if images changed
        const imagesChanged = 
          JSON.stringify(formData.productImages) !== JSON.stringify(originalData.productImages);
        
        // Check if pricing changed
        const pricingChanged = 
          JSON.stringify(formData.materials) !== JSON.stringify(originalData.materials);
        
        if (basicChanged && (imagesChanged || pricingChanged)) {
          finalEditType = 'full';
        } else if (basicChanged) {
          finalEditType = 'basic';
        } else if (imagesChanged) {
          finalEditType = 'images';
        } else if (pricingChanged) {
          finalEditType = 'pricing';
        }
      }
    }
    
    // Prepare data with edit mode information
    const saveData = {
      ...formData,
      id: product ? product.id : null,
      editType: finalEditType
    };
    
    onSave(saveData);
  }
};

  // Get the original product data from session storage
  const getOriginalProductData = () => {
    const originalData = sessionStorage.getItem('editingProductOriginalData');
    return originalData ? JSON.parse(originalData) : null;
  };

  return (
    <div className="modal-overlay">
      <div className="modal-content">
        <div className="modal-header">
          <h2 style={{color: 'white'}}>{product ? 'Edit Product' : 'Add New Product'}</h2>
          {editMode.isEditing && (
            <div className="edit-mode-indicator">
              <span>Editing: {editMode.editType || 'Select fields to edit'}</span>
            </div>
          )}
          <button className="modal-close" onClick={onClose}>
            <i className="fas fa-times"></i>
          </button>
        </div>
        
        <form onSubmit={handleSubmit} className="product-form">
          <div className="form-section">
            <h3 style={{color: 'white'}}>Basic Information</h3>
            
            <div className="form-group">
              <label style={{color: 'white'}}>Product Name *</label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleInputChange}
                className={errors.name ? 'error' : ''}
              />
              {errors.name && <span className="error-text">{errors.name}</span>}
            </div>
            
            <div className="form-group">
              <label style={{color: 'white'}}>Description *</label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleInputChange}
                rows="3"
                className={errors.description ? 'error' : ''}
              />
              {errors.description && <span className="error-text">{errors.description}</span>}
            </div>
            
            <div className="form-row">
              <div className="form-group">
                <label style={{color: 'white'}}>Jewelry Type *</label>
                <select
                  name="jeweleryType"
                  value={formData.jeweleryType}
                  onChange={handleInputChange}
                  className={errors.jeweleryType ? 'error' : ''}
                >
                  <option value="">Select Type</option>
                  {jewelryTypes.map(type => (
                    <option key={type} value={type}>{type}</option>
                  ))}
                </select>
                {errors.jeweleryType && <span className="error-text">{errors.jeweleryType}</span>}
              </div>
              
              <div className="form-group">
                <label style={{color: 'white'}}>Status</label>
                <div className="checkbox-group">
                  <label className="checkbox-label" style={{color: 'white'}}>
                    <input
                      type="checkbox"
                      name="isActive"
                      checked={formData.isActive}
                      onChange={handleInputChange}
                    />
                    <span className="checkmark">___</span>
                    Active Product
                  </label>
                </div>
              </div>
            </div>
          </div>
          
          <div className="form-section">
            <h3 style={{color: 'white'}}>Gemstones</h3>
            {errors.gemStones && <span className="error-text">{errors.gemStones}</span>}
            <div className="gemstones-grid">
              {gemstones.map(gemstone => (
                <label key={gemstone} className="checkbox-label" style={{color: 'white'}}>
                  <input
                    type="checkbox"
                    checked={formData.gemStones.includes(gemstone)}
                    onChange={() => handleGemstoneChange(gemstone)}
                  />
                  <span className="checkmark"></span>
                  {gemstone}
                </label>
              ))}
            </div>
          </div>
          
          <div className="form-section">
            <h3 style={{color: 'white'}}>Product Images</h3>
            <div className="images-container">
              {formData.productImages.map((image, index) => (
                <div key={index} className="image-input-group">
                  <div className="form-row">
                    <div className="form-group">
                      <label>Image URL *</label>
                      <input
                        type="url"
                        value={image.imgUrl}
                        onChange={(e) => handleImageChange(index, 'imgUrl', e.target.value)}
                        className={errors[`imageUrl_${index}`] ? 'error' : ''}
                        placeholder="https://example.com/image.jpg"
                      />
                      {errors[`imageUrl_${index}`] && (
                        <span className="error-text">{errors[`imageUrl_${index}`]}</span>
                      )}
                    </div>
                    
                    <div className="form-group">
                      <label>Material *</label>
                      <select
                        value={image.material}
                        onChange={(e) => handleImageChange(index, 'material', e.target.value)}
                        className={errors[`imageMaterial_${index}`] ? 'error' : ''}
                      >
                        <option value="">Select Material</option>
                        {materials.map(material => (
                          <option key={material} value={material}>{material}</option>
                        ))}
                      </select>
                      {errors[`imageMaterial_${index}`] && (
                        <span className="error-text">{errors[`imageMaterial_${index}`]}</span>
                      )}
                    </div>
                    
                    <div className="form-group">
                      <label style={{color: 'white'}}>Image Type</label>
                      <select
                        value={image.imageType}
                        onChange={(e) => handleImageChange(index, 'imageType', e.target.value)}
                      >
                        {imageTypes.map(type => (
                          <option key={type} value={type}>{type}</option>
                        ))}
                      </select>
                    </div>
                    
                    {formData.productImages.length > 1 && (
                      <button
                        type="button"
                        className="btn-icon btn-danger"
                        onClick={() => removeImage(index)}
                        title="Remove Image"
                      >
                        <i className="fas fa-trash"></i>
                      </button>
                    )}
                  </div>
                  
                  {image.imgUrl && (
                    <div className="image-preview">
                      <img src={image.imgUrl} alt="Preview" onError={(e) => {
                        e.target.style.display = 'none';
                      }} />
                    </div>
                  )}
                </div>
              ))}
              
              <button type="button" className="btn-secondary" onClick={addNewImage}>
                <i className="fas fa-plus"></i> Add Another Image
              </button>
            </div>
          </div>
          
          <div className="form-section">
            <h3 style={{color: 'white'}}>Pricing</h3>
            <div className="prices-container">
              {formData.materials.map((price, index) => (
                <div key={index} className="price-input-group">
                  <div className="form-row">
                    <div className="form-group">
                      <label>Material *</label>
                      <select
                        value={price.material}
                        onChange={(e) => handlePriceChange(index, 'material', e.target.value)}
                        className={errors[`priceMaterial_${index}`] ? 'error' : ''}
                      >
                        <option value="">Select Material</option>
                        {materials.map(material => (
                          <option key={material} value={material}>{material}</option>
                        ))}
                      </select>
                      {errors[`priceMaterial_${index}`] && (
                        <span className="error-text">{errors[`priceMaterial_${index}`]}</span>
                      )}
                    </div>
                    
                    <div className="form-group">
                      <label>Base Price ($) *</label>
                      <input
                        type="number"
                        step="0.01"
                        min="0"
                        value={price.basePrice}
                        onChange={(e) => handlePriceChange(index, 'basePrice', parseFloat(e.target.value))}
                        className={errors[`priceBase_${index}`] ? 'error' : ''}
                      />
                      {errors[`priceBase_${index}`] && (
                        <span className="error-text">{errors[`priceBase_${index}`]}</span>
                      )}
                    </div>
                    
                    <div className="form-group">
                      <label>Discount Percentage</label>
                      <input
                        type="number"
                        step="0.01"
                        min="0"
                        max="100"
                        value={price.discountPercentage}
                        onChange={(e) => handlePriceChange(index, 'discountPercentage', parseFloat(e.target.value))}
                      />
                    </div>
                    
                    <div className="form-group">
                      <label>Status</label>
                      <div className="checkbox-group">
                        <label className="checkbox-label">
                          <input
                            type="checkbox"
                            checked={price.isActive}
                            onChange={(e) => handlePriceChange(index, 'isActive', e.target.checked)}
                          />
                          <span className="checkmark"></span>
                          Active
                        </label>
                      </div>
                    </div>
                    
                    {formData.materials.length > 1 && (
                      <button
                        type="button"
                        className="btn-icon btn-danger"
                        onClick={() => removePrice(index)}
                        title="Remove Price"
                      >
                        <i className="fas fa-trash"></i>
                      </button>
                    )}
                  </div>
                  
                  {price.onDiscount && price.discountPercentage > 0 && (
                    <div className="discount-info">
                      <span>Discounted Price: ${(price.basePrice * (1 - price.discountPercentage / 100)).toFixed(2)}</span>
                    </div>
                  )}
                </div>
              ))}
              
              <button type="button" className="btn-secondary" onClick={addNewPrice}>
                <i className="fas fa-plus"></i> Add Another Price Variant
              </button>
            </div>
          </div>
          
          <div className="modal-actions">
            <button type="button" className="btn btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              {product ? 'Update Product' : 'Create Product'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ProductModal;