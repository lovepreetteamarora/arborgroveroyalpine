import './globals.css';
import { Footer, Header } from '../components/site';
import { Measurement } from '../components/measurement';
import { siteUrl } from '../lib/project';

export const metadata = {
  applicationName: 'Arbor Grove Brampton',
  ...(siteUrl ? { metadataBase: new URL(siteUrl) } : {}),
  verification: { google: process.env.GOOGLE_SITE_VERIFICATION || undefined },
  icons: [{ rel: 'icon', url: '/icon.png', type: 'image/png' }],
};

export default function RootLayout({ children }) {
  return (
    <html lang="en-CA">
      <body>
        <a className="skip-link" href="#content">Skip to content</a>
        <Header />
        <main id="content">{children}</main>
        <Footer />
        <Measurement />
      </body>
    </html>
  );
}
