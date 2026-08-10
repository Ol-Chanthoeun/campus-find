import { Link } from "react-router-dom";

function Footer() {
  return (
    <footer className="mt-16 bg-slate-900 text-slate-300">
      <div className="mx-auto grid max-w-7xl gap-10 px-5 py-12 md:grid-cols-3">
        <div>
          <h2 className="mb-3 text-2xl font-bold text-white">
            Campus<span className="text-blue-400">Find</span>
          </h2>

          <p className="max-w-sm leading-7 text-slate-400">
            Helping university students report, search, and recover lost items
            around campus.
          </p>
        </div>

        <div>
          <h3 className="mb-4 font-semibold text-white">Quick Links</h3>

          <div className="flex flex-col gap-3">
            <Link to="/" className="hover:text-white">
              Home
            </Link>
            <Link to="/lost" className="hover:text-white">
              Lost Items
            </Link>
            <Link to="/found" className="hover:text-white">
              Found Items
            </Link>
            <Link to="/report" className="hover:text-white">
              Report Item
            </Link>
          </div>
        </div>

        <div>
          <h3 className="mb-4 font-semibold text-white">CampusFind</h3>

          <p className="text-slate-400">
            A Lost & Found Management System for University.
          </p>
        </div>
      </div>

      <div className="border-t border-slate-800 py-5 text-center text-sm text-slate-500">
        © 2026 CampusFind. All rights reserved.
      </div>
    </footer>
  );
}

export default Footer;