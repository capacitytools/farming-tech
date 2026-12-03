import { MetadataRoute } from 'next';
import { createClient } from '@supabase/supabase-js';

// Rebuild the sitemap every hour so new posts appear automatically
export const revalidate = 3600;

const SITE = process.env.NEXT_PUBLIC_SITE_URL || 'https://farmingtechbusiness.com';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );

  const { data } = await supabase
    .from('blogs')
    .select('slug, updated_at, created_at, indexable, status')
    .eq('status', 'published')
    .order('created_at', { ascending: false })
    .limit(5000);

  const posts = (data || [])
    .filter((b: any) => b.indexable !== false && b.slug)
    .map((b: any) => ({
      url: SITE + '/blog/' + b.slug,
      lastModified: new Date(b.updated_at || b.created_at || Date.now()),
      changeFrequency: 'weekly' as const,
      priority: 0.8,
    }));

  const statics = ['', '/blog', '/ebooks', '/market', '/communities', '/ai-farm'].map((p) => ({
    url: SITE + p,
    changeFrequency: 'daily' as const,
    priority: p === '' ? 1 : 0.7,
  }));

  return [...statics, ...posts];
}
