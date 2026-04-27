import type { Metadata } from 'next';
import { RootLayout } from '@payloadcms/next/layouts';
import config from '@payload-config';
import '@payloadcms/next/css';
import { importMap } from './admin/importMap';

import './custom.css';

type Args = { children: React.ReactNode };

export const metadata: Metadata = {
  title: 'Eryx Admin',
};

const Layout = ({ children }: Args) => (
  <RootLayout config={config} importMap={importMap}>{children}</RootLayout>
);

export default Layout;
