import { RootProvider } from 'fumadocs-ui/provider/next';
import './global.css';
import { Bungee, Inter, JetBrains_Mono } from 'next/font/google';
import type { Metadata } from 'next';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-sans',
});

const mono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-mono',
});

const bungee = Bungee({
  subsets: ['latin'],
  weight: '400',
  variable: '--font-display',
});

export const metadata: Metadata = {
  title: {
    default: 'Quirl — A well-stirred shell',
    template: '%s · Quirl',
  },
  description:
    'Bash muscle memory, typed data pipelines, and one sandboxed Lua SDK in a single fast Rust binary.',
  metadataBase: new URL('https://www.quirl.dev/'),
  openGraph: {
    title: 'Quirl — A well-stirred shell',
    description:
      'Bash muscle memory, typed data pipelines, and one sandboxed Lua SDK.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Quirl — A well-stirred shell',
    description:
      'Bash muscle memory, typed data pipelines, and one sandboxed Lua SDK.',
  },
};

export default function Layout({ children }: LayoutProps<'/'>) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${mono.variable} ${bungee.variable}`}
      suppressHydrationWarning
    >
      <body className="flex min-h-screen flex-col">
        <RootProvider search={{ options: { type: 'static' } }}>
          {children}
        </RootProvider>
      </body>
    </html>
  );
}
