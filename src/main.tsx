import React, { useMemo, useState } from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter, matchRoutes, useLocation, useRoutes, type RouteObject } from "react-router-dom";
import "@fontsource/noto-sans-tc/400.css";
import "@fontsource/noto-sans-tc/500.css";
import "@fontsource/noto-sans-tc/700.css";
import "./styles.css";
import Layout from "./components/Layout";
import { LibraryProvider } from "./data/library";
import { ContentProvider } from "./data/repository";
import {
  OrganizationDetail,
  AnnouncementDetail,
  AdminEntry,
} from "./pages/ManagedContent";
import Home from "./pages/Home";
import Announcements from "./pages/Announcements";
import { Showcase, ShowcaseDetail, Resources } from "./pages/Library";
import {
  About,
  Seed,
  Courses,
  CourseDetail,
  NotFound,
} from "./pages/Content";
function getSiteRoutes(onShowcasesVisible: (visible: boolean) => void): RouteObject[] {
  return [
    {
      element: <Layout />,
      children: [
        {
          index: true,
          element: <Home onShowcasesVisible={onShowcasesVisible} />,
          handle: { content: true, library: "in-view" },
        },
        { path: "about", element: <About /> },
        { path: "seed", element: <Seed />, handle: { content: true } },
        { path: "organizations/:id", element: <OrganizationDetail />, handle: { content: true } },
        { path: "announcements", element: <Announcements />, handle: { content: true } },
        { path: "announcements/:id", element: <AnnouncementDetail />, handle: { content: true } },
        { path: "admin", element: <AdminEntry /> },
        { path: "courses", element: <Courses />, handle: { content: true } },
        { path: "courses/:id", element: <CourseDetail />, handle: { content: true } },
        { path: "showcase", element: <Showcase />, handle: { library: true } },
        { path: "showcase/:id", element: <ShowcaseDetail />, handle: { library: true } },
        { path: "resources", element: <Resources />, handle: { library: true } },
        { path: "*", element: <NotFound /> },
      ],
    },
  ];
}

function SiteRoutes() {
  const location = useLocation();
  const [homeShowcasesVisible, setHomeShowcasesVisible] = useState(false);
  const siteRoutes = useMemo(() => getSiteRoutes(setHomeShowcasesVisible), []);
  const routes = useRoutes(siteRoutes);
  const activeRoutes = matchRoutes(siteRoutes, location);
  const needsContent = activeRoutes?.some(({ route }) => route.handle?.content === true) ?? false;
  const needsLibrary = activeRoutes?.some(({ route }) =>
    route.handle?.library === true ||
    (route.handle?.library === "in-view" && homeShowcasesVisible),
  ) ?? false;

  return (
    <ContentProvider enabled={needsContent}>
      <LibraryProvider enabled={needsLibrary}>{routes}</LibraryProvider>
    </ContentProvider>
  );
}

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <BrowserRouter>
      <SiteRoutes />
    </BrowserRouter>
  </React.StrictMode>,
);
