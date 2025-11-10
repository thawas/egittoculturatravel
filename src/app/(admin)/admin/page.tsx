
import { getTours, getOrders, getTestimonials, getPosts } from '@/lib/data';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Car, ShoppingBag, Star, Newspaper } from 'lucide-react';
import Link from 'next/link';

async function StatCard({ title, value, icon: Icon, href }: { title: string, value: number, icon: React.ElementType, href: string }) {
    return (
        <Link href={href}>
            <Card className="hover:bg-muted/50 transition-colors">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">{title}</CardTitle>
                    <Icon className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                    <div className="text-2xl font-bold">{value}</div>
                </CardContent>
            </Card>
        </Link>
    );
}

export default async function AdminDashboardPage() {
    const [tours, orders, testimonials, posts] = await Promise.all([
        getTours(),
        getOrders(),
        getTestimonials(),
        getPosts(),
    ]);

    return (
        <div>
            <div className="flex items-center justify-between mb-6">
                 <div>
                    <h1 className="text-3xl font-bold">Dashboard</h1>
                    <p className="mt-2 text-muted-foreground">An overview of your website's content.</p>
                </div>
            </div>
           
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                <StatCard title="Total Tours" value={tours.length} icon={Car} href="/admin/tours" />
                <StatCard title="Total Orders" value={orders.length} icon={ShoppingBag} href="/admin/orders" />
                <StatCard title="Total Testimonials" value={testimonials.length} icon={Star} href="/admin/testimonials" />
                <StatCard title="Total Blog Posts" value={posts.length} icon={Newspaper} href="/admin/blog" />
            </div>
        </div>
    );
}
