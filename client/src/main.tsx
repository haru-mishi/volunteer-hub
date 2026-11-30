import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { createBrowserRouter } from "react-router";
import { RouterProvider } from "react-router/dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import "./index.css";
import { Layout } from "./components/Layout";
import { HomePage } from "./pages/HomePage";
import { ActivitiesPage } from "./pages/ActivitiesPage";
import { ActivityDetailPage } from "./pages/ActivityDetailPage";
import { BookmarksPage } from "./pages/BookmarksPage";
import { AdminPage } from "./pages/AdminPage";
import { AdminFormPage } from "./pages/AdminFormPage";
import { NotFoundPage } from "./pages/NotFoundPage";
import { RouteErrorPage } from "./pages/RouteErrorPage";
import { LoginPage } from "./pages/LoginPage";
import { RegisterPage } from "./pages/RegisterPage";
import { ProfilePage } from "./pages/ProfilePage";
import { RequireAdmin, RequireAuth } from "./components/RouteGuards";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { staleTime: 30_000, retry: 1, refetchOnWindowFocus: false },
  },
});

const router = createBrowserRouter([
  {
    path: "/",
    Component: Layout,
    ErrorBoundary: RouteErrorPage,
    children: [
      { index: true, Component: HomePage },
      { path: "activities", Component: ActivitiesPage },
      { path: "activities/:id", Component: ActivityDetailPage },
      { path: "bookmarks", Component: BookmarksPage },
      { path: "login", Component: LoginPage },
      { path: "register", Component: RegisterPage },
      {
        Component: RequireAuth,
        children: [{ path: "profile", Component: ProfilePage }],
      },
      {
        Component: RequireAdmin,
        children: [
          { path: "admin", Component: AdminPage },
          { path: "admin/new", Component: AdminFormPage },
          { path: "admin/:id/edit", Component: AdminFormPage },
        ],
      },
      { path: "*", Component: NotFoundPage },
    ],
  },
], { basename: import.meta.env.BASE_URL });

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
    </QueryClientProvider>
  </StrictMode>,
);
