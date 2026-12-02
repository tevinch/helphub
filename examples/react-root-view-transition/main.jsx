import React, { ViewTransition, useSyncExternalStore } from 'react';
import { createRoot } from 'react-dom/client';
import { createBrowserRouter, NavLink, Outlet, ScrollRestoration, useLocation, useNavigationType } from 'react-router';
import { RouterProvider } from 'react-router/dom';
import './styles.css';

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

function subscribeToMotionPreference(notify) {
  reducedMotion.addEventListener('change', notify);
  return () => reducedMotion.removeEventListener('change', notify);
}

function RouteTransition() {
  const { key } = useLocation();
  const navigationType = useNavigationType();
  const shouldReduceMotion = useSyncExternalStore(subscribeToMotionPreference, () => reducedMotion.matches);
  if (navigationType !== 'PUSH' || shouldReduceMotion || typeof document.startViewTransition !== 'function') {
    return null;
  }

  // In React 19.3.1, mounting the boundary starts the document transition.
  // It has no captured children, so the document root supplies both images.
  return <ViewTransition key={key} default="none" />;
}

function Page({ heading, entries }) {
  const { pathname } = useLocation();
  return (
    <main data-route={pathname}>
      <h1>{heading}</h1>
      <ol>
        {Array.from({ length: 60 }, (_, index) => (
          <li key={index}>{entries} {index + 1}</li>
        ))}
      </ol>
    </main>
  );
}

function Layout() {
  return (
    <>
      <nav aria-label="Notes">
        <NavLink to="/" end>Field notes</NavLink>
        <NavLink to="/archive">Archive</NavLink>
      </nav>
      <RouteTransition />
      <Outlet />
      <ScrollRestoration />
    </>
  );
}

const router = createBrowserRouter([{
  element: <Layout />,
  children: [
    { index: true, element: <Page heading="Field notes" entries="Recent entry" /> },
    { path: 'archive', element: <Page heading="Archive" entries="Archived entry" /> },
  ],
}]);

createRoot(document.querySelector('#app')).render(<RouterProvider router={router} />);
