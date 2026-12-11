import '@/styles/globals.css';
import '@/styles/theme.css';

import React from 'react';

import type { Metadata, Viewport } from 'next';

import { APP_DESCRIPTION, DISPLAY_APP_TITLE, LANGUAGE } from '@/shared/constants';
import { RootController } from '@/shared/controllers/dom';
import { Layout } from '@/shared/views/dom';

export const metadata: Metadata = {
	title: DISPLAY_APP_TITLE,
	description: APP_DESCRIPTION,
	icons: {
		icon: '/favicon.ico',
	},
};

export const viewport: Viewport = {
	minimumScale: 1,
	initialScale: 1,
	width: 'device-width',
	userScalable: false,
	viewportFit: 'cover',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
	return (
		<html lang={LANGUAGE}>
			<body suppressHydrationWarning>
				<Layout>
					<RootController>{children}</RootController>
				</Layout>
			</body>
		</html>
	);
}
