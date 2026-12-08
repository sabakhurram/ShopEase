
import { useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  Package,
  ShoppingCart,
  Users,
  ChartNoAxesCombined,
  Settings,
  LogOut,
  Menu,
  X,
  Bell,
} from "lucide-react";
import React, { useState, useEffect } from "react";
import { getAdminDashboard, getAllProducts,
  addProduct,
  updateProduct,
  deleteProduct, } from "../services/api";
import { useAuth } from "../context/AuthContext";
import "./AdminDashboard.css";

const navigation = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "products", label: "Products", icon: Package },
  { id: "orders", label: "Orders", icon: ShoppingCart },
  { id: "customers", label: "Customers", icon: Users },
  { id: "analytics", label: "Analytics", icon: ChartNoAxesCombined },
  { id: "settings", label: "Settings", icon: Settings },
];

const AdminDashboard = () => {
    const [deleteError, setDeleteError] = useState("");
    const [deletingProductId, setDeletingProductId] = useState(null);

const [showDeleteConfirmId, setShowDeleteConfirmId] = useState(null);
const handleDeleteProduct = async (productId) => {
  try {
    setDeletingProductId(productId);
    setDeleteError("");

    await deleteProduct(productId, token);

    setProducts((prevProducts) =>
      prevProducts.filter((product) => product._id !== productId)
    );

    setShowDeleteConfirmId(null);

  } catch (error) {
    setDeleteError(
      error.message || "Unable to delete product. Please try again."
    );
  } finally {
    setDeletingProductId(null);
  }
};


const [showProductForm, setShowProductForm] = useState(false);
const [editingProductId, setEditingProductId] = useState(null);
const handleEditProduct = (product) => {
  setEditingProductId(product._id);

  setProductForm({
    name: product.name || "",
    description: product.description || "",
    price: product.price ?? "",
    category: product.category || "",
    images: product.images?.join(", ") || "",
    sizes: product.sizes?.join(", ") || "",
    colors: product.colors?.map((color) => color.name).join(", ") || "",
    stock: product.stock ?? "",
    featured: product.featured || false,
  });

  setProductFormError("");
  setShowProductForm(true);
};
const [productForm, setProductForm] = useState({
  name: "",
  description: "",
  price: "",
  category: "",
  images: "",
  sizes: "",
  colors: "",
  stock: "",
  featured: false,
});
const handleProductInputChange = (e) => {
  const { name, value, type, checked } = e.target;

  setProductForm((prev) => ({
    ...prev,
    [name]: type === "checkbox" ? checked : value,
  }));
};

const resetProductForm = () => {
  setProductForm({
    name: "",
    description: "",
    price: "",
    category: "",
    images: "",
    sizes: "",
    colors: "",
    stock: "",
    featured: false,
  });

  setProductFormError("");
};


const handleAddProduct = async (e) => {
  e.preventDefault();

  try {
    setProductSaving(true);
    setProductFormError("");

    const productData = {
      name: productForm.name.trim(),
      description: productForm.description.trim(),
      price: Number(productForm.price),
      category: productForm.category.trim(),
      images: productForm.images
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean),
      sizes: productForm.sizes
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean),
      colors: productForm.colors
        .split(",")
        .map((item) => ({
          name: item.trim(),
          hex: "#000000",
        }))
        .filter((item) => item.name),
      stock: Number(productForm.stock),
      featured: productForm.featured,
    };

    if (editingProductId) {
      await updateProduct(editingProductId, productData, token);
    } else {
      await addProduct(productData, token);
    }

    await fetchProducts();

    setShowProductForm(false);
    setEditingProductId(null);
    resetProductForm();
  } catch (error) {
    setProductFormError(error.message);
  } finally {
    setProductSaving(false);
  }
};

const [productFormError, setProductFormError] = useState("");
const [productSaving, setProductSaving] = useState(false);
  const [activeTab, setActiveTab] = useState("overview");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const navigate = useNavigate();
const { user, token, logout } = useAuth();

const [dashboardData, setDashboardData] = useState(null);
const [dashboardLoading, setDashboardLoading] = useState(true);
const [dashboardError, setDashboardError] = useState("");
const [products, setProducts] = useState([]);
const [productsLoading, setProductsLoading] = useState(false);
const [productsError, setProductsError] = useState("");
const fetchProducts = async () => {
  try {
    setProductsLoading(true);
    setProductsError("");

    const data = await getAllProducts();
    setProducts(data.products || []);
  } catch (error) {
    setProductsError(error.message);
  } finally {
    setProductsLoading(false);
  }
};
useEffect(() => {
  if (activeTab === "products") {
    fetchProducts();
  }
}, [activeTab]);
useEffect(() => {
  const fetchDashboardData = async () => {
    try {
      setDashboardLoading(true);
      setDashboardError("");

      const data = await getAdminDashboard(token);
      setDashboardData(data);
    } catch (error) {
      setDashboardError(error.message);
    } finally {
      setDashboardLoading(false);
    }
  };

  if (token) {
    fetchDashboardData();
  } else {
    setDashboardLoading(false);
    setDashboardError("Admin authentication token not found.");
  }
}, [token]);
  const activePage = navigation.find(
    (item) => item.id === activeTab
  );

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const renderContent = () => {
    switch (activeTab) {
      case "overview":
        return (
          <>
            <div className="admin-welcome">
              <div>
                <span className="admin-eyebrow">DASHBOARD OVERVIEW</span>
                <h2>Welcome back, {user?.name || "Admin"}!</h2>
                <p>Here's what's happening with your store today.</p>
              </div>
            </div>

          
{dashboardLoading ? (
  <p>Loading dashboard statistics...</p>
) : dashboardError ? (
  <p className="dashboard-error">{dashboardError}</p>
) : (
  <div className="admin-stats-grid">
    <div className="admin-stat-card">
      <span>Total Revenue</span>
      <h3>
     ${dashboardData?.stats?.totalRevenue?.toLocaleString("en-US") || 0}
      </h3>
      <p>Revenue from delivered orders</p>
    </div>

    <div className="admin-stat-card">
      <span>Total Orders</span>
      <h3>{dashboardData?.stats?.totalOrders || 0}</h3>
      <p>Order overview</p>
    </div>

    <div className="admin-stat-card">
      <span>Total Products</span>
      <h3>{dashboardData?.stats?.totalProducts || 0}</h3>
      <p>Product inventory</p>
    </div>

    <div className="admin-stat-card">
      <span>Total Customers</span>
      <h3>{dashboardData?.stats?.totalCustomers || 0}</h3>
      <p>Customer overview</p>
    </div>
  </div>
)}

            <div className="admin-overview-grid">
              <div className="admin-panel">
                <div className="admin-panel-heading">
                  <div>
                    <h3>Sales Overview</h3>
                    <p>Your store's sales performance</p>
                  </div>
                </div>

                <div className="admin-empty-chart">
                  <ChartNoAxesCombined size={38} />
                  <p>Sales analytics will appear here</p>
                </div>
              </div>

             
<div className="admin-panel">
  <div className="admin-panel-heading">
    <div>
      <h3>Recent Activity</h3>
      <p>Latest store orders</p>
    </div>
  </div>

  {dashboardLoading ? (
    <p>Loading recent orders...</p>
  ) : dashboardError ? (
    <p className="dashboard-error">{dashboardError}</p>
  ) : dashboardData?.recentOrders?.length > 0 ? (
    <div className="admin-recent-orders">
      {dashboardData.recentOrders.map((order) => (
        <div className="admin-recent-order" key={order._id}>
          <div className="admin-order-icon">
            <ShoppingCart size={20} />
          </div>

          <div className="admin-order-info">
            <h4>{order.customer?.name || "Guest Customer"}</h4>
            <p>
              {new Date(order.createdAt).toLocaleDateString()}
            </p>
          </div>

          <div className="admin-order-details">
            <strong>
          ${order.total?.toLocaleString("en-US") || 0}
            </strong>

            <span className={`order-status ${order.orderStatus?.toLowerCase()}`}>
              {order.orderStatus}
            </span>
          </div>
        </div>
      ))}
    </div>
  ) : (
    <div className="admin-empty-state">
      <ShoppingCart size={30} />
      <p>No orders have been placed yet.</p>
    </div>
  )}
</div>

            </div>
          </>
        );


case "products":
  return (
    <div className="admin-products-section">
      <div className="admin-panel">
        <div className="admin-panel-heading">
          <div>
            <h3>Products Management</h3>
            <p>Manage your store inventory and products</p>
          </div>

          <button
  className="admin-add-btn"
  onClick={() => {
    resetProductForm();
    setShowProductForm(true);
  }}
>
            <Package size={17} />
            Add Product
          </button>
        </div>

{showProductForm && (
  <div className="admin-product-form-wrapper">
    <form onSubmit={handleAddProduct} className="admin-product-form">
     <h3>{editingProductId ? "Edit Product" : "Add New Product"}</h3>

      {productFormError && (
        <p className="dashboard-error">{productFormError}</p>
      )}

      <div className="admin-form-grid">
        <input
          name="name"
          placeholder="Product Name"
          value={productForm.name}
          onChange={handleProductInputChange}
          required
        />

        <input
          name="category"
          placeholder="Category"
          value={productForm.category}
          onChange={handleProductInputChange}
          required
        />

        <input
          name="price"
          type="number"
          min="0"
          step="0.01"
          placeholder="Price ($)"
          value={productForm.price}
          onChange={handleProductInputChange}
          required
        />

        <input
          name="stock"
          type="number"
          min="0"
          placeholder="Stock Quantity"
          value={productForm.stock}
          onChange={handleProductInputChange}
          required
        />

        <input
          name="images"
          placeholder="Image URLs (comma separated)"
          value={productForm.images}
          onChange={handleProductInputChange}
        />

        <input
          name="sizes"
          placeholder="Sizes (comma separated)"
          value={productForm.sizes}
          onChange={handleProductInputChange}
        />

        <input
          name="colors"
          placeholder="Colors (comma separated)"
          value={productForm.colors}
          onChange={handleProductInputChange}
        />
      </div>

      <textarea
        name="description"
        placeholder="Product Description"
        value={productForm.description}
        onChange={handleProductInputChange}
        rows="4"
        required
      />

      <label className="admin-featured-option">
        <input
          type="checkbox"
          name="featured"
          checked={productForm.featured}
          onChange={handleProductInputChange}
        />
        Featured Product
      </label>

      <div className="admin-form-actions">
       <button type="submit" disabled={productSaving}>
  {productSaving
    ? "Saving..."
    : editingProductId
      ? "Update Product"
      : "Save Product"}
</button>

        <button
          type="button"
          onClick={() => {
            setShowProductForm(false);
            setEditingProductId(null);
            resetProductForm();
          }}
        >
          Cancel
        </button>
      </div>
    </form>
  </div>
)}
{deleteError && (
  <div className="admin-error-message">
    {deleteError}
    <button onClick={() => setDeleteError("")}>
      ×
    </button>
  </div>
)}
        {productsLoading ? (
          <div className="admin-empty-state">
            <p>Loading products...</p>
          </div>
        ) : productsError ? (
          <div className="admin-empty-state">
            <p>{productsError}</p>
          </div>
        ) : products.length === 0 ? (
          <div className="admin-empty-state">
            <Package size={30} />
            <p>No products found.</p>
          </div>
        ) : (
          <div className="admin-products-table-wrapper">
            <table className="admin-products-table">
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Category</th>
                  <th>Price</th>
                  <th>Stock</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {products.map((product) => (
                  <tr key={product._id}>
                    <td>
                      <div className="admin-product-info">
                        <img
                          src={
                            product.images?.[0] ||
                            "https://placehold.co/60x60?text=Product"
                          }
                          alt={product.name}
                        />
                        <span>{product.name}</span>
                      </div>
                    </td>

                    <td>{product.category}</td>

                    <td>
                      ${Number(product.price).toLocaleString("en-US")}
                    </td>

                    <td>{product.stock}</td>

                    <td>
                      <span className="admin-product-actions">
                       <button
  className="admin-edit-btn"
  title="Edit Product"
  onClick={() => handleEditProduct(product)}
>
  Edit
</button>

                        {showDeleteConfirmId === product._id ? (
  <div className="delete-confirm-actions">
    <button
      className="admin-delete-btn"
      onClick={() => handleDeleteProduct(product._id)}
      disabled={deletingProductId === product._id}
    >
      {deletingProductId === product._id ? "Deleting..." : "Yes, Delete"}
    </button>

    <button
      className="admin-edit-btn"
      onClick={() => setShowDeleteConfirmId(null)}
      disabled={deletingProductId === product._id}
    >
      Cancel
    </button>
  </div>
) : (
  <button
    className="admin-delete-btn"
    title="Delete Product"
    onClick={() => {
      setShowDeleteConfirmId(product._id);
      setDeleteError("");
    }}
  >
    Delete
  </button>
)}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );


      default:
        return (
          <div className="admin-panel admin-coming-soon">
            <div>
              <activePage.icon size={38} />
              <h2>{activePage.label}</h2>
              <p>
                The {activePage.label.toLowerCase()} section
                will be implemented in the next phase.
              </p>
            </div>
          </div>
        );
    }
  };

  return (
    <div className="admin-layout">
      {sidebarOpen && (
        <div
          className="admin-sidebar-overlay"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside className={`admin-sidebar ${sidebarOpen ? "open" : ""}`}>
        <div className="admin-brand">
          <div className="admin-brand-mark">S</div>
          <div>
            <h2>ShopEase</h2>
            <span>ADMIN PANEL</span>
          </div>

          <button
            className="admin-mobile-close"
            onClick={() => setSidebarOpen(false)}
          >
            <X size={20} />
          </button>
        </div>

        <div className="admin-nav-label">MENU</div>

        <nav className="admin-navigation">
          {navigation.map((item) => {
            const Icon = item.icon;

            return (
              <button
                key={item.id}
                className={`admin-nav-item ${
                  activeTab === item.id ? "active" : ""
                }`}
                onClick={() => {
                  setActiveTab(item.id);
                  setSidebarOpen(false);
                }}
              >
                <Icon size={19} strokeWidth={1.8} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="admin-sidebar-bottom">
          <div className="admin-sidebar-note">
            <span>SHOP MANAGEMENT</span>
            <p>Manage your store from one place.</p>
          </div>

          <button
            className="admin-logout"
            onClick={handleLogout}
          >
            <LogOut size={19} />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      <main className="admin-main">
        <header className="admin-header">
          <div className="admin-header-left">
            <button
              className="admin-menu-toggle"
              onClick={() => setSidebarOpen(true)}
            >
              <Menu size={22} />
            </button>

            <div>
              <span className="admin-header-label">
                SHOP MANAGEMENT
              </span>
              <h1>{activePage.label}</h1>
            </div>
          </div>

          <div className="admin-header-right">
            <button className="admin-notification">
              <Bell size={20} />
            </button>

            <div className="admin-profile">
              <div className="admin-avatar">
                {user?.name?.charAt(0)?.toUpperCase() || "A"}
              </div>

              <div className="admin-profile-info">
                <strong>{user?.name || "Admin"}</strong>
                <span>Administrator</span>
              </div>
            </div>
          </div>
        </header>

        <section className="admin-content">
          {renderContent()}
        </section>
      </main>
    </div>
  );
};

export default AdminDashboard;
