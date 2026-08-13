// src/admin/AdminLayout.jsx

import {
  NavLink,
  Outlet,
  useNavigate,
} from "react-router-dom";

import {
  LayoutDashboard,
  Users,
  PackageSearch,
  Handshake,
  SearchCheck,
  LogOut,
  Home,
  Menu,
  X,
  AlertTriangle,
  Loader2,
} from "lucide-react";

import { signOut } from "firebase/auth";
import { useState } from "react";

import { auth } from "../firebase/firebase";
import { useAuth } from "../context/AuthContext";

function AdminLayout() {
  const navigate = useNavigate();

  const {
    currentUser,
    userProfile,
  } = useAuth();

  const [sidebarOpen, setSidebarOpen] =
    useState(false);

  const [logoutModalOpen, setLogoutModalOpen] =
    useState(false);

  const [loggingOut, setLoggingOut] =
    useState(false);

  // =====================================================
  // ADMIN DATA
  // =====================================================

  const displayName =
    userProfile?.name ||
    currentUser?.displayName ||
    "Admin";

  const displayPhoto =
    userProfile?.photoURL ||
    currentUser?.photoURL ||
    "";

  const role =
    userProfile?.role ||
    "admin";

  const firstLetter =
    displayName
      ?.charAt(0)
      ?.toUpperCase() || "A";

  // =====================================================
  // OPEN LOGOUT MODAL
  // =====================================================

  const openLogoutModal = () => {
    setSidebarOpen(false);
    setLogoutModalOpen(true);
  };

  // =====================================================
  // CLOSE LOGOUT MODAL
  // =====================================================

  const closeLogoutModal = () => {
    if (loggingOut) return;

    setLogoutModalOpen(false);
  };

  // =====================================================
  // LOGOUT
  // =====================================================

  const handleLogout = async () => {
    try {
      setLoggingOut(true);

      await signOut(auth);

      setLogoutModalOpen(false);

      navigate("/login", {
        replace: true,
      });
    } catch (error) {
      console.error(
        "Admin logout error:",
        error
      );

      alert(
        "Failed to logout. Please try again."
      );
    } finally {
      setLoggingOut(false);
    }
  };

  // =====================================================
  // CLOSE SIDEBAR
  // =====================================================

  const closeSidebar = () => {
    setSidebarOpen(false);
  };

  return (
    <div className="min-h-screen bg-slate-50">
      {/* =================================================
          MOBILE SIDEBAR OVERLAY
      ================================================= */}

      {sidebarOpen && (
        <button
          type="button"
          aria-label="Close sidebar"
          onClick={closeSidebar}
          className="fixed inset-0 z-40 bg-slate-950/40 backdrop-blur-[2px] lg:hidden"
        />
      )}

      {/* =================================================
          SIDEBAR
      ================================================= */}

      <aside
        className={`
          fixed left-0 top-0 z-50
          flex h-dvh w-[280px] flex-col
          border-r border-slate-200 bg-white
          shadow-xl
          transition-transform duration-300 ease-in-out

          sm:w-72

          lg:h-screen
          lg:translate-x-0
          lg:shadow-none

          ${
            sidebarOpen
              ? "translate-x-0"
              : "-translate-x-full"
          }
        `}
      >
        {/* =================================================
            LOGO
        ================================================= */}

        <div className="flex h-16 shrink-0 items-center justify-between border-b border-slate-200 px-5 sm:h-20">
          <button
            type="button"
            onClick={() => {
              navigate("/");
              closeSidebar();
            }}
            className="text-xl font-bold sm:text-2xl"
          >
            <span className="text-blue-600">
              Campus
            </span>

            <span className="text-slate-900">
              Find
            </span>
          </button>

          {/* MOBILE CLOSE */}

          <button
            type="button"
            onClick={closeSidebar}
            aria-label="Close menu"
            className="
              flex h-10 w-10
              items-center justify-center
              rounded-xl
              text-slate-500
              transition
              hover:bg-slate-100
              hover:text-slate-900
              lg:hidden
            "
          >
            <X size={21} />
          </button>
        </div>

        {/* =================================================
            MENU
        ================================================= */}

        <div className="flex-1 overflow-y-auto px-4 py-5 sm:py-6">
          <p className="px-3 text-[11px] font-bold uppercase tracking-[0.15em] text-slate-400 sm:text-xs">
            Admin Menu
          </p>

          <nav className="mt-4 space-y-1.5">
            {/* DASHBOARD */}

            <AdminLink
              to="/admin"
              end
              icon={
                <LayoutDashboard
                  size={20}
                />
              }
              label="Dashboard"
              onClick={closeSidebar}
            />

            {/* USERS */}

            <AdminLink
              to="/admin/users"
              icon={
                <Users size={20} />
              }
              label="Manage Users"
              onClick={closeSidebar}
            />

            {/* ITEMS */}

            <AdminLink
              to="/admin/items"
              icon={
                <PackageSearch
                  size={20}
                />
              }
              label="Manage Items"
              onClick={closeSidebar}
            />

            {/* CLAIMS */}

            <AdminLink
              to="/admin/claims"
              icon={
                <Handshake
                  size={20}
                />
              }
              label="Manage Claims"
              onClick={closeSidebar}
            />

            {/* RECOVERIES */}

            <AdminLink
              to="/admin/recoveries"
              icon={
                <SearchCheck
                  size={20}
                />
              }
              label="Manage Recoveries"
              onClick={closeSidebar}
            />
          </nav>
        </div>

        {/* =================================================
            SIDEBAR FOOTER
        ================================================= */}

        <div className="shrink-0 border-t border-slate-200 bg-white p-4">
          {/* BACK WEBSITE */}

          <button
            type="button"
            onClick={() => {
              navigate("/");
              closeSidebar();
            }}
            className="
              flex w-full items-center gap-3
              rounded-xl px-4 py-3
              text-sm font-semibold text-slate-600
              transition
              hover:bg-slate-100
              hover:text-slate-900
              sm:text-base
            "
          >
            <Home
              size={20}
              className="shrink-0"
            />

            <span>
              Back to Website
            </span>
          </button>

          {/* LOGOUT */}

          <button
            type="button"
            onClick={openLogoutModal}
            className="
              mt-1
              flex w-full items-center gap-3
              rounded-xl px-4 py-3
              text-sm font-semibold text-red-500
              transition
              hover:bg-red-50
              hover:text-red-600
              sm:text-base
            "
          >
            <LogOut
              size={20}
              className="shrink-0"
            />

            <span>
              Logout
            </span>
          </button>
        </div>
      </aside>

      {/* =================================================
          MAIN AREA
      ================================================= */}

      <div className="min-h-screen min-w-0 lg:ml-72">
        {/* =================================================
            TOPBAR
        ================================================= */}

        <header
          className="
            sticky top-0 z-30
            flex h-16
            items-center justify-between
            border-b border-slate-200
            bg-white/95
            px-3
            backdrop-blur-md

            sm:h-20
            sm:px-5

            md:px-6

            lg:px-8
          "
        >
          {/* LEFT */}

          <div className="flex min-w-0 items-center gap-2 sm:gap-3">
            {/* HAMBURGER */}

            <button
              type="button"
              onClick={() =>
                setSidebarOpen(true)
              }
              aria-label="Open menu"
              className="
                flex h-10 w-10
                shrink-0
                items-center justify-center
                rounded-xl
                border border-slate-200
                bg-white
                text-slate-600
                shadow-sm
                transition
                hover:bg-slate-100
                lg:hidden
              "
            >
              <Menu size={21} />
            </button>

            {/* TITLE */}

            <div className="min-w-0">
              <p className="hidden text-xs text-slate-400 sm:block sm:text-sm">
                Administration
              </p>

              <h2 className="max-w-[150px] truncate text-sm font-bold text-slate-900 min-[400px]:max-w-[210px] sm:max-w-none sm:text-base">
                CampusFind Management
              </h2>
            </div>
          </div>

          {/* =================================================
              PROFILE
          ================================================= */}

          <div className="flex shrink-0 items-center gap-2 sm:gap-3">
            {/* IMAGE */}

            {displayPhoto ? (
              <img
                src={displayPhoto}
                alt={displayName}
                className="
                  h-9 w-9
                  shrink-0
                  rounded-full
                  border border-slate-200
                  object-cover

                  sm:h-11
                  sm:w-11
                "
              />
            ) : (
              <div
                className="
                  flex h-9 w-9
                  shrink-0
                  items-center justify-center
                  rounded-full
                  bg-blue-100
                  text-sm font-bold
                  text-blue-600

                  sm:h-11
                  sm:w-11
                  sm:text-base
                "
              >
                {firstLetter}
              </div>
            )}

            {/* NAME */}

            <div className="hidden min-w-0 md:block">
              <p className="max-w-[180px] truncate text-sm font-bold text-slate-900 lg:text-base">
                {displayName}
              </p>

              <p className="text-xs capitalize text-slate-400 lg:text-sm">
                {role === "admin"
                  ? "Administrator"
                  : role}
              </p>
            </div>
          </div>
        </header>

        {/* =================================================
            PAGE CONTENT
        ================================================= */}

        <main
          className="
            min-w-0
            overflow-hidden
            p-3

            min-[400px]:p-4

            sm:p-5

            md:p-6

            lg:p-8
          "
        >
          <Outlet />
        </main>
      </div>

      {/* =================================================
          LOGOUT CONFIRM MODAL
      ================================================= */}

      {logoutModalOpen && (
        <LogoutConfirmModal
          loading={loggingOut}
          onClose={closeLogoutModal}
          onConfirm={handleLogout}
        />
      )}
    </div>
  );
}

// =====================================================
// ADMIN LINK
// =====================================================

function AdminLink({
  to,
  icon,
  label,
  end = false,
  onClick,
}) {
  return (
    <NavLink
      to={to}
      end={end}
      onClick={onClick}
      className={({ isActive }) =>
        `
        flex items-center gap-3
        rounded-xl
        px-4 py-3
        text-sm font-semibold
        transition-all
        sm:text-base

        ${
          isActive
            ? `
              bg-blue-50
              text-blue-600
            `
            : `
              text-slate-600
              hover:bg-slate-100
              hover:text-slate-900
            `
        }
        `
      }
    >
      <span className="shrink-0">
        {icon}
      </span>

      <span className="truncate">
        {label}
      </span>
    </NavLink>
  );
}

// =====================================================
// LOGOUT CONFIRM MODAL
// =====================================================

function LogoutConfirmModal({
  loading,
  onClose,
  onConfirm,
}) {
  return (
    <div
      className="
        fixed inset-0 z-[100]
        flex items-center justify-center
        bg-slate-950/50
        p-4
        backdrop-blur-sm
      "
      onMouseDown={(e) => {
        if (
          e.target ===
            e.currentTarget &&
          !loading
        ) {
          onClose();
        }
      }}
    >
      <div
        className="
          w-full
          max-w-md
          overflow-hidden
          rounded-3xl
          border border-slate-200
          bg-white
          shadow-2xl
        "
      >
        {/* HEADER */}

        <div className="flex items-start justify-between gap-4 p-5 pb-0 sm:p-6 sm:pb-0">
          <div
            className="
              flex h-12 w-12
              shrink-0
              items-center justify-center
              rounded-2xl
              bg-red-100
              text-red-600
            "
          >
            <AlertTriangle
              size={24}
            />
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            aria-label="Close"
            className="
              flex h-9 w-9
              shrink-0
              items-center justify-center
              rounded-xl
              text-slate-400
              transition
              hover:bg-slate-100
              hover:text-slate-700
              disabled:cursor-not-allowed
              disabled:opacity-50
            "
          >
            <X size={20} />
          </button>
        </div>

        {/* CONTENT */}

        <div className="px-5 pb-5 pt-4 sm:px-6 sm:pb-6">
          <h2 className="text-xl font-bold text-slate-900 sm:text-2xl">
            Logout?
          </h2>

          <p className="mt-2 text-sm leading-6 text-slate-500 sm:text-base">
            Are you sure you want to logout from
            the CampusFind Admin Dashboard?
          </p>

          {/* ACTIONS */}

          <div className="mt-7 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="
                w-full rounded-xl
                border border-slate-300
                bg-white
                px-5 py-3
                font-semibold
                text-slate-700
                transition
                hover:bg-slate-50
                disabled:cursor-not-allowed
                disabled:opacity-50
                sm:w-auto
              "
            >
              Cancel
            </button>

            <button
              type="button"
              onClick={onConfirm}
              disabled={loading}
              className="
                flex w-full
                items-center justify-center
                gap-2
                rounded-xl
                bg-red-600
                px-5 py-3
                font-semibold
                text-white
                transition
                hover:bg-red-700
                disabled:cursor-not-allowed
                disabled:opacity-60
                sm:w-auto
              "
            >
              {loading ? (
                <>
                  <Loader2
                    size={18}
                    className="animate-spin"
                  />

                  Logging out...
                </>
              ) : (
                <>
                  <LogOut
                    size={18}
                  />

                  Logout
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default AdminLayout;