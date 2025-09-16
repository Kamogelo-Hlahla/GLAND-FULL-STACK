// components/InvoiceModal/InvoiceModal.js
import React from 'react';
import '../../../public/Styles/InvoiceModal.scss';

const InvoiceModal = ({ order, onClose, onPrint }) => {


  const customerInfo =  {
    email: order.customerEmail,
    address: order.shippingAddress,
    phone: 'Phone not available'
  };



  return (
    <div className="modal-overlay">
      <div className="modal-content">
        <div className="modal-header">
          <h2>Invoice Details - {order.id}</h2>
          <button className="close-btn" onClick={onClose}>
            <i className="fas fa-times"></i>
          </button>
        </div>
        
        <div className="modal-body">
          {/* Company and Customer Information */}
          <div className="info-sections">
            <div className="company-info">
              <h3>Luxury Jewelers</h3>
              <p>123 Diamond District</p>
              <p>New York, NY 10001</p>
              <p>Phone: (555) 999-JEWEL</p>
              <p>Email: sales@luxuryjewelers.com</p>
            </div>
            
            <div className="customer-info">
              <h3>Bill To:</h3>
              <p><strong>{order.customer}</strong></p>
              <p>{customerInfo.email}</p>
              <p>{customerInfo.phone}</p>
              <p>{customerInfo.address}</p>
            </div>
          </div>

          {/* Invoice Details */}
          <div className="invoice-details-grid">
            <div className="detail-row">
              <div className="detail-label">Invoice Number:</div>
              <div className="detail-value">{order.id}</div>
            </div>
            <div className="detail-row">
              <div className="detail-label">Invoice Date:</div>
              <div className="detail-value">{new Date(order.date).toLocaleDateString()}</div>
            </div>
            <div className="detail-row">
              <div className="detail-label">Due Date:</div>
              <div className="detail-value">{new Date(new Date(order.date).setDate(new Date(order.date).getDate() + 30)).toLocaleDateString()}</div>
            </div>
            <div className="detail-row">
              <div className="detail-label">Status:</div>
              <div className="detail-value">
                <span className={`status status-${order.status}`}>{order.status}</span>
              </div>
            </div>
            <div className="detail-row">
              <div className="detail-label">Payment Method:</div>
              <div className="detail-value">Credit Card</div>
            </div>
          </div>
          
          {/* Items Table */}
          <div className="items-section">
            <h3>Order Items</h3>
            <table className="items-table">
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Material</th>
                  <th>Price</th>
                  <th>Qty</th>
                  <th>Discount</th>
                  <th>Total</th>
                </tr>
              </thead>
              <tbody>
                {order.items.map(item => (
                  <tr key={item.id}>
                    <td>
                      <div className="product-cell">
                        <div className="product-image">
                          <img src={item.image} alt={item.name} />
                        </div>
                        <div className="product-details">
                          <div className="product-name">{item.name}</div>
                          <div className="product-id"></div>
                        </div>
                      </div>
                    </td>
                    <td>{item.material}</td>
                    <td>
                      <div className="price-details">
                        {item.onSale ? (
                          <>
                            <span className="original-price">{item.originalPrice}</span>
                            <span className="sale-price">{item.salePrice}</span>
                          </>
                        ) : (
                          <span className="regular-price">{item.originalPrice}</span>
                        )}
                      </div>
                    </td>
                    <td>{item.quantity}</td>
                    <td>
                      {item.onSale ? (
                        <span className="discount-badge">-{item.discountPercent}%</span>
                      ) : (
                        <span className="no-discount">-</span>
                      )}
                    </td>
                    <td>{item.subtotal}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          
          {/* Totals Section */}
          <div className="totals-section">
            <div className="totals-grid">
              <div className="total-row">
                <span>Subtotal:</span>
                <span>{order.subtotal}</span>
              </div>
              <div className="total-row">
                <span>Tax (15%):</span>
                <span>{order.tax}</span>
              </div>
              <div className="total-row">
                <span>Shipping:</span>
                <span>{order.shipping}</span>
              </div>
              <div className="total-row grand-total">
                <span>Total:</span>
                <span>{order.total}</span>
              </div>
            </div>
          </div>

          {/* Additional Information */}
          <div className="additional-info">
            <h3>Additional Information</h3>
            <div className="info-grid">
              <div className="info-item">
                <h4>Shipping Method</h4>
                <p>Express Shipping (2-3 business days)</p>
                <p>Tracking Number: LJ{order.id.replace('INV-', '')}US</p>
              </div>
              <div className="info-item">
                <h4>Notes</h4>
                <p>Thank you for your purchase! Each piece comes with a certificate of authenticity and a 2-year warranty.</p>
              </div>
              <div className="info-item">
                <h4>Return Policy</h4>
                <p>Returns accepted within 30 days of purchase. Items must be in original condition with all tags attached.</p>
              </div>
            </div>
          </div>
        </div>
        
        <div className="modal-footer">
          <button className="btn btn-secondary" onClick={onClose}>
            <i className="fas fa-times"></i> Close
          </button>
          <button className="btn btn-primary" onClick={onPrint}>
            <i className="fas fa-print"></i> Print Invoice
          </button>
        </div>
      </div>
    </div>
  );
};

export default InvoiceModal;