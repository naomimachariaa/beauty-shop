import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  fetchHomeData,
  fetchProducts,
  createProduct,
  deleteProduct,
  formatKES,
} from '../api';

export default function ManageProducts() {
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [loadingList, setLoadingList] = useState(true);

  // Form State
  const [name, setName] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [price, setPrice] = useState('');
  const [oldPrice, setOldPrice] = useState('');
  const [discountBadge, setDiscountBadge] = useState('');
  const [stock, setStock] = useState(30);
  const [shortDescription, setShortDescription] = useState('');

  // Image Input Mode: 'file' or 'url'
  const [imageMode, setImageMode] = useState('file');
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState('');
  const [imageUrl, setImageUrl] = useState('');

  // Merchandising Flags
  const [isBestseller, setIsBestseller] = useState(true);
  const [isNewArrival, setIsNewArrival] = useState(true);
  const [isDealOfDay, setIsDealOfDay] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [statusMsg, setStatusMsg] = useState({ text: '', error: false });

  const loadData = async () => {
    setLoadingList(true);
    try {
      const [homeRes, prodRes] = await Promise.all([
        fetchHomeData(),
        fetchProducts('All', ''),
      ]);
      const cats = homeRes.categories || [];
      setCategories(cats);
      if (cats.length > 0 && !categoryId) {
        setCategoryId(String(cats[0].id));
      }
      setProducts(prodRes);
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingList(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      setImageFile(file);
      setImagePreview(URL.createObjectURL(file));
    }
  };

  const compressImageToDataUrl = (file) =>
    new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (event) => {
        const img = new Image();
        img.onload = () => {
          const maxWidth = 600;
          const scale = img.width > maxWidth ? maxWidth / img.width : 1;
          const canvas = document.createElement('canvas');
          canvas.width = Math.round(img.width * scale);
          canvas.height = Math.round(img.height * scale);

          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          resolve(canvas.toDataURL('image/jpeg', 0.75));
        };
        img.onerror = () => reject(new Error('Could not read image file.'));
        img.src = event.target.result;
      };
      reader.onerror = () => reject(new Error('Failed to load file.'));
      reader.readAsDataURL(file);
    });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatusMsg({ text: '', error: false });

    if (imageMode === 'file' && !imageFile) {
      setStatusMsg({ text: 'Please select a product image file to upload.', error: true });
      return;
    }
    if (imageMode === 'url' && !imageUrl.trim()) {
      setStatusMsg({ text: 'Please paste a valid product image URL.', error: true });
      return;
    }

    setSubmitting(true);
    try {
      let finalImageUrl = imageUrl.trim();

      if (imageMode === 'file' && imageFile) {
        finalImageUrl = await compressImageToDataUrl(imageFile);
      }

      const formData = new FormData();
      formData.append('name', name.trim());
      formData.append('category', categoryId);
      formData.append('price', price);
      if (oldPrice) formData.append('old_price', oldPrice);
      if (discountBadge.trim()) formData.append('discount_badge', discountBadge.trim());
      formData.append('stock', stock);
      formData.append('short_description', shortDescription.trim());
      formData.append('is_bestseller', isBestseller);
      formData.append('is_new_arrival', isNewArrival);
      formData.append('is_deal_of_day', isDealOfDay);
      formData.append('image_url', finalImageUrl);

      const created = await createProduct(formData);
      setProducts((prev) => [created, ...prev]);

      // Reset form fields
      setName('');
      setPrice('');
      setOldPrice('');
      setDiscountBadge('');
      setStock(30);
      setShortDescription('');
      setImageFile(null);
      setImagePreview('');
      setImageUrl('');
      setStatusMsg({ text: `"${created.name}" added to Beauty Shop!`, error: false });
    } catch (err) {
      setStatusMsg({ text: err.message, error: true });
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (product) => {
    if (!window.confirm(`Remove "${product.name}" from the catalog?`)) return;
    try {
      await deleteProduct(product.id);
      setProducts((prev) => prev.filter((p) => p.id !== product.id));
    } catch (err) {
      alert(err.message);
    }
  };

  return (
    <div>
      {/* Header Banner */}
      <section className="bg-brand-cream py-4 border-bottom">
        <div className="container d-flex flex-wrap justify-content-between align-items-center gap-3">
          <div>
            <small className="text-muted fw-semibold text-uppercase">Inventory &amp; Catalog</small>
            <h1 className="fw-bold mb-0">
              Store <span className="text-brand-gold">Manager</span>
            </h1>
          </div>
          <Link to="/shop" className="btn btn-brand btn-sm">
            View Live Shop <i className="bi bi-arrow-right ms-1"></i>
          </Link>
        </div>
      </section>

      <section className="container py-5">
        <div className="row g-5">
          {/* Left Column: Add New Product Form */}
          <div className="col-lg-5">
            <div className="card border-0 shadow-sm rounded-4 overflow-hidden">
              <div className="bg-brand-green text-white p-3 px-4">
                <h5 className="fw-bold mb-0">
                  <i className="bi bi-plus-circle text-brand-gold me-2"></i>Add Beauty Product
                </h5>
              </div>

              <div className="card-body p-4">
                {statusMsg.text && (
                  <div className={`alert ${statusMsg.error ? 'alert-danger' : 'alert-success'} py-2 small`}>
                    {statusMsg.text}
                  </div>
                )}

                <form onSubmit={handleSubmit}>
                  <div className="mb-3">
                    <label className="form-label small fw-semibold">Product Name *</label>
                    <input
                      type="text"
                      required
                      className="form-control rounded-3"
                      placeholder="e.g. Hyaluronic Glow Serum"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                    />
                  </div>

                  <div className="row g-2 mb-3">
                    <div className="col-7">
                      <label className="form-label small fw-semibold">Category *</label>
                      <select
                        required
                        className="form-select rounded-3"
                        value={categoryId}
                        onChange={(e) => setCategoryId(e.target.value)}
                      >
                        {categories.map((cat) => (
                          <option key={cat.id} value={cat.id}>
                            {cat.name}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="col-5">
                      <label className="form-label small fw-semibold">Stock Qty *</label>
                      <input
                        type="number"
                        min="0"
                        required
                        className="form-control rounded-3"
                        value={stock}
                        onChange={(e) => setStock(e.target.value)}
                      />
                    </div>
                  </div>

                  <div className="row g-2 mb-3">
                    <div className="col-4">
                      <label className="form-label small fw-semibold">Price (KES) *</label>
                      <input
                        type="number"
                        min="1"
                        step="0.01"
                        required
                        className="form-control rounded-3"
                        placeholder="2500"
                        value={price}
                        onChange={(e) => setPrice(e.target.value)}
                      />
                    </div>
                    <div className="col-4">
                      <label className="form-label small fw-semibold">Old Price</label>
                      <input
                        type="number"
                        min="0"
                        step="0.01"
                        className="form-control rounded-3"
                        placeholder="3100"
                        value={oldPrice}
                        onChange={(e) => setOldPrice(e.target.value)}
                      />
                    </div>
                    <div className="col-4">
                      <label className="form-label small fw-semibold">Badge</label>
                      <input
                        type="text"
                        className="form-control rounded-3"
                        placeholder="20% OFF"
                        value={discountBadge}
                        onChange={(e) => setDiscountBadge(e.target.value)}
                      />
                    </div>
                  </div>

                  {/* Image Source Toggle: File Upload vs Image URL */}
                  <div className="mb-3">
                    <label className="form-label small fw-semibold d-block">Product Image *</label>
                    <div className="btn-group btn-group-sm w-100 mb-2">
                      <button
                        type="button"
                        onClick={() => setImageMode('file')}
                        className={`btn ${imageMode === 'file' ? 'btn-brand' : 'btn-outline-secondary'}`}
                      >
                        <i className="bi bi-upload me-1"></i> Upload Photo
                      </button>
                      <button
                        type="button"
                        onClick={() => setImageMode('url')}
                        className={`btn ${imageMode === 'url' ? 'btn-brand' : 'btn-outline-secondary'}`}
                      >
                        <i className="bi bi-link-45deg me-1"></i> Paste Image URL
                      </button>
                    </div>

                    {imageMode === 'file' ? (
                      <>
                        <input
                          type="file"
                          accept="image/*"
                          className="form-control form-control-sm rounded-3"
                          onChange={handleFileChange}
                        />
                        {imagePreview && (
                          <img
                            src={imagePreview}
                            alt="Preview"
                            className="mt-2 rounded-3 border"
                            style={{ height: '110px', width: '110px', objectFit: 'cover' }}
                          />
                        )}
                      </>
                    ) : (
                      <>
                        <input
                          type="url"
                          className="form-control form-control-sm rounded-3"
                          placeholder="https://images.unsplash.com/..."
                          value={imageUrl}
                          onChange={(e) => setImageUrl(e.target.value)}
                        />
                        {imageUrl && (
                          <img
                            src={imageUrl}
                            alt="URL Preview"
                            className="mt-2 rounded-3 border"
                            style={{ height: '110px', width: '110px', objectFit: 'cover' }}
                          />
                        )}
                      </>
                    )}
                  </div>

                  <div className="mb-3">
                    <label className="form-label small fw-semibold">Short Description</label>
                    <textarea
                      rows="2"
                      className="form-control rounded-3"
                      placeholder="Key botanical ingredients, skin type, benefits..."
                      value={shortDescription}
                      onChange={(e) => setShortDescription(e.target.value)}
                    ></textarea>
                  </div>

                  {/* Homepage Placement Checkboxes */}
                  <div className="bg-brand-cream rounded-3 p-3 mb-4">
                    <small className="fw-bold text-brand-green d-block mb-2">
                      Homepage Section Placement
                    </small>
                    <div className="form-check">
                      <input
                        className="form-check-input"
                        type="checkbox"
                        id="chkBest"
                        checked={isBestseller}
                        onChange={(e) => setIsBestseller(e.target.checked)}
                      />
                      <label className="form-check-label small" htmlFor="chkBest">
                        Feature in <strong>Our Best Sellers</strong>
                      </label>
                    </div>
                    <div className="form-check">
                      <input
                        className="form-check-input"
                        type="checkbox"
                        id="chkNew"
                        checked={isNewArrival}
                        onChange={(e) => setIsNewArrival(e.target.checked)}
                      />
                      <label className="form-check-label small" htmlFor="chkNew">
                        Feature in <strong>New Arrival Products</strong>
                      </label>
                    </div>
                    <div className="form-check">
                      <input
                        className="form-check-input"
                        type="checkbox"
                        id="chkDeal"
                        checked={isDealOfDay}
                        onChange={(e) => setIsDealOfDay(e.target.checked)}
                      />
                      <label className="form-check-label small" htmlFor="chkDeal">
                        Feature in <strong>Deals of the Day</strong>
                      </label>
                    </div>
                  </div>

                  <button type="submit" disabled={submitting} className="btn btn-brand w-100 py-2">
                    {submitting ? 'Saving Product...' : 'Publish Product to Store'}
                  </button>
                </form>
              </div>
            </div>
          </div>

          {/* Right Column: Current Store Inventory */}
          <div className="col-lg-7">
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h5 className="fw-bold mb-0">Current Catalog ({products.length})</h5>
            </div>

            {loadingList ? (
              <div className="text-center py-5">
                <div className="spinner-border text-success"></div>
              </div>
            ) : (
              <div className="table-responsive bg-white rounded-4 shadow-sm border">
                <table className="table align-middle mb-0">
                  <thead className="bg-brand-cream small text-muted">
                    <tr>
                      <th>Product</th>
                      <th>Category</th>
                      <th>Price</th>
                      <th>Tags</th>
                      <th className="text-end">Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {products.map((item) => (
                      <tr key={item.id}>
                        <td>
                          <div className="d-flex align-items-center gap-2">
                            <img
                              src={item.image_url}
                              alt={item.name}
                              className="rounded-3"
                              style={{ width: '46px', height: '46px', objectFit: 'cover' }}
                            />
                            <div>
                              <div className="fw-bold small">{item.name}</div>
                              <small className="text-muted">Stock: {item.stock}</small>
                            </div>
                          </div>
                        </td>
                        <td className="small">{item.category_name}</td>
                        <td className="fw-bold text-brand-green small">{formatKES(item.price)}</td>
                        <td>
                          <div className="d-flex flex-wrap gap-1">
                            {item.is_bestseller && (
                              <span className="badge bg-success-subtle text-success">Best</span>
                            )}
                            {item.is_new_arrival && (
                              <span className="badge bg-warning-subtle text-dark">New</span>
                            )}
                            {item.is_deal_of_day && (
                              <span className="badge bg-danger-subtle text-danger">Deal</span>
                            )}
                          </div>
                        </td>
                        <td className="text-end">
                          <button
                            type="button"
                            onClick={() => handleDelete(item)}
                            className="btn btn-sm btn-outline-danger rounded-pill"
                            title="Delete product"
                          >
                            <i className="bi bi-trash"></i>
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}