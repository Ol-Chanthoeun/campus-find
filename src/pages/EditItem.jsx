// src/pages/EditItem.jsx

import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";

import {
  ArrowLeft,
  CalendarDays,
  FileText,
  ImagePlus,
  MapPin,
  PackageSearch,
  Save,
  Tag,
  UploadCloud,
} from "lucide-react";

import {
  doc,
  getDoc,
  updateDoc,
} from "firebase/firestore";

import { db } from "../firebase/firebase";
import { useAuth } from "../context/AuthContext";

function EditItem() {
  const { id } = useParams();
  const navigate = useNavigate();

  const { currentUser } = useAuth();

  const [itemType, setItemType] = useState("lost");

  const [formData, setFormData] = useState({
    title: "",
    category: "",
    date: "",
    location: "",
    description: "",
  });

  const [currentImageUrl, setCurrentImageUrl] = useState("");
  const [newImageFile, setNewImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState("");

  const [loadingItem, setLoadingItem] = useState(true);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");

  // =========================================
  // LOAD ITEM
  // =========================================
  useEffect(() => {
    const fetchItem = async () => {
      if (!id || !currentUser) return;

      try {
        setLoadingItem(true);
        setError("");

        const itemRef = doc(db, "items", id);
        const itemSnap = await getDoc(itemRef);

        if (!itemSnap.exists()) {
          setError("Item not found.");
          return;
        }

        const data = itemSnap.data();

        // Make sure current user owns this post
        if (data.userId !== currentUser.uid) {
          setError(
            "You do not have permission to edit this item."
          );
          return;
        }

        setItemType(data.type || "lost");

        setFormData({
          title: data.title || "",
          category: data.category || "",
          date: data.date || "",
          location: data.location || "",
          description: data.description || "",
        });

        setCurrentImageUrl(data.imageUrl || "");
      } catch (err) {
        console.error("Load item error:", err);

        setError("Failed to load item.");
      } finally {
        setLoadingItem(false);
      }
    };

    fetchItem();
  }, [id, currentUser]);

  // =========================================
  // INPUT CHANGE
  // =========================================
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // =========================================
  // NEW IMAGE
  // =========================================
  const handleImageChange = (e) => {
    const file = e.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      alert("Please select an image file.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      alert("Image must be smaller than 5MB.");
      return;
    }

    if (imagePreview) {
      URL.revokeObjectURL(imagePreview);
    }

    setNewImageFile(file);
    setImagePreview(URL.createObjectURL(file));
  };

  // =========================================
  // CLOUDINARY UPLOAD
  // =========================================
  const uploadToCloudinary = async () => {
    if (!newImageFile) {
      return currentImageUrl;
    }

    const cloudName =
      import.meta.env.VITE_CLOUDINARY_CLOUD_NAME;

    const uploadPreset =
      import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET;

    if (!cloudName || !uploadPreset) {
      throw new Error(
        "Cloudinary configuration is missing."
      );
    }

    const uploadData = new FormData();

    uploadData.append("file", newImageFile);
    uploadData.append("upload_preset", uploadPreset);

    const response = await fetch(
      `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
      {
        method: "POST",
        body: uploadData,
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(
        data?.error?.message ||
          "Image upload failed."
      );
    }

    return data.secure_url;
  };

  // =========================================
  // SAVE
  // =========================================
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!currentUser || !id) return;

    setError("");

    if (!formData.title.trim()) {
      setError("Item name is required.");
      return;
    }

    if (!formData.category) {
      setError("Please select a category.");
      return;
    }

    if (!formData.date) {
      setError("Please select a date.");
      return;
    }

    if (!formData.location.trim()) {
      setError("Location is required.");
      return;
    }

    if (!formData.description.trim()) {
      setError("Description is required.");
      return;
    }

    try {
      setSaving(true);

      // Upload new image only if selected
      const imageUrl =
        await uploadToCloudinary();

      const itemRef = doc(db, "items", id);

      await updateDoc(itemRef, {
        title: formData.title.trim(),
        type: itemType,
        category: formData.category,
        date: formData.date,
        location: formData.location.trim(),
        description: formData.description.trim(),
        imageUrl,
      });

      alert("Item updated successfully.");

      navigate("/my-posts");
    } catch (err) {
      console.error("Update item error:", err);

      setError(
        err?.message ||
          "Failed to update item."
      );
    } finally {
      setSaving(false);
    }
  };

  // =========================================
  // REMOVE NEW IMAGE
  // =========================================
  const removeNewImage = () => {
    if (imagePreview) {
      URL.revokeObjectURL(imagePreview);
    }

    setNewImageFile(null);
    setImagePreview("");
  };

  // =========================================
  // LOADING
  // =========================================
  if (loadingItem) {
    return (
      <div className="min-h-screen bg-slate-50 py-32 text-center">
        <p className="text-lg text-slate-500">
          Loading item...
        </p>
      </div>
    );
  }

  // =========================================
  // ERROR PAGE
  // =========================================
  if (error && !formData.title) {
    return (
      <div className="min-h-screen bg-slate-50 px-5 py-32 text-center">
        <h1 className="text-3xl font-bold text-slate-900">
          Cannot Edit Item
        </h1>

        <p className="mt-3 text-slate-500">
          {error}
        </p>

        <Link
          to="/my-posts"
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white"
        >
          <ArrowLeft size={18} />
          Back to My Posts
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      {/* HEADER */}
      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-5xl px-5 py-12">
          <Link
            to="/my-posts"
            className="inline-flex items-center gap-2 font-semibold text-slate-500 transition hover:text-blue-600"
          >
            <ArrowLeft size={18} />
            Back to My Posts
          </Link>

          <p className="mt-7 font-semibold text-blue-600">
            Manage Report
          </p>

          <h1 className="mt-2 text-4xl font-bold text-slate-900">
            Edit Item
          </h1>

          <p className="mt-3 text-slate-500">
            Update the information for your lost or found item.
          </p>
        </div>
      </section>

      {/* FORM */}
      <section className="mx-auto max-w-5xl px-5 py-12">
        <form
          onSubmit={handleSubmit}
          className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm"
        >
          {/* TYPE */}
          <div className="border-b border-slate-200 p-6 sm:p-8">
            <h2 className="text-xl font-bold text-slate-900">
              Item Type
            </h2>

            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => setItemType("lost")}
                className={`rounded-2xl border-2 p-5 text-left transition ${
                  itemType === "lost"
                    ? "border-red-500 bg-red-50"
                    : "border-slate-200"
                }`}
              >
                <div className="flex items-center gap-3">
                  <PackageSearch
                    size={22}
                    className={
                      itemType === "lost"
                        ? "text-red-500"
                        : "text-slate-400"
                    }
                  />

                  <div>
                    <h3 className="font-bold text-slate-900">
                      Lost Item
                    </h3>

                    <p className="text-sm text-slate-500">
                      This item was lost.
                    </p>
                  </div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setItemType("found")}
                className={`rounded-2xl border-2 p-5 text-left transition ${
                  itemType === "found"
                    ? "border-green-500 bg-green-50"
                    : "border-slate-200"
                }`}
              >
                <div className="flex items-center gap-3">
                  <PackageSearch
                    size={22}
                    className={
                      itemType === "found"
                        ? "text-green-600"
                        : "text-slate-400"
                    }
                  />

                  <div>
                    <h3 className="font-bold text-slate-900">
                      Found Item
                    </h3>

                    <p className="text-sm text-slate-500">
                      This item was found.
                    </p>
                  </div>
                </div>
              </button>
            </div>
          </div>

          {/* INFORMATION */}
          <div className="p-6 sm:p-8">
            <h2 className="text-xl font-bold text-slate-900">
              Item Information
            </h2>

            <div className="mt-7 grid gap-6 md:grid-cols-2">
              {/* TITLE */}
              <div className="md:col-span-2">
                <FormLabel
                  icon={<PackageSearch size={17} />}
                  text="Item Name"
                />

                <input
                  type="text"
                  name="title"
                  value={formData.title}
                  onChange={handleChange}
                  required
                  className="mt-2 w-full rounded-xl border border-slate-300 px-4 py-3.5 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </div>

              {/* CATEGORY */}
              <div>
                <FormLabel
                  icon={<Tag size={17} />}
                  text="Category"
                />

                <select
                  name="category"
                  value={formData.category}
                  onChange={handleChange}
                  required
                  className="mt-2 w-full rounded-xl border border-slate-300 bg-white px-4 py-3.5 outline-none focus:border-blue-500"
                >
                  <option value="">
                    Select category
                  </option>

                  <option value="Electronics">
                    Electronics
                  </option>

                  <option value="Bags">
                    Bags
                  </option>

                  <option value="Cards & IDs">
                    Cards & IDs
                  </option>

                  <option value="Wallet">
                    Wallet
                  </option>

                  <option value="Keys">
                    Keys
                  </option>

                  <option value="Books">
                    Books
                  </option>

                  <option value="Clothing">
                    Clothing
                  </option>

                  <option value="Others">
                    Others
                  </option>
                </select>
              </div>

              {/* DATE */}
              <div>
                <FormLabel
                  icon={<CalendarDays size={17} />}
                  text={
                    itemType === "lost"
                      ? "Date Lost"
                      : "Date Found"
                  }
                />

                <input
                  type="date"
                  name="date"
                  value={formData.date}
                  onChange={handleChange}
                  required
                  className="mt-2 w-full rounded-xl border border-slate-300 px-4 py-3.5 outline-none focus:border-blue-500"
                />
              </div>

              {/* LOCATION */}
              <div className="md:col-span-2">
                <FormLabel
                  icon={<MapPin size={17} />}
                  text="Location"
                />

                <input
                  type="text"
                  name="location"
                  value={formData.location}
                  onChange={handleChange}
                  required
                  className="mt-2 w-full rounded-xl border border-slate-300 px-4 py-3.5 outline-none focus:border-blue-500"
                />
              </div>

              {/* DESCRIPTION */}
              <div className="md:col-span-2">
                <FormLabel
                  icon={<FileText size={17} />}
                  text="Description"
                />

                <textarea
                  rows="5"
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  required
                  className="mt-2 w-full resize-none rounded-xl border border-slate-300 px-4 py-3.5 outline-none focus:border-blue-500"
                />
              </div>
            </div>

            {/* IMAGE */}
            <div className="mt-8">
              <FormLabel
                icon={<ImagePlus size={17} />}
                text="Item Image"
              />

              <div className="mt-2 overflow-hidden rounded-2xl border border-slate-200 bg-slate-50">
                <img
                  src={
                    imagePreview ||
                    currentImageUrl
                  }
                  alt="Item"
                  className="h-72 w-full object-cover"
                />
              </div>

              <label className="mt-4 flex cursor-pointer items-center justify-center gap-2 rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 px-5 py-5 font-semibold text-slate-600 transition hover:border-blue-400 hover:bg-blue-50 hover:text-blue-600">
                <UploadCloud size={20} />

                Choose New Image

                <input
                  type="file"
                  accept="image/png,image/jpeg,image/jpg,image/webp"
                  onChange={handleImageChange}
                  className="hidden"
                />
              </label>

              {newImageFile && (
                <button
                  type="button"
                  onClick={removeNewImage}
                  className="mt-3 text-sm font-semibold text-red-500 hover:underline"
                >
                  Cancel New Image
                </button>
              )}
            </div>

            {/* ERROR */}
            {error && (
              <div className="mt-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-600">
                {error}
              </div>
            )}

            {/* ACTION */}
            <div className="mt-8 flex flex-col-reverse gap-3 border-t border-slate-200 pt-7 sm:flex-row sm:justify-end">
              <Link
                to="/my-posts"
                className="rounded-xl border border-slate-300 px-6 py-3.5 text-center font-semibold text-slate-600 hover:bg-slate-100"
              >
                Cancel
              </Link>

              <button
                type="submit"
                disabled={saving}
                className="flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-7 py-3.5 font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                <Save size={18} />

                {saving
                  ? "Saving..."
                  : "Save Changes"}
              </button>
            </div>
          </div>
        </form>
      </section>
    </div>
  );
}

function FormLabel({ icon, text }) {
  return (
    <label className="flex items-center gap-2 text-sm font-semibold text-slate-700">
      <span className="text-slate-400">
        {icon}
      </span>

      {text}
    </label>
  );
}

export default EditItem;