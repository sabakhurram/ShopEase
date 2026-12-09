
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
  deleteProduct,
 getAllOrders,
  updateOrderStatus, } from "../services/api";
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
   const navigate = useNavigate();
const { user, token, logout } = useAuth();
   const [activeTab, setActiveTab] = useState("overview");
    const [deleteError, setDeleteError] = useState("");
    const [deletingProductId, setDeletingProductId] = useState(null);
const [selectedOrder, setSelectedOrder] = useState(null);
const [showDeleteConfirmId, setShowDeleteConfirmId] = useState(null);
const [orderSearch, setOrderSearch] = useState("");
const [orderStatusFilter, setOrderStatusFilter] = useState("All");
const [customerSearch, setCustomerSearch] = useState("");
const [settingsSaved, setSettingsSaved] = useState(false);
const [dashboardPreferences, setDashboardPreferences] = useState(() => {
  try {
    const saved = localStorage.getItem("shopease-admin-preferences");
    return saved ? JSON.parse(saved) : { emailNotifications: true, compactTables: false };
  } catch {
    return { emailNotifications: true, compactTables: false };
  }
});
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
// Orders management states
const [orders, setOrders] = useState([]);
const [ordersLoading, setOrdersLoading] = useState(false);
const [ordersError, setOrdersError] = useState("");
const fetchOrders = async () => {
  try {
    setOrdersLoading(true);
    setOrdersError("");

    const data = await getAllOrders(token);

    setOrders(data.orders || []);
  } catch (error) {
    setOrdersError(error.message || "Failed to fetch orders.");
  } finally {
    setOrdersLoading(false);
  }
};
const handleUpdateOrderStatus = async (orderId, newStatus) => {
  try {
    setOrdersError("");

    const data = await updateOrderStatus(orderId, newStatus, token);

    setOrders((prevOrders) =>
      prevOrders.map((order) =>
        order._id === orderId ? data.order : order
      )
    );
    setSelectedOrder((previousOrder) =>
      previousOrder?._id === orderId ? data.order : previousOrder
    );
  } catch (error) {
    setOrdersError(
      error.message || "Unable to update order status."
    );
  }
};

useEffect(() => {
  if (["orders", "customers", "analytics"].includes(activeTab) && token) {
    fetchOrders();
  }
}, [activeTab, token]);
const [productFormError, setProductFormError] = useState("");
const [productSaving, setProductSaving] = useState(false);
 
  const [sidebarOpen, setSidebarOpen] = useState(false);

 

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
const filteredOrders = orders.filter((order) => {
  const search = orderSearch.trim().toLowerCase();
  const shortId = String(order._id || "").slice(-6).toLowerCase();
  const fullId = String(order._id || "").toLowerCase();
  const matchesSearch = !search ||
    fullId.includes(search) || shortId.includes(search) ||
    order.customer?.name?.toLowerCase().includes(search) ||
    order.customer?.email?.toLowerCase().includes(search);
  const matchesStatus = orderStatusFilter === "All" || order.orderStatus === orderStatusFilter;
  return matchesSearch && matchesStatus;
});

const customerMap = new Map();
orders.forEach((order) => {
  const email = (order.customer?.email || "").trim().toLowerCase();
  const name = (order.customer?.name || "Guest Customer").trim();
  const key = email || name.toLowerCase();
  if (!customerMap.has(key)) {
    customerMap.set(key, { key, name, email: order.customer?.email || "—", phone: order.customer?.phone || "—", orders: 0, spent: 0, latestOrder: order.createdAt });
  }
  const customer = customerMap.get(key);
  customer.orders += 1;
  customer.spent += Number(order.total || 0);
  if (new Date(order.createdAt) > new Date(customer.latestOrder)) customer.latestOrder = order.createdAt;
  if (customer.phone === "—" && order.customer?.phone) customer.phone = order.customer.phone;
});
const customerRecords = Array.from(customerMap.values()).sort((a, b) => b.spent - a.spent);
const filteredCustomers = customerRecords.filter((customer) => {
  const search = customerSearch.trim().toLowerCase();
  return !search || customer.name.toLowerCase().includes(search) || customer.email.toLowerCase().includes(search) || customer.phone.toLowerCase().includes(search);
});
const analyticsSummary = orders.reduce((summary, order) => {
  summary.orders += 1;
  summary.revenue += Number(order.total || 0);
  summary.statuses[order.orderStatus || "Pending"] = (summary.statuses[order.orderStatus || "Pending"] || 0) + 1;
  (order.items || []).forEach((item) => {
    const name = item.name || "Unnamed product";
    summary.products[name] = (summary.products[name] || 0) + Number(item.quantity || 0);
  });
  return summary;
}, { orders: 0, revenue: 0, statuses: {}, products: {} });
const topProducts = Object.entries(analyticsSummary.products).sort((a, b) => b[1] - a[1]).slice(0, 5);
const maxTopProduct = Math.max(1, ...topProducts.map((item) => item[1]));
const maxStatusCount = Math.max(1, ...Object.values(analyticsSummary.statuses));
const saveDashboardPreferences = (nextPreferences) => {
  setDashboardPreferences(nextPreferences);
  try {
    localStorage.setItem("shopease-admin-preferences", JSON.stringify(nextPreferences));
    setSettingsSaved(true);
    window.setTimeout(() => setSettingsSaved(false), 2200);
  } catch {
    setSettingsSaved(false);
  }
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



case "orders":
  return (
    <div className="admin-products-section">
      <div className="admin-panel">
        <div className="admin-panel-heading">
          <div>
            <h3>Orders Management</h3>
            <p>View and manage customer orders</p>
          </div>

          <button
            className="admin-add-btn"
            onClick={fetchOrders}
            disabled={ordersLoading}
          >
            {ordersLoading ? "Refreshing..." : "Refresh Orders"}
          </button>
        </div>

        <div className="orders-filter-bar">
          <input
            type="search"
            aria-label="Search orders"
            placeholder="Search by Order ID, customer name or email..."
            value={orderSearch}
            onChange={(e) => setOrderSearch(e.target.value)}
          />
          <select aria-label="Filter orders by status" value={orderStatusFilter} onChange={(e) => setOrderStatusFilter(e.target.value)}>
            <option value="All">All Orders</option>
            <option value="Pending">Pending</option>
            <option value="Processing">Processing</option>
            <option value="Shipped">Shipped</option>
            <option value="Delivered">Delivered</option>
            <option value="Cancelled">Cancelled</option>
          </select>
        </div>

        {ordersError && (
          <div className="admin-error-message">{ordersError}</div>
        )}

        {ordersLoading ? (
          <div className="admin-empty-state">
            <p>Loading orders...</p>
          </div>
        ) : filteredOrders.length === 0 ? (
          <div className="admin-empty-state">
            <ShoppingCart size={30} />
            <p>No matching orders found.</p>
          </div>
        ) : (
          <div className="admin-products-table-wrapper">
            <table className="admin-products-table">
              <thead>
                <tr>
                  <th>Order ID</th>
                  <th>Customer</th>
                  <th>Date</th>
                  <th>Total</th>
                  <th>Payment</th>
                  <th>Order Status</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
              {filteredOrders.map((order) => (
                  <tr key={order._id}>
                    <td>#{order._id.slice(-6).toUpperCase()}</td>

                    <td>
                      <div className="admin-product-info">
                        <span>
                          <strong>{order.customer?.name || "Unknown"}</strong>
                          <br />
                          <small>{order.customer?.email || "No email"}</small>
                        </span>
                      </div>
                    </td>

                    <td>
                      {new Date(order.createdAt).toLocaleDateString()}
                    </td>

                    <td>
                      ${Number(order.total || 0).toLocaleString("en-US")}
                    </td>

                    <td>
                      <span className="order-status">
                        {order.paymentStatus || "Pending"}
                      </span>
                      <br />
                      <small>{order.paymentMethod || "COD"}</small>
                    </td>

                    <td>
                      <select
                        value={order.orderStatus}
                        onChange={(e) =>
                          handleUpdateOrderStatus(order._id, e.target.value)
                        }
                        className="admin-order-status-select"
                      >
                        <option value="Pending">Pending</option>
                        <option value="Processing">Processing</option>
                        <option value="Shipped">Shipped</option>
                        <option value="Delivered">Delivered</option>
                        <option value="Cancelled">Cancelled</option>
                      </select>
                    </td>

                    <td>
                      <button
                        className="admin-view-details-btn"
                        onClick={() => setSelectedOrder(order)}
                      >
                        View Details
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Order Details Modal */}
        {selectedOrder && (
          <div
            className="order-modal-overlay"
            onClick={() => setSelectedOrder(null)}
          >
            <div
              className="order-details-modal"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="order-modal-header">
                <div>
                  <h3>Order Details</h3>
                  <p>
                    Order #{selectedOrder._id.slice(-6).toUpperCase()}
                  </p>
                </div>

                <button
                  className="order-modal-close"
                  onClick={() => setSelectedOrder(null)}
                >
                  &times;
                </button>
              </div>

              <div className="order-modal-body">
                <p>
                  <strong>Order Date:</strong>{" "}
                  {new Date(selectedOrder.createdAt).toLocaleString()}
                </p>

                <h4>Customer Information</h4>
                <p><strong>Name:</strong> {selectedOrder.customer?.name || "N/A"}</p>
                <p><strong>Email:</strong> {selectedOrder.customer?.email || "N/A"}</p>
                <p><strong>Phone:</strong> {selectedOrder.customer?.phone || "N/A"}</p>

                <h4>Shipping Address</h4>
                <p>
                  {selectedOrder.shippingAddress?.address || "N/A"},
                  {" "}{selectedOrder.shippingAddress?.city || ""}
                </p>
                <p>
                  <strong>Postal Code:</strong>{" "}
                  {selectedOrder.shippingAddress?.postalCode || "N/A"}
                </p>
                <p>
                  <strong>Delivery Instructions:</strong>{" "}
                  {selectedOrder.shippingAddress?.deliveryInstructions || "None"}
                </p>

                <h4>Products</h4>
                {selectedOrder.items?.map((item, index) => (
                  <div className="order-modal-product" key={index}>
                    <img
                      src={item.image || "https://placehold.co/80x80?text=Product"}
                      alt={item.name}
                    />
                    <div>
                      <strong>{item.name}</strong>
                      <p>Quantity: {item.quantity}</p>
                      <p>Price: ${Number(item.price || 0).toFixed(2)}</p>
                      <p>
                        Item Total: $
                        {(Number(item.price || 0) * Number(item.quantity || 0)).toFixed(2)}
                      </p>
                    </div>
                  </div>
                ))}

                <h4>Payment & Order Summary</h4>
                <p>
                  <strong>Subtotal:</strong> $
                  {Number(selectedOrder.subtotal || 0).toFixed(2)}
                </p>
                <p>
                  <strong>Shipping Fee:</strong> $
                  {Number(selectedOrder.shippingFee || 0).toFixed(2)}
                </p>
                <p>
                  <strong>Total:</strong> $
                  {Number(selectedOrder.total || 0).toFixed(2)}
                </p>
                <p>
                  <strong>Payment Method:</strong>{" "}
                  {selectedOrder.paymentMethod || "COD"}
                </p>
                <p>
                  <strong>Payment Status:</strong>{" "}
                  {selectedOrder.paymentStatus || "Pending"}
                </p>
                <p>
                  <strong>Order Status:</strong>{" "}
                  {selectedOrder.orderStatus || "Pending"}
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );



      case "customers":
        return (
          <div className="admin-new-section">
            <div className="admin-section-intro">
              <div><span className="admin-eyebrow">CUSTOMER DIRECTORY</span><h2>Customers</h2><p>Customers are grouped using the email address on their orders.</p></div>
              <div className="admin-customer-total"><Users size={20} /><span>{customerRecords.length} customers</span></div>
            </div>
            <div className="admin-stats-grid admin-stats-grid-small">
              <div className="admin-stat-card"><span>Total Customers</span><h3>{customerRecords.length}</h3><p>Unique customer records</p></div>
              <div className="admin-stat-card"><span>Total Orders</span><h3>{orders.length}</h3><p>Orders placed by customers</p></div>
              <div className="admin-stat-card"><span>Customer Revenue</span><h3>${customerRecords.reduce((sum, customer) => sum + customer.spent, 0).toLocaleString("en-US", { maximumFractionDigits: 2 })}</h3><p>Sum of recorded order totals</p></div>
            </div>
            <div className="admin-panel">
              <div className="admin-panel-heading"><div><h3>Customer Directory</h3><p>Search customer contact and purchase information</p></div></div>
              <div className="admin-search-row"><input type="search" placeholder="Search name, email or phone..." value={customerSearch} onChange={(e) => setCustomerSearch(e.target.value)} /></div>
              {ordersLoading ? <div className="admin-empty-state">Loading customer records...</div> : ordersError ? <div className="admin-error-message">{ordersError}</div> : filteredCustomers.length === 0 ? <div className="admin-empty-state"><Users size={30}/><p>No customer records match your search.</p></div> : (
                <div className="admin-data-table-wrap"><table className="admin-data-table"><thead><tr><th>Customer</th><th>Contact</th><th>Orders</th><th>Total Spent</th><th>Last Order</th></tr></thead><tbody>
                  {filteredCustomers.map((customer) => <tr key={customer.key}><td><div className="admin-customer-cell"><span className="admin-customer-avatar">{customer.name.charAt(0).toUpperCase()}</span><strong>{customer.name}</strong></div></td><td><span>{customer.email}</span><small className="admin-table-subtext">{customer.phone}</small></td><td>{customer.orders}</td><td><strong>${customer.spent.toLocaleString("en-US", { maximumFractionDigits: 2 })}</strong></td><td>{customer.latestOrder ? new Date(customer.latestOrder).toLocaleDateString() : "—"}</td></tr>)}
                </tbody></table></div>
              )}
              <p className="admin-data-note">Customer records are calculated from orders. Customers who have not placed an order will not appear here.</p>
            </div>
          </div>
        );

      case "analytics":
        return (
          <div className="admin-new-section">
            <div className="admin-section-intro"><div><span className="admin-eyebrow">STORE PERFORMANCE</span><h2>Analytics</h2><p>Insights calculated from the orders currently available in your store.</p></div><button className="admin-secondary-btn" onClick={fetchOrders} disabled={ordersLoading}>{ordersLoading ? "Refreshing..." : "Refresh data"}</button></div>
            {ordersError && <div className="admin-error-message">{ordersError}</div>}
            <div className="admin-stats-grid">
              <div className="admin-stat-card"><span>Recorded Revenue</span><h3>${analyticsSummary.revenue.toLocaleString("en-US", { maximumFractionDigits: 2 })}</h3><p>All order statuses included</p></div>
              <div className="admin-stat-card"><span>Total Orders</span><h3>{analyticsSummary.orders}</h3><p>Orders in the current dataset</p></div>
              <div className="admin-stat-card"><span>Average Order Value</span><h3>${(analyticsSummary.orders ? analyticsSummary.revenue / analyticsSummary.orders : 0).toLocaleString("en-US", { maximumFractionDigits: 2 })}</h3><p>Revenue divided by orders</p></div>
              <div className="admin-stat-card"><span>Unique Customers</span><h3>{customerRecords.length}</h3><p>Based on order customer details</p></div>
            </div>
            <div className="admin-analytics-grid">
              <div className="admin-panel"><div className="admin-panel-heading"><div><h3>Orders by Status</h3><p>Current order distribution</p></div></div>
                {ordersLoading ? <p className="admin-data-note">Loading analytics...</p> : Object.keys(analyticsSummary.statuses).length === 0 ? <div className="admin-empty-state"><ChartNoAxesCombined size={30}/><p>No order data available yet.</p></div> : <div className="admin-bar-list">{Object.entries(analyticsSummary.statuses).map(([status, count]) => <div className="admin-bar-item" key={status}><div className="admin-bar-label"><span>{status}</span><strong>{count}</strong></div><div className="admin-bar-track"><span style={{ width: `${(count / maxStatusCount) * 100}%` }} /></div></div>)}</div>}
              </div>
              <div className="admin-panel"><div className="admin-panel-heading"><div><h3>Top Selling Products</h3><p>Ranked by units ordered</p></div></div>
                {topProducts.length === 0 ? <div className="admin-empty-state"><Package size={30}/><p>Product sales will appear when orders contain items.</p></div> : <div className="admin-bar-list">{topProducts.map(([name, quantity]) => <div className="admin-bar-item" key={name}><div className="admin-bar-label"><span>{name}</span><strong>{quantity} units</strong></div><div className="admin-bar-track"><span style={{ width: `${(quantity / maxTopProduct) * 100}%` }} /></div></div>)}</div>}
              </div>
            </div>
            <p className="admin-data-note">Note: Revenue here includes all order statuses and is not a date-filtered accounting report. For financial reporting, connect a dedicated analytics endpoint and define which statuses count as completed sales.</p>
          </div>
        );

      case "settings":
        return (
          <div className="admin-new-section">
            <div className="admin-section-intro"><div><span className="admin-eyebrow">PREFERENCES</span><h2>Settings</h2><p>Manage your admin profile overview and dashboard preferences.</p></div></div>
            <div className="admin-settings-grid">
              <div className="admin-panel"><div className="admin-panel-heading"><div><h3>Admin Profile</h3><p>Account details from your current login session</p></div></div>
                <div className="admin-profile-summary"><span className="admin-profile-large-avatar">{user?.name?.charAt(0)?.toUpperCase() || "A"}</span><div><strong>{user?.name || "Admin"}</strong><p>{user?.email || "Email not available"}</p><span>Administrator</span></div></div>
                <div className="admin-settings-info"><div><span>Display name</span><strong>{user?.name || "Admin"}</strong></div><div><span>Email address</span><strong>{user?.email || "Not available"}</strong></div><div><span>Role</span><strong>Administrator</strong></div></div>
                <p className="admin-data-note">Profile editing is not enabled here because no profile-update API is currently connected.</p>
              </div>
              <div className="admin-panel"><div className="admin-panel-heading"><div><h3>Dashboard Preferences</h3><p>These preferences are saved in this browser</p></div></div>
                <label className="admin-setting-option"><span><strong>Email notifications</strong><small>Enable dashboard notification preference</small></span><input type="checkbox" checked={dashboardPreferences.emailNotifications} onChange={(e) => saveDashboardPreferences({ ...dashboardPreferences, emailNotifications: e.target.checked })}/></label>
                <label className="admin-setting-option"><span><strong>Compact tables</strong><small>Use a denser table layout where supported</small></span><input type="checkbox" checked={dashboardPreferences.compactTables} onChange={(e) => saveDashboardPreferences({ ...dashboardPreferences, compactTables: e.target.checked })}/></label>
                {settingsSaved && <p className="admin-settings-saved">Preferences saved in this browser.</p>}
                <p className="admin-data-note">These switches currently store display preferences only. They do not change email delivery or server-wide settings.</p>
              </div>
            </div>
          </div>
        );

      default:
        return <div className="admin-panel admin-coming-soon"><p>Section not found.</p></div>;
    }
  };

  return (
    <div className={`admin-layout ${dashboardPreferences.compactTables ? "admin-compact-tables" : ""}`}>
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
