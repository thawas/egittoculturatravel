
import { getTours, getPosts } from "@/lib/data";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import Link from "next/link";
import { i18n } from "@/i18n-config";

async function RouteListPage() {
    const tours = await getTours();
    const posts = await getPosts();

    const tourRoutes = tours.flatMap(tour => {
        if (!tour || !tour.slug) return [];
        const title = typeof tour.title === 'string' ? tour.title : (tour.title.en || Object.values(tour.title)[0]);
        if (typeof tour.slug === 'string') {
             return i18n.locales.map(lang => ({
                label: `Tour: ${title} (${lang})`,
                url: `/${lang}/tours/${tour.slug}`
            }));
        }
        if (typeof tour.slug === 'object') {
            return Object.entries(tour.slug).map(([lang, slug]) => ({
                label: `Tour: ${title} (${lang})`,
                url: `/${lang}/tours/${slug}`
            }));
        }
        return [];
    });

    const postRoutes = posts.flatMap(post => {
        if (!post || !post.slug) return [];
        const title = typeof post.title === 'string' ? post.title : (post.title.en || Object.values(post.title)[0]);
        if (typeof post.slug === 'string') {
             return i18n.locales.map(lang => ({
                label: `Blog: ${title} (${lang})`,
                url: `/${lang}/blog/${post.slug}`
            }));
        }
        if (typeof post.slug === 'object') {
            return Object.entries(post.slug).map(([lang, slug]) => ({
                label: `Blog: ${title} (${lang})`,
                url: `/${lang}/blog/${slug}`
            }));
        }
        return [];
    });

    return (
        <div className="container mx-auto py-8">
            <h1 className="text-3xl font-bold mb-2">Generated Static Routes</h1>
            <p className="text-muted-foreground mb-6">
                This page lists all the dynamic tour and blog pages that Next.js should build. If a link is not here, it was not generated.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <Card>
                    <CardHeader>
                        <CardTitle>Tour Routes ({tourRoutes.length})</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <ul className="space-y-2">
                            {tourRoutes.map((route, index) => (
                                <li key={`tour-${index}`}>
                                    <Link href={route.url} target="_blank" className="text-blue-500 hover:underline break-all">
                                        {route.url}
                                    </Link>
                                    <span className="text-muted-foreground ml-2 text-sm">({route.label})</span>
                                </li>
                            ))}
                        </ul>
                    </CardContent>
                </Card>
                 <Card>
                    <CardHeader>
                        <CardTitle>Blog Routes ({postRoutes.length})</CardTitle>
                    </CardHeader>
                    <CardContent>
                         <ul className="space-y-2">
                            {postRoutes.map((route, index) => (
                                <li key={`post-${index}`}>
                                    <Link href={route.url} target="_blank" className="text-blue-500 hover:underline break-all">
                                        {route.url}
                                    </Link>
                                    <span className="text-muted-foreground ml-2 text-sm">({route.label})</span>
                                </li>
                            ))}
                        </ul>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}

export default RouteListPage;
