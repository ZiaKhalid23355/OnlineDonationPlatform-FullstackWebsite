import { lazy, Suspense } from "react";
import { createBrowserRouter, RouterProvider } from "react-router";
import Layout from "./components/Layout.jsx";
import ProtectedRoute from "./components/ProtectedRoute.jsx";
import { Loading } from "./components/States.jsx";
import About from "./pages/About.jsx";
import CauseDetail from "./pages/CauseDetail.jsx";
import Causes from "./pages/Causes.jsx";
import Contact from "./pages/Contact.jsx";
import Home from "./pages/Home.jsx";
import Login from "./pages/Login.jsx";
import MyDonations from "./pages/MyDonations.jsx";
import NotFound from "./pages/NotFound.jsx";
import Register from "./pages/Register.jsx";
import ThankYou from "./pages/ThankYou.jsx";

// Charts and admin screens load only when someone opens them
const Impact = lazy(() => import("./pages/Impact.jsx"));
const AdminLayout = lazy(() => import("./pages/admin/AdminLayout.jsx"));
const AdminOverview = lazy(() => import("./pages/admin/Overview.jsx"));
const AdminCauses = lazy(() => import("./pages/admin/Causes.jsx"));
const AdminDonations = lazy(() => import("./pages/admin/Donations.jsx"));
const AdminMessages = lazy(() => import("./pages/admin/Messages.jsx"));

const page = (element) => <Suspense fallback={<Loading />}>{element}</Suspense>;

const router = createBrowserRouter([
  {
    element: <Layout />,
    children: [
      { path: "/", element: <Home /> },
      { path: "/causes", element: <Causes /> },
      { path: "/causes/:slug", element: <CauseDetail /> },
      { path: "/thank-you/:reference", element: <ThankYou /> },
      { path: "/impact", element: page(<Impact />) },
      { path: "/about", element: <About /> },
      { path: "/contact", element: <Contact /> },
      { path: "/login", element: <Login /> },
      { path: "/register", element: <Register /> },
      {
        element: <ProtectedRoute />,
        children: [{ path: "/my-donations", element: <MyDonations /> }],
      },
      {
        element: <ProtectedRoute role="admin" />,
        children: [
          {
            path: "/admin",
            element: page(<AdminLayout />),
            children: [
              { index: true, element: page(<AdminOverview />) },
              { path: "causes", element: page(<AdminCauses />) },
              { path: "donations", element: page(<AdminDonations />) },
              { path: "messages", element: page(<AdminMessages />) },
            ],
          },
        ],
      },
      { path: "*", element: <NotFound /> },
    ],
  },
]);

export default function App() {
  return <RouterProvider router={router} />;
}
