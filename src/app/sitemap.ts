
import { getTours, getPosts, getCategories } from '@/lib/client-data';
import { i18n } from '@/i18n-config';
import { MetadataRoute } from 'next';

const BASE_URL = 'https://egittoculturatravel.com';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const allTours = await getTours();
  const allPosts = await getPosts();
  const allCategories = await getCategories();

  const locales = i18n.locales;

  const tourUrls = allTours
    .map((tour) =>
      locales.map((locale) => ({
        url: `${BASE_URL}/${locale}/tours/${tour.slug[locale] || tour.slug['en']}`,
        lastModified: tour.createdAt ? new Date(tour.createdAt) : new Date(),
        priority: 0.8,
      }))
    )
    .flat();
    
  const postUrls = allPosts
    .map((post) =>
      locales.map((locale) => ({
        url: `${BASE_URL}/${locale}/blog/${post.slug[locale] || post.slug['en']}`,
        lastModified: post.publishedAt || post.createdAt ? new Date(post.publishedAt || post.createdAt!) : new Date(),
        priority: 0.7,
      }))
    )
    .flat();
    
  const categoryUrls = allCategories
    .map((category) =>
      locales.map((locale) => ({
        url: `${BASE_URL}/${locale}/activity/${category.slug[locale] || category.slug['en']}`,
        lastModified: new Date(),
        priority: 0.6,
      }))
    )
    .flat();
    
  const staticPages = [
    { href: '' },
    { href: 'tours' },
    { href: 'blog' },
    { href: 'about' },
    { href: 'contact' },
    { href: 'testimonials' },
  ];
  
  const staticUrls = staticPages.map(page => 
    locales.map(locale => ({
        url: `${BASE_URL}/${locale}${page.href ? `/${page.href}` : ''}`,
        lastModified: new Date(),
        priority: page.href === '' ? 1.0 : 0.9,
    }))
  ).flat();

  return [...staticUrls, ...tourUrls, ...postUrls, ...categoryUrls];
}
