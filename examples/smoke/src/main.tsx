import './index.css';
import './i18n';
import React from 'react';
import ReactDOM from 'react-dom/client';
import { RouterProvider, createBrowserRouter } from 'react-router';
import { AntdAppRoute } from '@euler-ui/console-kit/components';
import { SmokeShell } from './SmokeShell';
import { DemoPage } from './DemoPage';
import { DetailLayoutPlaygroundPage } from './DetailLayoutPlaygroundPage';
import { DataTablePlaygroundPage } from './DataTablePlaygroundPage';

const router = createBrowserRouter([
  {
    path: '/',
    element: <SmokeShell />,
    children: [
      { index: true, element: <DemoPage />, handle: { title: 'nav.demo' } },
      { path: 'demo', element: <DemoPage />, handle: { title: 'nav.demo' } },
      {
        element: <AntdAppRoute />,
        children: [
          {
            path: 'detail-layout',
            element: <DetailLayoutPlaygroundPage />,
            handle: { title: 'nav.detail_layout' },
          },
          {
            path: 'data-table',
            element: <DataTablePlaygroundPage />,
            handle: { title: 'nav.data_table' },
          },
        ],
      },
    ],
  },
]);

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <RouterProvider router={router} />
  </React.StrictMode>,
);
