import { createBrowserRouter, Navigate } from "react-router-dom"
import { PrivateRoute } from "./middleware/private-route"
import { AppLayout } from "./components/layouts/app-layout"
import LoginPage from "./pages/login"
import DashboardPage from "./pages/dashboard"
import RegisterPage from "./pages/register"
import TransactionsPage from "./pages/transactions"
import CategoriesPage from "./pages/categories"
import ProfilePage from "./pages/profile"

export const router = createBrowserRouter([
  {
    path: "/",
    element: <LoginPage />,
  },
  {
    path: "/register",
    element: <RegisterPage />,
  },
  {
    element: <PrivateRoute />,
    children: [
      {
        element: <AppLayout />,
        children: [
          {
            path: "/dashboard",
            element: <DashboardPage />,
          },
          {
            path: "/transactions",
            element: <TransactionsPage />,
          },
          {
            path: "/categories",
            element: <CategoriesPage />,
          },
          {
            path: "/profile",
            element: <ProfilePage />,
          },
        ],
      },
    ],
  },
  {
    path: "*",
    element: <Navigate to="/" replace />,
  },
])
