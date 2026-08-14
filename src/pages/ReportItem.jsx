 import { useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  UploadCloud,
  MapPin,
  CalendarDays,
  Tag,
  FileText,
  ImagePlus,
  PackageSearch,
} from "lucide-react";

import {
  addDoc,
  collection,
  serverTimestamp,
} from "firebase/firestore";

import { db } from "../firebase/firebase";
import { useAuth } from "../context/AuthContext";
import SuccessModal from "../components/SuccessModal";

function ReportItem() {
  const navigate = useNavigate();

  const {
    currentUser,
    userProfile,
  } = useAuth();

  const [itemType, setItemType] =
    useState("lost");

  const [formData, setFormData] =
    useState({
      title: "",
      category: "",
      date: "",
      location: "",
      description: "",
    });

  const [imageFile, setImageFile] =
    useState(null);

  const [imagePreview, setImagePreview] =
    useState(null);

  const [loading, setLoading] =
    useState(false);

  const [error, setError] =
    useState("");

  // Success popup
  const [
    successModalOpen,
    setSuccessModalOpen,
  ] = useState(false);

  const [
    createdItemId,
    setCreatedItemId,
  ] = useState("");

  // =====================================================
  // INPUT CHANGE
  // =====================================================

  const handleChange = (e) => {
    const {
      name,
      value,
    } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    if (error) {
      setError("");
    }
  };

  // =====================================================
  // IMAGE CHANGE
  // =====================================================

  const handleImageChange = (e) => {
    const file =
      e.target.files?.[0];

    if (!file) {
      return;
    }

    setError("");

    // Image only
    if (
      !file.type.startsWith(
        "image/"
      )
    ) {
      setError(
        "Please select a valid image file."
      );

      e.target.value = "";

      return;
    }

    // Max 5 MB
    if (
      file.size >
      5 * 1024 * 1024
    ) {
      setError(
        "Image must be smaller than 5MB."
      );

      e.target.value = "";

      return;
    }

    // Remove old preview URL
    if (imagePreview) {
      URL.revokeObjectURL(
        imagePreview
      );
    }

    setImageFile(file);

    setImagePreview(
      URL.createObjectURL(file)
    );
  };

  // =====================================================
  // REMOVE IMAGE
  // =====================================================

  const handleRemoveImage = () => {
    if (imagePreview) {
      URL.revokeObjectURL(
        imagePreview
      );
    }

    setImageFile(null);
    setImagePreview(null);
  };

  // =====================================================
  // CLOUDINARY UPLOAD
  // =====================================================

  const uploadImageToCloudinary =
    async () => {
      if (!imageFile) {
        return "";
      }

      const cloudName =
        import.meta.env
          .VITE_CLOUDINARY_CLOUD_NAME;

      const uploadPreset =
        import.meta.env
          .VITE_CLOUDINARY_UPLOAD_PRESET;

      if (
        !cloudName ||
        !uploadPreset
      ) {
        throw new Error(
          "Cloudinary configuration is missing."
        );
      }

      const cloudinaryData =
        new FormData();

      cloudinaryData.append(
        "file",
        imageFile
      );

      cloudinaryData.append(
        "upload_preset",
        uploadPreset
      );

      const response = await fetch(
        `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
        {
          method: "POST",
          body: cloudinaryData,
        }
      );

      const data =
        await response.json();

      if (!response.ok) {
        throw new Error(
          data?.error?.message ||
            "Image upload failed."
        );
      }

      return data.secure_url;
    };

  // =====================================================
  // SUBMIT
  // =====================================================

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");

    // Login
    if (!currentUser) {
      setError(
        "You must login before reporting an item."
      );

      return;
    }

    // Name
    if (
      !formData.title.trim()
    ) {
      setError(
        "Item name is required."
      );

      return;
    }

    // Category
    if (!formData.category) {
      setError(
        "Please select a category."
      );

      return;
    }

    // Date
    if (!formData.date) {
      setError(
        "Please select a date."
      );

      return;
    }

    // Location
    if (
      !formData.location.trim()
    ) {
      setError(
        "Location is required."
      );

      return;
    }

    // Description
    if (
      !formData.description.trim()
    ) {
      setError(
        "Description is required."
      );

      return;
    }

    // Image
    if (!imageFile) {
      setError(
        "Please upload an item image."
      );

      return;
    }

    try {
      setLoading(true);

      // =========================================
      // 1. UPLOAD IMAGE
      // =========================================

      const imageUrl =
        await uploadImageToCloudinary();

      // =========================================
      // 2. FIRESTORE
      // =========================================

      const docRef =
        await addDoc(
          collection(
            db,
            "items"
          ),
          {
            title:
              formData.title.trim(),

            type: itemType,

            category:
              formData.category,

            date:
              formData.date,

            location:
              formData.location.trim(),

            description:
              formData.description.trim(),

            imageUrl,

            status: "active",

            userId:
              currentUser.uid,

            userName:
              userProfile?.name ||
              currentUser.displayName ||
              "User",

            userEmail:
              userProfile?.email ||
              currentUser.email ||
              "",

            createdAt:
              serverTimestamp(),
          }
        );

      // =========================================
      // 3. SHOW CUSTOM SUCCESS POPUP
      // =========================================

      setCreatedItemId(
        docRef.id
      );

      setSuccessModalOpen(
        true
      );
    } catch (err) {
      console.error(
        "Report item error:",
        err
      );

      setError(
        err?.message ||
          "Failed to report item."
      );
    } finally {
      setLoading(false);
    }
  };

  // =====================================================
  // SUCCESS CONTINUE
  // =====================================================

  const handleSuccessContinue =
    () => {
      setSuccessModalOpen(
        false
      );

      if (createdItemId) {
        navigate(
          `/items/${createdItemId}`
        );
      } else {
        navigate("/my-posts");
      }
    };

  // =====================================================
  // RESET
  // =====================================================

  const handleReset = () => {
    setItemType("lost");

    setFormData({
      title: "",
      category: "",
      date: "",
      location: "",
      description: "",
    });

    setImageFile(null);

    if (imagePreview) {
      URL.revokeObjectURL(
        imagePreview
      );
    }

    setImagePreview(null);
    setError("");
  };

  return (
    <>
      <div className="min-h-screen bg-slate-50">
        {/* ===============================================
            HEADER
        =============================================== */}

        <section className="border-b border-slate-200 bg-white">
          <div className="mx-auto max-w-7xl px-5 py-10 sm:py-14">
            <div className="max-w-3xl">
              <p className="font-semibold text-blue-600">
                Create a New Report
              </p>

              <h1 className="mt-2 text-3xl font-bold text-slate-900 sm:text-4xl md:text-5xl">
                Report an Item
              </h1>

              <p className="mt-4 max-w-2xl text-base leading-7 text-slate-600 sm:text-lg sm:leading-8">
                Report something you lost or
                found around campus. Provide
                clear information so other
                students can identify the item.
              </p>
            </div>
          </div>
        </section>

        {/* ===============================================
            FORM
        =============================================== */}

        <section className="mx-auto max-w-5xl px-4 py-8 sm:px-5 sm:py-12">
          <form
            onSubmit={handleSubmit}
            className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm sm:rounded-3xl"
          >
            {/* =========================================
                ITEM TYPE
            ========================================= */}

            <div className="border-b border-slate-200 p-5 sm:p-8">
              <h2 className="text-xl font-bold text-slate-900">
                What would you like to report?
              </h2>

              <p className="mt-2 text-sm text-slate-500">
                Select whether the item was lost
                or found.
              </p>

              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                {/* LOST */}

                <button
                  type="button"
                  disabled={loading}
                  onClick={() =>
                    setItemType(
                      "lost"
                    )
                  }
                  className={`rounded-2xl border-2 p-5 text-left transition ${
                    itemType ===
                    "lost"
                      ? "border-red-500 bg-red-50"
                      : "border-slate-200 hover:border-red-200"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${
                        itemType ===
                        "lost"
                          ? "bg-red-500 text-white"
                          : "bg-slate-100 text-slate-500"
                      }`}
                    >
                      <PackageSearch
                        size={22}
                      />
                    </div>

                    <div>
                      <h3 className="font-bold text-slate-900">
                        Lost Item
                      </h3>

                      <p className="mt-1 text-sm text-slate-500">
                        I lost something on
                        campus.
                      </p>
                    </div>
                  </div>
                </button>

                {/* FOUND */}

                <button
                  type="button"
                  disabled={loading}
                  onClick={() =>
                    setItemType(
                      "found"
                    )
                  }
                  className={`rounded-2xl border-2 p-5 text-left transition ${
                    itemType ===
                    "found"
                      ? "border-green-500 bg-green-50"
                      : "border-slate-200 hover:border-green-200"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${
                        itemType ===
                        "found"
                          ? "bg-green-500 text-white"
                          : "bg-slate-100 text-slate-500"
                      }`}
                    >
                      <PackageSearch
                        size={22}
                      />
                    </div>

                    <div>
                      <h3 className="font-bold text-slate-900">
                        Found Item
                      </h3>

                      <p className="mt-1 text-sm text-slate-500">
                        I found something on
                        campus.
                      </p>
                    </div>
                  </div>
                </button>
              </div>
            </div>

            {/* =========================================
                ITEM INFORMATION
            ========================================= */}

            <div className="p-5 sm:p-8">
              <div className="mb-8">
                <h2 className="text-xl font-bold text-slate-900">
                  Item Information
                </h2>

                <p className="mt-2 text-sm text-slate-500">
                  Enter as much information as
                  possible about the item.
                </p>
              </div>

              <div className="grid gap-6 md:grid-cols-2">
                {/* ITEM NAME */}

                <div className="md:col-span-2">
                  <FormLabel
                    icon={
                      <PackageSearch
                        size={17}
                      />
                    }
                    text="Item Name"
                  />

                  <input
                    type="text"
                    name="title"
                    value={
                      formData.title
                    }
                    onChange={
                      handleChange
                    }
                    placeholder="Example: Black Backpack"
                    disabled={loading}
                    className="mt-2 w-full rounded-xl border border-slate-300 px-4 py-3.5 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-slate-100"
                  />
                </div>

                {/* CATEGORY */}

                <div>
                  <FormLabel
                    icon={
                      <Tag
                        size={17}
                      />
                    }
                    text="Category"
                  />

                  <select
                    name="category"
                    value={
                      formData.category
                    }
                    onChange={
                      handleChange
                    }
                    disabled={loading}
                    className="mt-2 w-full rounded-xl border border-slate-300 bg-white px-4 py-3.5 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-slate-100"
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

                    <option value="Stationery">
                      Stationery
                    </option>

                    <option value="Accessories">
                      Accessories
                    </option>

                    <option value="Others">
                      Others
                    </option>
                  </select>
                </div>

                {/* DATE */}

                <div>
                  <FormLabel
                    icon={
                      <CalendarDays
                        size={17}
                      />
                    }
                    text={
                      itemType ===
                      "lost"
                        ? "Date Lost"
                        : "Date Found"
                    }
                  />

                  <input
                    type="date"
                    name="date"
                    value={
                      formData.date
                    }
                    onChange={
                      handleChange
                    }
                    disabled={loading}
                    className="mt-2 w-full rounded-xl border border-slate-300 px-4 py-3.5 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-slate-100"
                  />
                </div>

                {/* LOCATION */}

                <div className="md:col-span-2">
                  <FormLabel
                    icon={
                      <MapPin
                        size={17}
                      />
                    }
                    text={
                      itemType ===
                      "lost"
                        ? "Where did you lose it?"
                        : "Where did you find it?"
                    }
                  />

                  <input
                    type="text"
                    name="location"
                    value={
                      formData.location
                    }
                    onChange={
                      handleChange
                    }
                    disabled={loading}
                    placeholder="Example: University Library"
                    className="mt-2 w-full rounded-xl border border-slate-300 px-4 py-3.5 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-slate-100"
                  />
                </div>

                {/* DESCRIPTION */}

                <div className="md:col-span-2">
                  <FormLabel
                    icon={
                      <FileText
                        size={17}
                      />
                    }
                    text="Description"
                  />

                  <textarea
                    rows="5"
                    name="description"
                    value={
                      formData.description
                    }
                    onChange={
                      handleChange
                    }
                    disabled={loading}
                    placeholder="Describe the item, color, brand, identifying features..."
                    className="mt-2 w-full resize-none rounded-xl border border-slate-300 px-4 py-3.5 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-slate-100"
                  />
                </div>
              </div>

              {/* =========================================
                  IMAGE
              ========================================= */}

              <div className="mt-8">
                <FormLabel
                  icon={
                    <ImagePlus
                      size={17}
                    />
                  }
                  text="Item Image"
                />

                <label className="mt-2 flex cursor-pointer flex-col items-center justify-center overflow-hidden rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50 transition hover:border-blue-400 hover:bg-blue-50">
                  {imagePreview ? (
                    <img
                      src={
                        imagePreview
                      }
                      alt="Preview"
                      className="h-60 w-full object-cover sm:h-72"
                    />
                  ) : (
                    <div className="flex flex-col items-center px-5 py-12 text-center">
                      <div className="flex h-14 w-14 items-center justify-center rounded-full bg-blue-100 text-blue-600">
                        <UploadCloud
                          size={27}
                        />
                      </div>

                      <h3 className="mt-4 font-bold text-slate-800">
                        Upload item image
                      </h3>

                      <p className="mt-2 text-sm text-slate-500">
                        Click here to select
                        an image.
                      </p>

                      <p className="mt-1 text-xs text-slate-400">
                        PNG, JPG, JPEG or
                        WEBP • Max 5MB
                      </p>
                    </div>
                  )}

                  <input
                    type="file"
                    disabled={loading}
                    accept="image/png,image/jpeg,image/jpg,image/webp"
                    onChange={
                      handleImageChange
                    }
                    className="hidden"
                  />
                </label>

                {imagePreview && (
                  <button
                    type="button"
                    disabled={loading}
                    onClick={
                      handleRemoveImage
                    }
                    className="mt-3 text-sm font-semibold text-red-500 hover:underline disabled:opacity-50"
                  >
                    Remove image
                  </button>
                )}
              </div>

              {/* =========================================
                  REPORTED BY
              ========================================= */}

              <div className="mt-8 rounded-2xl bg-slate-50 p-5">
                <h3 className="font-bold text-slate-900">
                  Reported By
                </h3>

                <p className="mt-1 text-sm text-slate-500">
                  This information is
                  taken automatically
                  from your logged-in
                  account.
                </p>

                <div className="mt-5 grid gap-5 md:grid-cols-2">
                  <div>
                    <label className="text-sm font-semibold text-slate-700">
                      Name
                    </label>

                    <input
                      type="text"
                      value={
                        userProfile?.name ||
                        currentUser?.displayName ||
                        ""
                      }
                      disabled
                      className="mt-2 w-full rounded-xl border border-slate-200 bg-slate-100 px-4 py-3.5 text-slate-500 outline-none"
                    />
                  </div>

                  <div>
                    <label className="text-sm font-semibold text-slate-700">
                      Email
                    </label>

                    <input
                      type="email"
                      value={
                        userProfile?.email ||
                        currentUser?.email ||
                        ""
                      }
                      disabled
                      className="mt-2 w-full rounded-xl border border-slate-200 bg-slate-100 px-4 py-3.5 text-slate-500 outline-none"
                    />
                  </div>
                </div>
              </div>

              {/* =========================================
                  ERROR
              ========================================= */}

              {error && (
                <div className="mt-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-600">
                  {error}
                </div>
              )}

              {/* =========================================
                  BUTTONS
              ========================================= */}

              <div className="mt-8 flex flex-col-reverse gap-3 border-t border-slate-200 pt-7 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={
                    handleReset
                  }
                  disabled={loading}
                  className="rounded-xl border border-slate-300 px-6 py-3.5 font-semibold text-slate-600 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  Reset
                </button>

                <button
                  type="submit"
                  disabled={loading}
                  className={`rounded-xl px-7 py-3.5 font-semibold text-white transition disabled:cursor-not-allowed disabled:opacity-60 ${
                    itemType === "lost"
                      ? "bg-red-500 hover:bg-red-600"
                      : "bg-green-600 hover:bg-green-700"
                  }`}
                >
                  {loading
                    ? "Uploading & Saving..."
                    : itemType ===
                        "lost"
                      ? "Report Lost Item"
                      : "Report Found Item"}
                </button>
              </div>
            </div>
          </form>
        </section>
      </div>

      {/* ===============================================
          CUSTOM SUCCESS POPUP
      =============================================== */}

      <SuccessModal
        open={
          successModalOpen
        }
        title="Item Reported Successfully!"
        message={`Your ${
          itemType === "lost"
            ? "lost"
            : "found"
        } item has been added to CampusFind successfully.`}
        buttonText="View Item"
        onContinue={
          handleSuccessContinue
        }
      />
    </>
  );
}

function FormLabel({
  icon,
  text,
}) {
  return (
    <label className="flex items-center gap-2 text-sm font-semibold text-slate-700">
      <span className="text-slate-400">
        {icon}
      </span>

      {text}
    </label>
  );
}

export default ReportItem;