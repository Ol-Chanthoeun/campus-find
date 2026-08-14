// src/App.jsx

import {
  BrowserRouter,
  Route,
  Routes,
} from "react-router-dom";

import PublicLayout from "./layouts/PublicLayout";

import ProtectedRoute from "./components/ProtectedRoute";
import AdminRoute from "./components/AdminRoute";

// ================= PUBLIC PAGES =================
import Home from "./pages/Home";
import LostItems from "./pages/LostItems";
import FoundItems from "./pages/FoundItems";
import ItemDetails from "./pages/ItemDetails";
import Login from "./pages/Login";
import Register from "./pages/Register";
import ForgotPassword from "./pages/ForgotPassword";

// ================= USER PAGES =================
import ReportItem from "./pages/ReportItem";
import Profile from "./pages/Profile";
import MyPosts from "./pages/MyPosts";
import MyClaims from "./pages/MyClaims";
import EditItem from "./pages/EditItem";
import ClaimItem from "./pages/ClaimItem";
import FoundLostItem from "./pages/FoundLostItem";

// ================= ADMIN PAGES =================
import AdminLayout from "./admin/AdminLayout";
import AdminDashboard from "./admin/AdminDashboard";
import ManageUsers from "./admin/ManageUsers";
import ManageItems from "./admin/ManageItems";
import ManageClaims from "./admin/ManageClaims";
import ManageRecoveries from "./admin/ManageRecoveries";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* =================================================
            PUBLIC WEBSITE
        ================================================= */}
        <Route
          element={
            <PublicLayout />
          }
        >
          <Route
            path="/"
            element={
              <Home />
            }
          />

          <Route
            path="/lost"
            element={
              <LostItems />
            }
          />

          <Route
            path="/found"
            element={
              <FoundItems />
            }
          />

          {/* STANDARD ITEM DETAILS ROUTE */}
          <Route
            path="/items/:id"
            element={
              <ItemDetails />
            }
          />

          {/* LOGIN */}
          <Route
            path="/login"
            element={
              <Login />
            }
          />

          {/* REGISTER */}
          <Route
            path="/register"
            element={
              <Register />
            }
          />

          {/* FORGOT PASSWORD */}
          <Route
            path="/forgot-password"
            element={
              <ForgotPassword />
            }
          />

          {/* =================================================
              USER ONLY
          ================================================= */}
          <Route
            element={
              <ProtectedRoute />
            }
          >
            <Route
              path="/report"
              element={
                <ReportItem />
              }
            />

            <Route
              path="/profile"
              element={
                <Profile />
              }
            />

            <Route
              path="/my-posts"
              element={
                <MyPosts />
              }
            />

            <Route
              path="/my-claims"
              element={
                <MyClaims />
              }
            />

            <Route
              path="/edit-item/:id"
              element={
                <EditItem />
              }
            />

            {/* CLAIM FOUND ITEM */}
            <Route
              path="/claim/:id"
              element={
                <ClaimItem />
              }
            />

            {/* FOUND A LOST ITEM */}
            <Route
              path="/found-lost-item/:id"
              element={
                <FoundLostItem />
              }
            />
          </Route>
        </Route>

        {/* =================================================
            ADMIN ONLY
        ================================================= */}
        <Route
          element={
            <AdminRoute />
          }
        >
          <Route
            path="/admin"
            element={
              <AdminLayout />
            }
          >
            <Route
              index
              element={
                <AdminDashboard />
              }
            />

            <Route
              path="users"
              element={
                <ManageUsers />
              }
            />

            <Route
              path="items"
              element={
                <ManageItems />
              }
            />

            <Route
              path="claims"
              element={
                <ManageClaims />
              }
            />

            <Route
              path="recoveries"
              element={
                <ManageRecoveries />
              }
            />
          </Route>
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;