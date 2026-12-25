
import { useEffect, useState } from "react";
import api from "../../services/api";
import "./AdminCategories.css";

const emptyForm = {
  name: "",
  description: "",
  is_active: true,
};

function AdminCategories() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const fetchCategories = async () => {
    try {
      setLoading(true);

      const response = await api.get("/jobs/categories/");

      setCategories(response.data.categories || []);
      setError("");
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load categories."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const openAddForm = () => {
    setEditingId(null);
    setForm(emptyForm);
    setError("");
    setMessage("");
    setShowForm(true);
  };

  const openEditForm = (category) => {
    setEditingId(category.id);

    setForm({
      name: category.name,
      description: category.description || "",
      is_active: category.is_active,
    });

    setError("");
    setMessage("");
    setShowForm(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);
      setError("");
      setMessage("");

      if (editingId) {
        await api.patch(
          `/jobs/categories/${editingId}/`,
          form
        );

        setMessage("Category updated successfully.");
      } else {
        await api.post("/jobs/categories/", form);

        setMessage("Category created successfully.");
      }

      setShowForm(false);
      setForm(emptyForm);
      setEditingId(null);

      await fetchCategories();
    } catch (err) {
      const data = err.response?.data;

      setError(
        data?.name?.[0] ||
        data?.message ||
        "Unable to save category."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDeactivate = async (category) => {
    const action = category.is_active ? "deactivate" : "activate";

    if (
      category.is_active &&
      !window.confirm(`Deactivate "${category.name}"?`)
    ) {
      return;
    }

    try {
      setError("");
      setMessage("");

      if (category.is_active) {
        await api.delete(`/jobs/categories/${category.id}/`);
      } else {
        await api.patch(`/jobs/categories/${category.id}/`, {
          is_active: true,
        });
      }

      setMessage(`Category ${action}d successfully.`);
      await fetchCategories();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        `Unable to ${action} category.`
      );
    }
  };

  const filteredCategories = categories.filter((category) => {
    const matchesSearch = category.name
      .toLowerCase()
      .includes(search.toLowerCase());

    const matchesFilter =
      filter === "all" ||
      (filter === "active" && category.is_active) ||
      (filter === "inactive" && !category.is_active);

    return matchesSearch && matchesFilter;
  });

  return (
    <div className="categories-page">
      <div className="categories-heading">
        <div>
          <span className="categories-eyebrow">ADMINISTRATION</span>
          <h1>Job Categories</h1>
          <p>Manage reusable categories for job postings.</p>
        </div>

        <button className="category-add-btn" onClick={openAddForm}>
          + Add Category
        </button>
      </div>

      {message && <div className="category-success">{message}</div>}
      {error && <div className="category-error">{error}</div>}

      <div className="category-stats">
        <div className="category-stat-card">
          <span>Total Categories</span>
          <strong>{categories.length}</strong>
        </div>

        <div className="category-stat-card">
          <span>Active</span>
          <strong>
            {categories.filter((item) => item.is_active).length}
          </strong>
        </div>

        <div className="category-stat-card">
          <span>Inactive</span>
          <strong>
            {categories.filter((item) => !item.is_active).length}
          </strong>
        </div>
      </div>

      <div className="category-content">
        <div className="category-toolbar">
          <input
            type="text"
            placeholder="Search categories..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
          >
            <option value="all">All Categories</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
        </div>

        {loading ? (
          <p className="category-empty">Loading categories...</p>
        ) : filteredCategories.length === 0 ? (
          <p className="category-empty">No categories found.</p>
        ) : (
          <div className="category-table-wrapper">
            <table className="category-table">
              <thead>
                <tr>
                  <th>Category</th>
                  <th>Description</th>
                  <th>Status</th>
                  <th>Created</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredCategories.map((category) => (
                  <tr key={category.id}>
                    <td className="category-name">{category.name}</td>
                    <td>{category.description || "—"}</td>
                    <td>
                      <span
                        className={
                          category.is_active
                            ? "category-status active"
                            : "category-status inactive"
                        }
                      >
                        {category.is_active ? "Active" : "Inactive"}
                      </span>
                    </td>
                    <td>
                      {new Date(category.created_at).toLocaleDateString()}
                    </td>
                    <td>
                      <div className="category-actions">
                        <button
                          className="category-edit-btn"
                          onClick={() => openEditForm(category)}
                        >
                          Edit
                        </button>

                        <button
                          className="category-toggle-btn"
                          onClick={() => handleDeactivate(category)}
                        >
                          {category.is_active ? "Deactivate" : "Activate"}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {showForm && (
        <div className="category-modal-overlay">
          <form className="category-modal" onSubmit={handleSubmit}>
            <div className="category-modal-heading">
              <div>
                <h2>{editingId ? "Edit Category" : "Add Category"}</h2>
                <p>Enter the category information below.</p>
              </div>

              <button
                type="button"
                className="category-close-btn"
                onClick={() => setShowForm(false)}
              >
                ×
              </button>
            </div>

            <label>Category Name *</label>
            <input
              name="name"
              value={form.name}
              onChange={handleChange}
              placeholder="Example: Information Technology"
              required
            />

            <label>Description</label>
            <textarea
              name="description"
              value={form.description}
              onChange={handleChange}
              placeholder="Enter category description"
              rows="3"
            />

            {editingId && (
              <label className="category-checkbox">
                <input
                  type="checkbox"
                  name="is_active"
                  checked={form.is_active}
                  onChange={handleChange}
                />
                Active category
              </label>
            )}

            <div className="category-modal-actions">
              <button
                type="button"
                className="category-cancel-btn"
                onClick={() => setShowForm(false)}
              >
                Cancel
              </button>

              <button
                type="submit"
                className="category-save-btn"
                disabled={saving}
              >
                {saving ? "Saving..." : editingId ? "Update" : "Create"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

export default AdminCategories;
