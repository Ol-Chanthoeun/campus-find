import {
  useEffect,
  useRef,
  useState,
} from "react";

import {
  User,
  Mail,
  GraduationCap,
  Camera,
  Save,
  Pencil,
} from "lucide-react";

import {
  doc,
  setDoc,
} from "firebase/firestore";

import {
  updateProfile,
} from "firebase/auth";

import { db } from "../firebase/firebase";
import { useAuth } from "../context/AuthContext";

import SuccessModal from "../components/SuccessModal";
import ErrorModal from "../components/ErrorModal";

function Profile() {
  const {
    currentUser,
    userProfile,
  } = useAuth();

  const fileInputRef =
    useRef(null);

  const [editing, setEditing] =
    useState(false);

  const [loading, setLoading] =
    useState(false);

  const [
    uploadingImage,
    setUploadingImage,
  ] = useState(false);

  const [
    profilePhoto,
    setProfilePhoto,
  ] = useState("");

  const [profile, setProfile] =
    useState({
      name: "",
      studentId: "",
      email: "",
    });

  // =====================================================
  // MODALS
  // =====================================================

  const [
    successOpen,
    setSuccessOpen,
  ] = useState(false);

  const [
    successTitle,
    setSuccessTitle,
  ] = useState("");

  const [
    successMessage,
    setSuccessMessage,
  ] = useState("");

  const [
    errorOpen,
    setErrorOpen,
  ] = useState(false);

  const [
    errorMessage,
    setErrorMessage,
  ] = useState("");

  // =====================================================
  // LOAD USER DATA
  // =====================================================

  useEffect(() => {
    if (!currentUser) return;

    setProfile({
      name:
        userProfile?.name ||
        currentUser.displayName ||
        "",

      studentId:
        userProfile?.studentId ||
        "",

      email:
        userProfile?.email ||
        currentUser.email ||
        "",
    });

    setProfilePhoto(
      userProfile?.photoURL ||
        currentUser.photoURL ||
        ""
    );
  }, [
    currentUser,
    userProfile,
  ]);

  // =====================================================
  // SHOW SUCCESS
  // =====================================================

  const showSuccess = (
    title,
    message
  ) => {
    setSuccessTitle(title);
    setSuccessMessage(message);
    setSuccessOpen(true);
  };

  // =====================================================
  // SHOW ERROR
  // =====================================================

  const showError = (
    message
  ) => {
    setErrorMessage(message);
    setErrorOpen(true);
  };

  // =====================================================
  // INPUT CHANGE
  // =====================================================

  const handleChange = (e) => {
    const {
      name,
      value,
    } = e.target;

    setProfile((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // =====================================================
  // UPDATE PROFILE INFORMATION
  // =====================================================

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!currentUser) {
      return;
    }

    if (
      !profile.name.trim()
    ) {
      showError(
        "Full name is required."
      );

      return;
    }

    try {
      setLoading(true);

      // =========================================
      // FIRESTORE
      // =========================================

      await setDoc(
        doc(
          db,
          "users",
          currentUser.uid
        ),
        {
          uid:
            currentUser.uid,

          name:
            profile.name.trim(),

          studentId:
            profile.studentId.trim(),

          email:
            currentUser.email ||
            "",

          role:
            userProfile?.role ||
            "user",

          photoURL:
            profilePhoto ||
            currentUser.photoURL ||
            "",
        },
        {
          merge: true,
        }
      );

      // =========================================
      // FIREBASE AUTH
      // =========================================

      await updateProfile(
        currentUser,
        {
          displayName:
            profile.name.trim(),
        }
      );

      setEditing(false);

      showSuccess(
        "Profile Updated!",
        "Your profile information has been updated successfully."
      );
    } catch (error) {
      console.error(
        "Update profile error:",
        error
      );

      showError(
        error?.message ||
          "Failed to update profile."
      );
    } finally {
      setLoading(false);
    }
  };

  // =====================================================
  // PROFILE PHOTO UPLOAD
  // =====================================================

  const handleProfileImage =
    async (e) => {
      const file =
        e.target.files?.[0];

      if (
        !file ||
        !currentUser
      ) {
        return;
      }

      // =========================================
      // VALIDATE FILE
      // =========================================

      if (
        !file.type.startsWith(
          "image/"
        )
      ) {
        showError(
          "Please select a valid image file."
        );

        e.target.value =
          "";

        return;
      }

      // Max 5MB
      if (
        file.size >
        5 * 1024 * 1024
      ) {
        showError(
          "Image must be smaller than 5MB."
        );

        e.target.value =
          "";

        return;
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
        showError(
          "Cloudinary configuration is missing. Please check your .env file."
        );

        e.target.value =
          "";

        return;
      }

      try {
        setUploadingImage(
          true
        );

        // =========================================
        // 1. CLOUDINARY
        // =========================================

        const formData =
          new FormData();

        formData.append(
          "file",
          file
        );

        formData.append(
          "upload_preset",
          uploadPreset
        );

        const response =
          await fetch(
            `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
            {
              method: "POST",
              body: formData,
            }
          );

        const data =
          await response.json();

        if (
          !response.ok
        ) {
          throw new Error(
            data?.error?.message ||
              "Cloudinary upload failed."
          );
        }

        const photoURL =
          data.secure_url;

        if (!photoURL) {
          throw new Error(
            "Cloudinary did not return an image URL."
          );
        }

        // =========================================
        // 2. UPDATE LOCAL UI
        // =========================================

        setProfilePhoto(
          photoURL
        );

        // =========================================
        // 3. FIRESTORE
        // =========================================

        await setDoc(
          doc(
            db,
            "users",
            currentUser.uid
          ),
          {
            uid:
              currentUser.uid,

            name:
              userProfile?.name ||
              currentUser.displayName ||
              profile.name ||
              "User",

            studentId:
              userProfile?.studentId ||
              profile.studentId ||
              "",

            email:
              userProfile?.email ||
              currentUser.email ||
              "",

            role:
              userProfile?.role ||
              "user",

            photoURL,
          },
          {
            merge: true,
          }
        );

        // =========================================
        // 4. FIREBASE AUTH
        // =========================================

        await updateProfile(
          currentUser,
          {
            photoURL,
          }
        );

        // =========================================
        // SUCCESS
        // =========================================

        showSuccess(
          "Photo Updated!",
          "Your profile photo has been updated successfully."
        );
      } catch (error) {
        console.error(
          "Profile photo upload error:",
          error
        );

        showError(
          error?.message ||
            "Failed to upload profile photo."
        );
      } finally {
        setUploadingImage(
          false
        );

        if (e.target) {
          e.target.value =
            "";
        }
      }
    };

  // =====================================================
  // CANCEL EDIT
  // =====================================================

  const handleCancel = () => {
    setEditing(false);

    setProfile({
      name:
        userProfile?.name ||
        currentUser?.displayName ||
        "",

      studentId:
        userProfile?.studentId ||
        "",

      email:
        userProfile?.email ||
        currentUser?.email ||
        "",
    });
  };

  // =====================================================
  // DISPLAY VALUES
  // =====================================================

  const displayName =
    profile.name ||
    currentUser?.displayName ||
    "User";

  const firstLetter =
    displayName
      .charAt(0)
      .toUpperCase();

  const role =
    userProfile?.role ||
    "user";

  return (
    <>
      <div className="min-h-screen bg-slate-50">
        {/* ================= HEADER ================= */}

        <section className="border-b border-slate-200 bg-white">
          <div className="mx-auto max-w-7xl px-5 py-10 sm:py-12">
            <p className="font-semibold text-blue-600">
              My Account
            </p>

            <h1 className="mt-2 text-3xl font-bold text-slate-900 sm:text-4xl">
              Profile
            </h1>

            <p className="mt-3 text-slate-500">
              View and manage your
              CampusFind account
              information.
            </p>
          </div>
        </section>

        {/* ================= PROFILE CARD ================= */}

        <section className="mx-auto max-w-4xl px-4 py-8 sm:px-5 sm:py-12">
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm sm:rounded-3xl">
            {/* ================= PROFILE HEADER ================= */}

            <div className="bg-gradient-to-r from-blue-600 to-indigo-600 px-5 py-8 sm:px-8 sm:py-10">
              <div className="flex flex-col items-center gap-5 sm:flex-row">
                {/* AVATAR */}

                <div className="relative">
                  {profilePhoto ? (
                    <img
                      src={
                        profilePhoto
                      }
                      alt={
                        displayName
                      }
                      className="h-24 w-24 rounded-full border-4 border-white object-cover shadow"
                    />
                  ) : (
                    <div className="flex h-24 w-24 items-center justify-center rounded-full border-4 border-white bg-blue-100 text-3xl font-bold text-blue-600 shadow">
                      {firstLetter}
                    </div>
                  )}

                  {/* CAMERA */}

                  <button
                    type="button"
                    disabled={
                      uploadingImage
                    }
                    onClick={() =>
                      fileInputRef.current?.click()
                    }
                    className="absolute bottom-0 right-0 flex h-10 w-10 items-center justify-center rounded-full bg-white text-blue-600 shadow transition hover:bg-blue-50 disabled:cursor-not-allowed disabled:opacity-60"
                    title="Change profile photo"
                  >
                    <Camera
                      size={18}
                    />
                  </button>

                  {/* HIDDEN INPUT */}

                  <input
                    ref={
                      fileInputRef
                    }
                    type="file"
                    accept="image/png,image/jpeg,image/jpg,image/webp"
                    onChange={
                      handleProfileImage
                    }
                    className="hidden"
                  />
                </div>

                {/* USER INFO */}

                <div className="text-center sm:text-left">
                  <h2 className="text-2xl font-bold text-white">
                    {displayName}
                  </h2>

                  <p className="mt-1 text-blue-100">
                    <span className="capitalize">
                      {role}
                    </span>

                    {profile.studentId
                      ? ` • ${profile.studentId}`
                      : ""}
                  </p>

                  {uploadingImage && (
                    <p className="mt-2 text-sm font-medium text-white">
                      Uploading
                      photo...
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* ================= FORM ================= */}

            <form
              onSubmit={
                handleSubmit
              }
              className="p-5 sm:p-8"
            >
              <div className="mb-7 flex items-center justify-between gap-4">
                <div>
                  <h2 className="text-xl font-bold text-slate-900">
                    Personal
                    Information
                  </h2>

                  <p className="mt-1 text-sm text-slate-500">
                    Your CampusFind
                    account details.
                  </p>
                </div>

                {!editing && (
                  <button
                    type="button"
                    onClick={() =>
                      setEditing(
                        true
                      )
                    }
                    className="flex shrink-0 items-center gap-2 rounded-xl border border-slate-300 px-4 py-2.5 font-semibold text-slate-600 transition hover:bg-slate-50"
                  >
                    <Pencil
                      size={17}
                    />

                    Edit
                  </button>
                )}
              </div>

              {/* INPUTS */}

              <div className="grid gap-6 md:grid-cols-2">
                <ProfileInput
                  icon={
                    <User
                      size={19}
                    />
                  }
                  label="Full Name"
                  name="name"
                  value={
                    profile.name
                  }
                  onChange={
                    handleChange
                  }
                  disabled={
                    !editing
                  }
                />

                <ProfileInput
                  icon={
                    <GraduationCap
                      size={19}
                    />
                  }
                  label="Student ID"
                  name="studentId"
                  value={
                    profile.studentId
                  }
                  onChange={
                    handleChange
                  }
                  disabled={
                    !editing
                  }
                />

                <div className="md:col-span-2">
                  <ProfileInput
                    icon={
                      <Mail
                        size={19}
                      />
                    }
                    label="Email Address"
                    name="email"
                    type="email"
                    value={
                      profile.email
                    }
                    disabled
                  />
                </div>
              </div>

              {/* BUTTONS */}

              {editing && (
                <div className="mt-8 flex flex-col-reverse gap-3 border-t border-slate-200 pt-6 sm:flex-row sm:justify-end">
                  <button
                    type="button"
                    onClick={
                      handleCancel
                    }
                    disabled={
                      loading
                    }
                    className="rounded-xl border border-slate-300 px-5 py-3 font-semibold text-slate-600 transition hover:bg-slate-100 disabled:opacity-60"
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    disabled={
                      loading
                    }
                    className="flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    <Save
                      size={18}
                    />

                    {loading
                      ? "Saving..."
                      : "Save Changes"}
                  </button>
                </div>
              )}
            </form>
          </div>
        </section>
      </div>

      {/* =====================================================
          SUCCESS MODAL
      ===================================================== */}

      <SuccessModal
        open={successOpen}
        title={successTitle}
        message={successMessage}
        buttonText="Continue"
        onContinue={() =>
          setSuccessOpen(false)
        }
      />

      {/* =====================================================
          ERROR MODAL
      ===================================================== */}

      <ErrorModal
        open={errorOpen}
        title="Unable to Continue"
        message={errorMessage}
        onClose={() =>
          setErrorOpen(false)
        }
      />
    </>
  );
}

// =====================================================
// INPUT COMPONENT
// =====================================================

function ProfileInput({
  icon,
  label,
  name,
  value,
  onChange,
  type = "text",
  disabled,
}) {
  return (
    <div>
      <label className="text-sm font-semibold text-slate-700">
        {label}
      </label>

      <div
        className={`mt-2 flex items-center rounded-xl border px-4 transition ${
          disabled
            ? "border-slate-200 bg-slate-50"
            : "border-slate-300 bg-white focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-100"
        }`}
      >
        <span className="shrink-0 text-slate-400">
          {icon}
        </span>

        <input
          type={type}
          name={name}
          value={
            value || ""
          }
          onChange={
            onChange
          }
          disabled={
            disabled
          }
          className="min-w-0 w-full bg-transparent px-3 py-3.5 text-slate-700 outline-none disabled:cursor-not-allowed disabled:text-slate-500"
        />
      </div>
    </div>
  );
}

export default Profile;