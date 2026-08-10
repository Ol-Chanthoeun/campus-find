import { useState } from "react";
import { Link } from "react-router-dom";
import { Menu, X } from "lucide-react";

function Navbar() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <nav className="sticky top-0 z-50 border-b border-slate-200 bg-white shadow-sm">
      <div className="mx-auto max-w-7xl px-5">
        <div className="flex items-center justify-between py-4">

          {/* Logo */}
          <Link
            to="/"
            onClick={() => setIsOpen(false)}
            className="text-2xl font-bold text-blue-600"
          >
            Campus<span className="text-slate-900">Find</span>
          </Link>

          {/* Desktop Menu */}
          <div className="hidden items-center gap-8 md:flex">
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

          {/* Desktop Auth */}
          <div className="hidden items-center gap-3 md:flex">
            <Link
              to="/login"
              className="rounded-lg px-4 py-2 font-medium text-slate-700 transition hover:bg-slate-100"
            >
              Login
            </Link>

            <Link
              to="/register"
              className="rounded-lg bg-blue-600 px-5 py-2.5 font-medium text-white transition hover:bg-blue-700"
            >
              Register
            </Link>
          </div>

          {/* Mobile Button */}
          <button
            onClick={() => setIsOpen(!isOpen)}
            className="rounded-lg p-2 text-slate-700 hover:bg-slate-100 md:hidden"
          >
            {isOpen ? <X size={26} /> : <Menu size={26} />}
          </button>
        </div>

        {/* Mobile Menu */}
        {isOpen && (
          <div className="border-t border-slate-200 pb-4 pt-3 md:hidden">
            <div className="flex flex-col gap-1">
              <Link
                to="/"
                onClick={() => setIsOpen(false)}
                className="rounded-lg px-4 py-3 font-medium text-slate-700 hover:bg-slate-100 hover:text-blue-600"
              >
                Home
              </Link>

              <Link
                to="/lost"
                onClick={() => setIsOpen(false)}
                className="rounded-lg px-4 py-3 font-medium text-slate-700 hover:bg-slate-100 hover:text-blue-600"
              >
                Lost Items
              </Link>

              <Link
                to="/found"
                onClick={() => setIsOpen(false)}
                className="rounded-lg px-4 py-3 font-medium text-slate-700 hover:bg-slate-100 hover:text-blue-600"
              >
                Found Items
              </Link>

              <Link
                to="/report"
                onClick={() => setIsOpen(false)}
                className="rounded-lg px-4 py-3 font-medium text-slate-700 hover:bg-slate-100 hover:text-blue-600"
              >
                Report Item
              </Link>

              <div className="my-2 border-t border-slate-200" />

              <Link
                to="/login"
                onClick={() => setIsOpen(false)}
                className="rounded-lg px-4 py-3 text-center font-medium text-slate-700 hover:bg-slate-100"
              >
                Login
              </Link>

              <Link
                to="/register"
                onClick={() => setIsOpen(false)}
                className="rounded-lg bg-blue-600 px-4 py-3 text-center font-medium text-white hover:bg-blue-700"
              >
                Register
              </Link>
            </div>
          </div>
        )}
      </div>
    </nav>
  );
}

export default Navbar;