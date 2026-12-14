import { generatePageMetadata, RootPage } from '@payloadcms/next/views';
import type { Metadata } from 'next';
import Link from 'next/link';
import config from '@/payload.config';
import { siteName } from '@/lib/brand';
import { cmsConfigured } from '@/lib/cms-settings';
import { importMap } from '../importMap';

export const dynamic = 'force-dynamic';
type Props = { params: Promise<{ segments: string[] }>; searchParams: Promise<Record<string, string | string[]>> };

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const robots = { index: false, follow: false };
  if (!cmsConfigured()) {
    return { title: `Inhaltsverwaltung | ${siteName}`, robots };
  }

  const metadata = await generatePageMetadata({ config, params, searchParams });
  return { ...metadata, robots };
}

export default function AdminPage(props: Props) {
  if (!cmsConfigured()) return <main style={{ maxWidth: 640, margin: '4rem auto', padding: '1rem', fontFamily: 'Arial, sans-serif' }}>
    <h1>Verwaltung noch nicht eingerichtet</h1><p>Der geschützte Verwaltungsbereich wird vor der Übergabe eingerichtet.</p><Link href="/">Zur Website</Link>
  </main>;
  return RootPage({ ...props, config, importMap });
}
