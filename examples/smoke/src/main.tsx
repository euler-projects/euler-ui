import './index.css';
import './i18n';
import React from 'react';
import ReactDOM from 'react-dom/client';
import { RouterProvider, createBrowserRouter } from 'react-router';
import { SmokeShell } from './SmokeShell';
import { DemoPage } from './DemoPage';

const router = createBrowserRouter([
  {
    path: '/',
    element: <SmokeShell />,
    children: [
      { index: true, element: <DemoPage />, handle: { title: 'nav.demo' } },
      { path: 'demo', element: <DemoPage />, handle: { title: 'nav.demo' } },
    ],
  },
]);

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <RouterProvider router={router} />
  </React.StrictMode>,
);
