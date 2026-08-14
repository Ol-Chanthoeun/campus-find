// src/components/Navbar.jsx

import { useState } from "react";
import {
  Link,
  useNavigate,
} from "react-router-dom";

import {
  Menu,
  X,
  User,
  FileText,
  Handshake,
  SearchCheck,
  LogOut,
  ChevronDown,
} from "lucide-react";

import { useAuth } from "../context/AuthContext";

function Navbar() {
  const navigate = useNavigate();

  const [isOpen, setIsOpen] =
    useState(false);

  const [profileOpen, setProfileOpen] =
    useState(false);

  const {
    currentUser,
    userProfile,
    logout,
  } = useAuth();

  // =========================================
  // CLOSE MOBILE MENU
  // =========================================
  const closeMobileMenu = () => {
    setIsOpen(false);
  };

  // =========================================
  // LOGOUT
  // =========================================
  const handleLogout = async () => {
    try {
      await logout();

      setProfileOpen(false);
      setIsOpen(false);

      navigate("/");
    } catch (error) {
      console.error(
        "Logout error:",
        error
      );
    }
  };

  // =========================================
  // DISPLAY DATA
  // =========================================
  const displayName =
    userProfile?.name ||
    currentUser?.displayName ||
    "User";

  const displayEmail =
    userProfile?.email ||
    currentUser?.email ||
    "";

  const displayPhoto =
    userProfile?.photoURL ||
    currentUser?.photoURL ||
    "";

  const displayRole =
    userProfile?.role ||
    "user";

  return (
    <nav className="sticky top-0 z-50 border-b border-slate-200 bg-white shadow-sm">
      <div className="mx-auto max-w-7xl px-4 sm:px-5">
        <div className="flex h-[72px] items-center justify-between">

          {/* =================================================
              LOGO
          ================================================= */}
          <Link
            to="/"
            onClick={() => {
              closeMobileMenu();
              setProfileOpen(false);
            }}
            className="shrink-0 text-2xl font-bold text-blue-600"
          >
            Campus

            <span className="text-slate-900">
              Find
            </span>
          </Link>

          {/* =================================================
              DESKTOP MENU
          ================================================= */}
          <div className="hidden items-center gap-7 md:flex lg:gap-8">
            <Link
              to="/"
              className="font-medium text-slate-700 transition hover:text-blue-600"
            >
              Home
            </Link>

            <Link
              to="/lost"
              className="font-medium text-slate-700 transition hover:text-blue-600"
            >
              Lost Items
            </Link>

            <Link
              to="/found"
              className="font-medium text-slate-700 transition hover:text-blue-600"
            >
              Found Items
            </Link>

            <Link
              to="/report"
              className="font-medium text-slate-700 transition hover:text-blue-600"
            >
              Report Item
            </Link>
          </div>

          {/* =================================================
              DESKTOP RIGHT
          ================================================= */}
          <div className="hidden md:block">

            {/* NOT LOGGED IN */}
            {!currentUser ? (
              <div className="flex items-center gap-3">
                <Link
                  to="/login"
                  className="rounded-lg px-4 py-2.5 font-medium text-slate-700 transition hover:bg-slate-100"
                >
                  Login
                </Link>

                <Link
                  to="/register"
                  className="rounded-xl bg-blue-600 px-5 py-2.5 font-semibold text-white transition hover:bg-blue-700"
                >
                  Register
                </Link>
              </div>
            ) : (
              /* LOGGED IN */
              <div className="relative">
                <button
                  type="button"
                  onClick={() =>
                    setProfileOpen(
                      (prev) => !prev
                    )
                  }
                  className="flex items-center gap-3 rounded-xl px-3 py-2 transition hover:bg-slate-100"
                >
                  {/* AVATAR */}
                  {displayPhoto ? (
                    <img
                      src={displayPhoto}
                      alt={displayName}
                      className="h-10 w-10 rounded-full object-cover"
                    />
                  ) : (
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-100 font-bold text-blue-600">
                      {displayName
                        .charAt(0)
                        .toUpperCase()}
                    </div>
                  )}

                  {/* NAME / ROLE */}
                  <div className="text-left">
                    <p className="max-w-32 truncate text-sm font-semibold text-slate-800">
                      {displayName}
                    </p>

                    <p className="text-xs capitalize text-slate-400">
                      {displayRole}
                    </p>
                  </div>

                  <ChevronDown
                    size={17}
                    className={`text-slate-400 transition ${
                      profileOpen
                        ? "rotate-180"
                        : ""
                    }`}
                  />
                </button>

                {/* =================================================
                    PROFILE DROPDOWN
                ================================================= */}
                {profileOpen && (
                  <div className="absolute right-0 top-[55px] w-64 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl">

                    {/* USER INFO */}
                    <div className="border-b border-slate-100 px-5 py-4">
                      <p className="font-semibold text-slate-800">
                        {displayName}
                      </p>

                      <p className="mt-1 truncate text-xs text-slate-400">
                        {displayEmail}
                      </p>
                    </div>

                    {/* MENU */}
                    <div className="p-2">

                      {/* PROFILE */}
                      <DropdownLink
                        to="/profile"
                        icon={
                          <User size={18} />
                        }
                        text="My Profile"
                        close={() =>
                          setProfileOpen(false)
                        }
                      />

                      {/* POSTS */}
                      <DropdownLink
                        to="/my-posts"
                        icon={
                          <FileText size={18} />
                        }
                        text="My Posts"
                        close={() =>
                          setProfileOpen(false)
                        }
                      />

                      {/* CLAIMS */}
                      <DropdownLink
                        to="/my-claims"
                        icon={
                          <Handshake size={18} />
                        }
                        text="My Claims"
                        close={() =>
                          setProfileOpen(false)
                        }
                      />

                      {/* =========================================
                          MY RECOVERIES
                      ========================================= */}
                      <DropdownLink
                        to="/my-recoveries"
                        icon={
                          <SearchCheck size={18} />
                        }
                        text="My Recoveries"
                        close={() =>
                          setProfileOpen(false)
                        }
                      />

                      {/* ADMIN */}
                      {displayRole ===
                        "admin" && (
                        <>
                          <div className="my-2 border-t border-slate-100" />

                          <DropdownLink
                            to="/admin"
                            icon={
                              <User size={18} />
                            }
                            text="Admin Dashboard"
                            close={() =>
                              setProfileOpen(false)
                            }
                          />
                        </>
                      )}
                    </div>

                    {/* LOGOUT */}
                    <div className="border-t border-slate-100 p-2">
                      <button
                        type="button"
                        onClick={handleLogout}
                        className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-red-500 transition hover:bg-red-50"
                      >
                        <LogOut size={18} />

                        Logout
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* =================================================
              MOBILE BUTTON
          ================================================= */}
          <button
            type="button"
            onClick={() =>
              setIsOpen(
                (prev) => !prev
              )
            }
            className="rounded-lg p-2 text-slate-700 transition hover:bg-slate-100 md:hidden"
            aria-label={
              isOpen
                ? "Close menu"
                : "Open menu"
            }
          >
            {isOpen ? (
              <X size={26} />
            ) : (
              <Menu size={26} />
            )}
          </button>
        </div>

        {/* =================================================
            MOBILE MENU
        ================================================= */}
        {isOpen && (
          <div className="border-t border-slate-200 pb-5 pt-4 md:hidden">
            <div className="flex flex-col gap-1">

              {/* MAIN LINKS */}
              <MobileLink
                to="/"
                text="Home"
                close={
                  closeMobileMenu
                }
              />

              <MobileLink
                to="/lost"
                text="Lost Items"
                close={
                  closeMobileMenu
                }
              />

              <MobileLink
                to="/found"
                text="Found Items"
                close={
                  closeMobileMenu
                }
              />

              <MobileLink
                to="/report"
                text="Report Item"
                close={
                  closeMobileMenu
                }
              />

              <div className="my-3 border-t border-slate-200" />

              {/* =================================================
                  NOT LOGGED IN
              ================================================= */}
              {!currentUser ? (
                <>
                  <Link
                    to="/login"
                    onClick={
                      closeMobileMenu
                    }
                    className="rounded-xl px-4 py-3 text-center font-semibold text-slate-700 transition hover:bg-slate-100"
                  >
                    Login
                  </Link>

                  <Link
                    to="/register"
                    onClick={
                      closeMobileMenu
                    }
                    className="mt-1 rounded-xl bg-blue-600 px-4 py-3 text-center font-semibold text-white transition hover:bg-blue-700"
                  >
                    Register
                  </Link>
                </>
              ) : (
                <>
                  {/* =================================================
                      MOBILE PROFILE INFO
                  ================================================= */}
                  <div className="mb-3 flex items-center gap-3 rounded-xl bg-slate-50 p-4">
                    {displayPhoto ? (
                      <img
                        src={displayPhoto}
                        alt={displayName}
                        className="h-11 w-11 rounded-full object-cover"
                      />
                    ) : (
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-blue-100 font-bold text-blue-600">
                        {displayName
                          .charAt(0)
                          .toUpperCase()}
                      </div>
                    )}

                    <div className="min-w-0">
                      <p className="truncate font-semibold text-slate-800">
                        {displayName}
                      </p>

                      <p className="truncate text-xs text-slate-400">
                        {displayEmail}
                      </p>

                      <p className="mt-1 text-xs capitalize text-blue-500">
                        {displayRole}
                      </p>
                    </div>
                  </div>

                  {/* PROFILE */}
                  <MobileLink
                    to="/profile"
                    text="My Profile"
                    close={
                      closeMobileMenu
                    }
                  />

                  {/* POSTS */}
                  <MobileLink
                    to="/my-posts"
                    text="My Posts"
                    close={
                      closeMobileMenu
                    }
                  />

                  {/* CLAIMS */}
                  <MobileLink
                    to="/my-claims"
                    text="My Claims"
                    close={
                      closeMobileMenu
                    }
                  />

                  {/* =========================================
                      MY RECOVERIES
                  ========================================= */}
                  <MobileLink
                    to="/my-recoveries"
                    text="My Recoveries"
                    close={
                      closeMobileMenu
                    }
                  />

                  {/* ADMIN */}
                  {displayRole ===
                    "admin" && (
                    <>
                      <div className="my-2 border-t border-slate-200" />

                      <MobileLink
                        to="/admin"
                        text="Admin Dashboard"
                        close={
                          closeMobileMenu
                        }
                      />
                    </>
                  )}

                  {/* LOGOUT */}
                  <button
                    type="button"
                    onClick={
                      handleLogout
                    }
                    className="mt-2 flex items-center gap-2 rounded-xl px-4 py-3 font-semibold text-red-500 transition hover:bg-red-50"
                  >
                    <LogOut size={18} />

                    Logout
                  </button>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </nav>
  );
}

/* =====================================================
   DROPDOWN LINK
===================================================== */

function DropdownLink({
  to,
  icon,
  text,
  close,
}) {
  return (
    <Link
      to={to}
      onClick={close}
      className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-600 transition hover:bg-slate-100 hover:text-blue-600"
    >
      <span className="shrink-0">
        {icon}
      </span>

      <span className="truncate">
        {text}
      </span>
    </Link>
  );
}

/* =====================================================
   MOBILE LINK
===================================================== */

function MobileLink({
  to,
  text,
  close,
}) {
  return (
    <Link
      to={to}
      onClick={close}
      className="rounded-xl px-4 py-3 font-medium text-slate-700 transition hover:bg-slate-100 hover:text-blue-600"
    >
      {text}
    </Link>
  );
}

export default Navbar;