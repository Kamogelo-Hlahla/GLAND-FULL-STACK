import React, { useState, useEffect, useMemo } from 'react';
import '../../../public/styles/SalesManagement.scss';




const SalesManagement = () => {
  // Sample data with more realistic jewelry products
  const [products, setProducts] = useState([
    {
      id: 1,
      name: "Diamond Elegance Necklace",
      category: "Necklaces",
      sku: "NECK-001",
      materials: [
        { id: 1, name: "14K White Gold", price: 1299, image: "/images/necklace-wg.jpg", onSale: false, salePrice: null, saleSchedule: null, stock: 15 },
        { id: 2, name: "14K Yellow Gold", price: 1399, image: "/images/necklace-yg.jpg", onSale: true, salePrice: 1099, saleSchedule: null, stock: 8 },
        { id: 3, name: "14K Rose Gold", price: 1349, image: "/images/necklace-rg.jpg", onSale: false, salePrice: null, saleSchedule: null, stock: 12 },
        { id: 4, name: "Platinum", price: 1899, image: "/images/necklace-pl.jpg", onSale: true, salePrice: 1599, saleSchedule: null, stock: 5 }
      ]
    },
    {
      id: 2,
      name: "Sapphire Dream Ring",
      category: "Rings",
      sku: "RING-002",
      materials: [
        { id: 5, name: "14K White Gold", price: 899, image: "/images/ring-wg.jpg", onSale: false, salePrice: null, saleSchedule: null, stock: 20 },
        { id: 6, name: "Platinum", price: 1199, image: "/images/ring-pl.jpg", onSale: true, salePrice: 999, saleSchedule: null, stock: 7 },
        { id: 7, name: "14K Yellow Gold", price: 949, image: "/images/ring-yg.jpg", onSale: false, salePrice: null, saleSchedule: null, stock: 14 }
      ]
    },
    {
      id: 3,
      name: "Pearl Essence Earrings",
      category: "Earrings",
      sku: "EARR-003",
      materials: [
        { id: 8, name: "Sterling Silver", price: 459, image: "/images/earrings-ss.jpg", onSale: true, salePrice: 399, saleSchedule: null, stock: 25 },
        { id: 9, name: "14K White Gold", price: 699, image: "/images/earrings-wg.jpg", onSale: false, salePrice: null, saleSchedule: null, stock: 18 },
        { id: 10, name: "14K Yellow Gold", price: 749, image: "/images/earrings-yg.jpg", onSale: false, salePrice: null, saleSchedule: null, stock: 10 }
      ]
    },
    {
      id: 4,
      name: "Emerald Majesty Bracelet",
      category: "Bracelets",
      sku: "BRAC-004",
      materials: [
        { id: 11, name: "14K White Gold", price: 1599, image: "/images/bracelet-wg.jpg", onSale: false, salePrice: null, saleSchedule: null, stock: 6 },
        { id: 12, name: "14K Yellow Gold", price: 1699, image: "/images/bracelet-yg.jpg", onSale: false, salePrice: null, saleSchedule: null, stock: 9 }
      ]
    }
  ]);

  const [notifiedCustomers, setNotifiedCustomers] = useState([
    { id: 1, name: "Sarah Johnson", email: "sarah@example.com", product: "Diamond Elegance Necklace (14K Yellow Gold)", notified: "2023-10-15", status: "Viewed", cartItems: [{id: 12, name: "Diamond Elegance Necklace (14K Yellow Gold)"}] },
    { id: 2, name: "Michael Chen", email: "michael@example.com", product: "Sapphire Dream Ring (Platinum)", notified: "2023-10-14", status: "Purchased", cartItems: [{id: 8, name: "Sapphire Dream Ring (Platinum)"}, {id: 15, name: "Pearl Essence Earrings (Sterling Silver)"}] },
    { id: 3, name: "Emma Wilson", email: "emma@example.com", product: "Pearl Essence Earrings (Sterling Silver)", notified: "2023-10-13", status: "Notified", cartItems: [{id: 15, name: "Pearl Essence Earrings (Sterling Silver)"}] }
  ]);

  const [scheduledSales, setScheduledSales] = useState([]);
  const [activeTab, setActiveTab] = useState('products');
  
  // Selection states
  const [selectedProducts, setSelectedProducts] = useState([]);
  const [selectedMaterials, setSelectedMaterials] = useState([]);
  const [selectAll, setSelectAll] = useState(false);
  
  // Search and filter states
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [saleStatusFilter, setSaleStatusFilter] = useState('all');
  const [materialFilter, setMaterialFilter] = useState('all');
  
  // Sale configuration
  const [saleConfig, setSaleConfig] = useState({
    type: 'percentage',
    value: 15,
    fixedAmount: 0,
    startDate: new Date().toISOString().split('T')[0],
    endDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    name: ''
  });

  // Get all unique categories
  const categories = useMemo(() => {
    return ['all', ...new Set(products.map(product => product.category))];
  }, [products]);

  // Get all unique materials
  const materials = useMemo(() => {
    return ['all', ...new Set(products.flatMap(product => 
      product.materials.map(material => material.name)
    ))];
  }, [products]);

  // Filter products based on search and filters
  const filteredProducts = useMemo(() => {
    return products.filter(product => {
      // Category filter
      if (categoryFilter !== 'all' && product.category !== categoryFilter) {
        return false;
      }
      
      // Search term
      if (searchTerm && !product.name.toLowerCase().includes(searchTerm.toLowerCase()) && 
          !product.sku.toLowerCase().includes(searchTerm.toLowerCase())) {
        return false;
      }
      
      // Check if any material matches sale status filter
      if (saleStatusFilter !== 'all') {
        const hasMatchingMaterial = product.materials.some(material => {
          if (saleStatusFilter === 'onSale') return material.onSale;
          if (saleStatusFilter === 'notOnSale') return !material.onSale;
          return true;
        });
        
        if (!hasMatchingMaterial) return false;
      }
      
      // Material filter
      if (materialFilter !== 'all') {
        const hasMatchingMaterial = product.materials.some(material => 
          material.name === materialFilter
        );
        
        if (!hasMatchingMaterial) return false;
      }
      
      return true;
    });
  }, [products, searchTerm, categoryFilter, saleStatusFilter, materialFilter]);

  // Calculate sale price based on configuration
  const calculateSalePrice = (originalPrice) => {
    if (saleConfig.type === 'percentage') {
      return Math.round(originalPrice * (1 - saleConfig.value / 100));
    } else if (saleConfig.type === 'fixed') {
      return Math.max(0, originalPrice - saleConfig.fixedAmount);
    } else if (saleConfig.type === 'fixedPrice') {
      return saleConfig.fixedAmount;
    }
    return originalPrice;
  };

  // Apply sale to selected items
  const applySaleToSelection = () => {
    setProducts(prev => prev.map(product => {
      // Check if entire product is selected
      const isProductSelected = selectedProducts.includes(product.id);
      
      return {
        ...product,
        materials: product.materials.map(material => {
          // Check if this specific material is selected
          const isMaterialSelected = selectedMaterials.includes(material.id);
          
          if (isProductSelected || isMaterialSelected) {
            return {
              ...material,
              onSale: true,
              salePrice: calculateSalePrice(material.price),
              saleSchedule: {
                startDate: saleConfig.startDate,
                endDate: saleConfig.endDate
              }
            };
          }
          return material;
        })
      };
    }));
    
    // Clear selection after applying
    setSelectedProducts([]);
    setSelectedMaterials([]);
    setSelectAll(false);
  };

  // Remove sale from selected items
  const removeSaleFromSelection = () => {
    setProducts(prev => prev.map(product => {
      const isProductSelected = selectedProducts.includes(product.id);
      
      return {
        ...product,
        materials: product.materials.map(material => {
          const isMaterialSelected = selectedMaterials.includes(material.id);
          
          if (isProductSelected || isMaterialSelected) {
            return {
              ...material,
              onSale: false,
              salePrice: null,
              saleSchedule: null
            };
          }
          return material;
        })
      };
    }));
    
    // Clear selection after applying
    setSelectedProducts([]);
    setSelectedMaterials([]);
    setSelectAll(false);
  };

  // Toggle selection of all products
  const toggleSelectAll = () => {
    if (selectAll) {
      setSelectedProducts([]);
      setSelectedMaterials([]);
    } else {
      const allProductIds = filteredProducts.map(p => p.id);
      const allMaterialIds = filteredProducts.flatMap(p => p.materials.map(m => m.id));
      setSelectedProducts(allProductIds);
      setSelectedMaterials(allMaterialIds);
    }
    setSelectAll(!selectAll);
  };

  // Toggle selection of a product
  const toggleProductSelection = (productId) => {
    if (selectedProducts.includes(productId)) {
      setSelectedProducts(selectedProducts.filter(id => id !== productId));
      
      // Also remove any materials from this product
      const product = products.find(p => p.id === productId);
      if (product) {
        const materialIds = product.materials.map(m => m.id);
        setSelectedMaterials(selectedMaterials.filter(id => !materialIds.includes(id)));
      }
    } else {
      setSelectedProducts([...selectedProducts, productId]);
    }
  };

  // Toggle selection of a material
  const toggleMaterialSelection = (materialId, productId) => {
    if (selectedMaterials.includes(materialId)) {
      setSelectedMaterials(selectedMaterials.filter(id => id !== materialId));
      
      // If all materials of a product are deselected, deselect the product too
      const product = products.find(p => p.id === productId);
      if (product && selectedProducts.includes(productId)) {
        const allMaterialIds = product.materials.map(m => m.id);
        const hasSelectedMaterials = allMaterialIds.some(id => selectedMaterials.includes(id) && id !== materialId);
        if (!hasSelectedMaterials) {
          setSelectedProducts(selectedProducts.filter(id => id !== productId));
        }
      }
    } else {
      setSelectedMaterials([...selectedMaterials, materialId]);
      
      // If all materials of a product are selected, select the product too
      const product = products.find(p => p.id === productId);
      if (product && !selectedProducts.includes(productId)) {
        const allMaterialIds = product.materials.map(m => m.id);
        const allSelected = allMaterialIds.every(id => 
          id === materialId || selectedMaterials.includes(id)
        );
        if (allSelected) {
          setSelectedProducts([...selectedProducts, productId]);
        }
      }
    }
  };

  // Check if a product is fully selected
  const isProductFullySelected = (productId) => {
    const product = products.find(p => p.id === productId);
    if (!product) return false;
    
    return product.materials.every(material => 
      selectedMaterials.includes(material.id)
    );
  };

  // Check if a product is partially selected
  const isProductPartiallySelected = (productId) => {
    const product = products.find(p => p.id === productId);
    if (!product) return false;
    
    const hasSomeSelected = product.materials.some(material => 
      selectedMaterials.includes(material.id)
    );
    
    const hasSomeDeselected = product.materials.some(material => 
      !selectedMaterials.includes(material.id)
    );
    
    return hasSomeSelected && hasSomeDeselected;
  };

  // Create a new scheduled sale
  const createScheduledSale = () => {
    const newSale = {
      id: Date.now(),
      name: saleConfig.name || `Sale ${new Date().toLocaleDateString()}`,
      productIds: selectedProducts,
      materialIds: selectedMaterials,
      startDate: saleConfig.startDate,
      endDate: saleConfig.endDate,
      type: saleConfig.type,
      value: saleConfig.type === 'percentage' ? saleConfig.value : saleConfig.fixedAmount,
      active: false
    };
    
    setScheduledSales([...scheduledSales, newSale]);
    
    // Clear selection
    setSelectedProducts([]);
    setSelectedMaterials([]);
    setSelectAll(false);
  };

  return (
    <div className="sales-management">
      <div className="page-header">
        <h2>Sales Management</h2>
        <p>Manage product sales and promotions across your jewelry collection</p>
      </div>

      <div className="tabs">
        <button 
          className={activeTab === 'products' ? 'active' : ''} 
          onClick={() => setActiveTab('products')}
        >
          <i className="icon-products"></i>
          Products & Variants
        </button>
        <button 
          className={activeTab === 'scheduled' ? 'active' : ''} 
          onClick={() => setActiveTab('scheduled')}
        >
          <i className="icon-calendar"></i>
          Scheduled Sales
        </button>
        <button 
          className={activeTab === 'customers' ? 'active' : ''} 
          onClick={() => setActiveTab('customers')}
        >
          <i className="icon-customers"></i>
          Customer Notifications
        </button>
        <button 
          className={activeTab === 'analytics' ? 'active' : ''} 
          onClick={() => setActiveTab('analytics')}
        >
          <i className="icon-analytics"></i>
          Sales Analytics
        </button>
      </div>

      {activeTab === 'products' && (
        <div className="products-section">
          <div className="controls-panel">
            <div className="panel-header">
              <h3>Filters & Configuration</h3>
              <p>Refine products and configure sales</p>
            </div>
            
            <div className="filters-row">
              <div className="search-box">
                <i className="icon-search"></i>
                <input
                  type="text"
                  placeholder="Search products or SKU..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
              
              <div className="filter-group">
                <label>Category</label>
                <select value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)}>
                  {categories.map(category => (
                    <option key={category} value={category}>
                      {category === 'all' ? 'All Categories' : category}
                    </option>
                  ))}
                </select>
              </div>
              
              <div className="filter-group">
                <label>Sale Status</label>
                <select value={saleStatusFilter} onChange={(e) => setSaleStatusFilter(e.target.value)}>
                  <option value="all">All Statuses</option>
                  <option value="onSale">On Sale</option>
                  <option value="notOnSale">Not On Sale</option>
                </select>
              </div>
              
              <div className="filter-group">
                <label>Material</label>
                <select value={materialFilter} onChange={(e) => setMaterialFilter(e.target.value)}>
                  {materials.map(material => (
                    <option key={material} value={material}>
                      {material === 'all' ? 'All Materials' : material}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            
            <div className="selection-info">
              <div className="selection-header">
                <span className="selection-count">
                  {selectedProducts.length} products, {selectedMaterials.length} variants selected
                </span>
                <button 
                  className="btn-select-all"
                  onClick={toggleSelectAll}
                >
                  {selectAll ? 'Deselect All' : 'Select All'}
                </button>
              </div>
              
              {selectedProducts.length > 0 || selectedMaterials.length > 0 ? (
                <div className="selection-actions">
                  <button 
                    className="btn-primary"
                    onClick={applySaleToSelection}
                  >
                    <i className="icon-sale"></i>
                    Apply Sale to Selected
                  </button>
                  <button 
                    className="btn-secondary"
                    onClick={removeSaleFromSelection}
                  >
                    <i className="icon-remove"></i>
                    Remove Sale
                  </button>
                </div>
              ) : (
                <p className="selection-hint">Select products or variants to apply sales</p>
              )}
            </div>
            
            <div className="sale-configuration">
              <div className="config-header">
                <h4>Sale Configuration</h4>
                <p>Set up sale parameters for selected items</p>
              </div>
              
              <div className="config-fields">
                <div className="field-group">
                  <label>Sale Type</label>
                  <select 
                    value={saleConfig.type} 
                    onChange={(e) => setSaleConfig({...saleConfig, type: e.target.value})}
                  >
                    <option value="percentage">Percentage Discount</option>
                    <option value="fixed">Fixed Amount Discount</option>
                    <option value="fixedPrice">Fixed Sale Price</option>
                  </select>
                </div>
                
                {saleConfig.type === 'percentage' && (
                  <div className="field-group">
                    <label>Discount Percentage</label>
                    <div className="input-with-suffix">
                      <input 
                        type="number" 
                        min="0" 
                        max="100" 
                        value={saleConfig.value} 
                        onChange={(e) => setSaleConfig({...saleConfig, value: parseInt(e.target.value)})}
                      />
                      <span>%</span>
                    </div>
                  </div>
                )}
                
                {(saleConfig.type === 'fixed' || saleConfig.type === 'fixedPrice') && (
                  <div className="field-group">
                    <label>
                      {saleConfig.type === 'fixed' ? 'Discount Amount' : 'Sale Price'}
                    </label>
                    <div className="input-with-prefix">
                      <span>$</span>
                      <input 
                        type="number" 
                        min="0" 
                        value={saleConfig.type === 'fixed' ? saleConfig.value : saleConfig.fixedAmount} 
                        onChange={(e) => {
                          if (saleConfig.type === 'fixed') {
                            setSaleConfig({...saleConfig, value: parseInt(e.target.value)});
                          } else {
                            setSaleConfig({...saleConfig, fixedAmount: parseInt(e.target.value)});
                          }
                        }}
                      />
                    </div>
                  </div>
                )}
                
                <div className="field-group">
                  <label>Start Date</label>
                  <input 
                    type="date" 
                    value={saleConfig.startDate} 
                    onChange={(e) => setSaleConfig({...saleConfig, startDate: e.target.value})}
                  />
                </div>
                
                <div className="field-group">
                  <label>End Date</label>
                  <input 
                    type="date" 
                    value={saleConfig.endDate} 
                    onChange={(e) => setSaleConfig({...saleConfig, endDate: e.target.value})}
                  />
                </div>
                
                <div className="field-group">
                  <label>Sale Name (for scheduled sales)</label>
                  <input 
                    type="text" 
                    placeholder="e.g., Summer Sale, Holiday Promotion"
                    value={saleConfig.name}
                    onChange={(e) => setSaleConfig({...saleConfig, name: e.target.value})}
                  />
                </div>
                
                <div className="field-group">
                  <button 
                    className="btn-tertiary"
                    onClick={createScheduledSale}
                    disabled={selectedProducts.length === 0 && selectedMaterials.length === 0}
                  >
                    <i className="icon-schedule"></i>
                    Schedule Sale
                  </button>
                </div>
              </div>
            </div>
          </div>
          
          <div className="products-grid">
            <div className="grid-header">
              <h3>Products ({filteredProducts.length})</h3>
              <div className="view-options">
                <button className="view-option active">
                  <i className="icon-grid"></i>
                </button>
                <button className="view-option">
                  <i className="icon-list"></i>
                </button>
              </div>
            </div>
            
            {filteredProducts.map(product => (
              <div key={product.id} className="product-card">
                <div className="product-header">
                  <div className="product-select">
                    <input
                      type="checkbox"
                      checked={selectedProducts.includes(product.id) || isProductFullySelected(product.id)}
                      ref={input => {
                        if (input) {
                          input.indeterminate = isProductPartiallySelected(product.id);
                        }
                      }}
                      onChange={() => toggleProductSelection(product.id)}
                    />
                  </div>
                  
                  <div className="product-info">
                    <h4>{product.name}</h4>
                    <div className="product-meta">
                      <span className="category">{product.category}</span>
                      <span className="sku">{product.sku}</span>
                    </div>
                  </div>
                  
                  <div className="product-actions">
                    <button 
                      className="btn-secondary"
                      onClick={() => {
                        setSelectedProducts([...selectedProducts, product.id]);
                        setSelectedMaterials([
                          ...selectedMaterials, 
                          ...product.materials.map(m => m.id)
                        ]);
                      }}
                    >
                      <i className="icon-select-all"></i>
                      Select All Variants
                    </button>
                  </div>
                </div>
                
                <div className="variants-list">
                  {product.materials.map(material => (
                    <div key={material.id} className={`variant-item ${material.onSale ? 'on-sale' : ''}`}>
                      <div className="variant-select">
                        <input
                          type="checkbox"
                          checked={selectedMaterials.includes(material.id)}
                          onChange={() => toggleMaterialSelection(material.id, product.id)}
                        />
                      </div>
                      
                      <div className="variant-image">
                        <img src={material.image || '/images/placeholder.jpg'} alt={material.name} />
                      </div>
                      
                      <div className="variant-details">
                        <h5>{material.name}</h5>
                        <div className="price-info">
                          <span className={material.onSale ? 'original-price' : 'current-price'}>
                            ${material.price}
                          </span>
                          {material.onSale && (
                            <span className="sale-price">
                              ${material.salePrice} 
                              <span className="discount-badge">
                                {Math.round((1 - material.salePrice/material.price) * 100)}% off
                              </span>
                            </span>
                          )}
                        </div>
                        <div className="stock-info">
                          <span className={material.stock > 5 ? 'in-stock' : 'low-stock'}>
                            {material.stock > 5 ? 'In Stock' : 'Low Stock'} • {material.stock} available
                          </span>
                        </div>
                        {material.saleSchedule && (
                          <div className="sale-schedule">
                            <i className="icon-clock"></i>
                            <small>
                              Sale: {new Date(material.saleSchedule.startDate).toLocaleDateString()} - {new Date(material.saleSchedule.endDate).toLocaleDateString()}
                            </small>
                          </div>
                        )}
                      </div>
                      
                      <div className="variant-actions">
                        <div className="sale-toggle">
                          <label className="toggle-switch">
                            <input 
                              type="checkbox" 
                              checked={material.onSale} 
                              onChange={(e) => {
                                if (e.target.checked) {
                                  setProducts(prev => prev.map(p => {
                                    if (p.id === product.id) {
                                      return {
                                        ...p,
                                        materials: p.materials.map(m => {
                                          if (m.id === material.id) {
                                            return {
                                              ...m,
                                              onSale: true,
                                              salePrice: calculateSalePrice(material.price),
                                              saleSchedule: {
                                                startDate: saleConfig.startDate,
                                                endDate: saleConfig.endDate
                                              }
                                            };
                                          }
                                          return m;
                                        })
                                      };
                                    }
                                    return p;
                                  }));
                                } else {
                                  setProducts(prev => prev.map(p => {
                                    if (p.id === product.id) {
                                      return {
                                        ...p,
                                        materials: p.materials.map(m => {
                                          if (m.id === material.id) {
                                            return {
                                              ...m,
                                              onSale: false,
                                              salePrice: null,
                                              saleSchedule: null
                                            };
                                          }
                                          return m;
                                        })
                                      };
                                    }
                                    return p;
                                  }));
                                }
                              }}
                            />
                            <span className="slider"></span>
                          </label>
                          <span className="status-label">
                            {material.onSale ? 'On Sale' : 'Regular Price'}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
            
            {filteredProducts.length === 0 && (
              <div className="empty-state">
                <div className="empty-icon">
                  <i className="icon-search"></i>
                </div>
                <h4>No products found</h4>
                <p>Try adjusting your search or filters to find what you're looking for</p>
                <button className="btn-secondary" onClick={() => {
                  setSearchTerm('');
                  setCategoryFilter('all');
                  setSaleStatusFilter('all');
                  setMaterialFilter('all');
                }}>
                  Clear All Filters
                </button>
              </div>
            )}
          </div>
        </div>
      )}
      
      {activeTab === 'customers' && (
        <div className="customers-section">
          <div className="section-header">
            <h3>Customers Notified About Sales</h3>
            <p>These customers were automatically notified about items in their cart going on sale</p>
          </div>
          
          <div className="customers-table-container">
            <div className="table-actions">
              <div className="table-search">
                <i className="icon-search"></i>
                <input type="text" placeholder="Search customers..." />
              </div>
              <div className="table-filters">
                <select>
                  <option>All Statuses</option>
                  <option>Viewed</option>
                  <option>Purchased</option>
                  <option>Notified</option>
                </select>
              </div>
            </div>
            
            <div className="customers-table">
              <table>
                <thead>
                  <tr>
                    <th>Customer Name</th>
                    <th>Email</th>
                    <th>Product</th>
                    <th>Notified On</th>
                    <th>Status</th>
                    <th>Cart Items</th>
                  </tr>
                </thead>
                <tbody>
                  {notifiedCustomers.map(customer => (
                    <tr key={customer.id}>
                      <td>
                        <div className="customer-name">
                          <div className="avatar">
                            {customer.name.charAt(0)}
                          </div>
                          {customer.name}
                        </div>
                      </td>
                      <td>{customer.email}</td>
                      <td>{customer.product}</td>
                      <td>{customer.notified}</td>
                      <td>
                        <span className={`status-badge ${customer.status.toLowerCase().replace(' ', '-')}`}>
                          {customer.status}
                        </span>
                      </td>
                      <td>
                        <div className="cart-items">
                          {customer.cartItems.map(item => (
                            <span key={item.id} className="cart-item-tag">{item.name}</span>
                          ))}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            
            <div className="table-pagination">
              <button className="btn-pagination">
                <i className="icon-chevron-left"></i>
              </button>
              <span className="pagination-info">Page 1 of 1</span>
              <button className="btn-pagination">
                <i className="icon-chevron-right"></i>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SalesManagement;