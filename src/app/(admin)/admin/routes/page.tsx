
import { getTours, getPosts } from "@/lib/data";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import Link from "next/link";
import { i18n } from "@/i18n-config";

async function RouteListPage() {
    const tours = await getTours();
    const posts = await getPosts();

    const tourRoutes = tours.flatMap(tour => {
        if (tour && tour.slug) {
             const title = typeof tour.title === 'string' ? tour.title : (tour.title.en || Object.values(tour.title)[0]);
             return [{
                label: `Tour: ${title}`,
                url: `/tours/${tour.slug}`
            }];
        }
        return [];
    });

     const postRoutes = posts.flatMap(post => {
        if (post && post.slug) {
             const title = typeof post.title === 'string' ? post.title : (post.title.en || Object.values(post.title)[0]);
             return [{
                label: `Blog: ${title}`,
                url: `/blog/${post.slug}`
            }];
        }
        return [];
    });

    return (
        <div className="container mx-auto py-8">
            <h1 className="text-3xl font-bold mb-2">Generated Static Routes</h1>
            <p className="text-muted-foreground mb-6">
                This page lists all the dynamic tour and blog pages that Next.js has successfully built. If a link is not here, it was not generated.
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
