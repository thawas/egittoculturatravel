

'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import Link from "next/link";
import { ShipWheel, Newspaper, Palette, Image, Star, Languages, Settings, Users, ShoppingCart, UserCog, FileText, TrendingUp, Eye } from "lucide-react";
import { useAuthorizedUser } from "@/hooks/useAdminUser";
import { Skeleton } from "@/components/ui/skeleton";
import { useEffect, useMemo, useState, useTransition } from "react";
import { getOrdersClient, getToursClient, getCategoriesClient, getSubscribersClient, getVisitsClient } from "@/lib/client-data";
import { Order, Tour, Category, Subscriber, Visit } from "@/lib/definitions";
import { Bar, BarChart as RechartsBarChart, Pie, PieChart as RechartsPieChart, Cell, ResponsiveContainer, XAxis, YAxis, Tooltip, Legend } from "recharts";
import { format, subDays } from 'date-fns';

const allAdminSections = [
    { name: "Manage Tours", href: "/admin/tours", icon: ShipWheel, description: "Create, edit, and delete tour packages.", roles: ['admin', 'editor'] },
    { name: "Manage Posts", href: "/admin/posts", icon: Newspaper, description: "Write and manage blog posts.", roles: ['admin', 'editor'] },
    { name: "Manage Content", href: "/admin/content", icon: FileText, description: "Create and manage generic content pages.", roles: ['admin', 'editor'] },
    { name: "Manage Categories", href: "/admin/categories", icon: Palette, description: "Organize your tours and posts.", roles: ['admin', 'editor'] },
    { name: "Manage Sliders", href: "/admin/sliders", icon: Image, description: "Control the homepage hero slider.", roles: ['admin', 'editor'] },
    { name: "Manage Testimonials", href: "/admin/testimonials", icon: Star, description: "Curate customer testimonials.", roles: ['admin', 'editor'] },
    { name: "Manage Subscribers", href: "/admin/subscribers", icon: Users, description: "View newsletter subscribers.", roles: ['admin', 'editor'] },
    { name: "Manage Orders", href: "/admin/orders", icon: ShoppingCart, description: "View tour bookings and requests.", roles: ['admin', 'editor'] },
    { name: "Manage Users", href: "/admin/users", icon: UserCog, description: "Manage user roles and permissions.", roles: ['admin'] },
    { name: "Localization", href: "/admin/localization", icon: Languages, description: "Manage site languages and currencies.", roles: ['admin'] },
    { name: "Site Settings", href: "/admin/settings", icon: Settings, description: "Configure global site settings.", roles: ['admin'] },
];

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8', '#82ca9d'];

function ToursByCategoryChart({ tours, categories }: { tours: Tour[], categories: Category[] }) {
    const data = useMemo(() => {
        const categoryCounts: { [key: string]: number } = {};
        tours.forEach(tour => {
            tour.categoryIds?.forEach(catId => {
                categoryCounts[catId] = (categoryCounts[catId] || 0) + 1;
            });
        });

        return Object.entries(categoryCounts).map(([catId, count]) => {
            const category = categories.find(c => c.id === catId);
            return {
                name: category?.name?.['en'] || 'Unknown',
                value: count
            };
        }).filter(item => item.value > 0);
    }, [tours, categories]);

    return (
        <Card>
            <CardHeader>
                <CardTitle>Tours by Category</CardTitle>
            </CardHeader>
            <CardContent>
                 <ResponsiveContainer width="100%" height={300}>
                    <RechartsPieChart>
                        <Pie
                            data={data}
                            cx="50%"
                            cy="50%"
                            labelLine={false}
                            outerRadius={80}
                            fill="#8884d8"
                            dataKey="value"
                            label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                        >
                            {data.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                            ))}
                        </Pie>
                        <Tooltip />
                        <Legend />
                    </RechartsPieChart>
                </ResponsiveContainer>
            </CardContent>
        </Card>
    );
}

function RecentOrdersChart({ orders }: { orders: Order[] }) {
    const data = useMemo(() => {
        const last7Days = Array.from({ length: 7 }).map((_, i) => {
            const d = subDays(new Date(), i);
            return { date: format(d, 'MMM d'), count: 0 };
        }).reverse();

        orders.forEach(order => {
            const orderDate = new Date(order.createdAt);
            const dayEntry = last7Days.find(d => new Date(d.date).toDateString() === orderDate.toDateString());
            if (dayEntry) {
                dayEntry.count++;
            }
        });
        return last7Days;
    }, [orders]);
    
    return (
        <Card>
            <CardHeader>
                <CardTitle>Recent Orders (Last 7 Days)</CardTitle>
            </CardHeader>
            <CardContent>
                 <ResponsiveContainer width="100%" height={300}>
                    <RechartsBarChart data={data}>
                        <XAxis dataKey="date" />
                        <YAxis allowDecimals={false} />
                        <Tooltip />
                        <Bar dataKey="count" fill="#8884d8" name="Orders" />
                    </RechartsBarChart>
                </ResponsiveContainer>
            </CardContent>
        </Card>
    )
}

function RecentVisitsChart({ visits }: { visits: Visit[] }) {
    const data = useMemo(() => {
        const last30Days = Array.from({ length: 30 }).map((_, i) => {
            const d = subDays(new Date(), i);
            return { date: format(d, 'MMM d'), count: 0 };
        }).reverse();

        const visitsByDate = new Map(visits.map(v => [v.date, v.count]));

        last30Days.forEach(day => {
            const dateKey = format(new Date(day.date), 'yyyy-MM-dd');
             if (visitsByDate.has(dateKey)) {
                day.count = visitsByDate.get(dateKey)!;
            }
        });

        return last30Days;
    }, [visits]);
    
    return (
        <Card>
            <CardHeader>
                <CardTitle>Recent Visits (Last 30 Days)</CardTitle>
            </CardHeader>
            <CardContent>
                 <ResponsiveContainer width="100%" height={300}>
                    <RechartsBarChart data={data}>
                        <XAxis dataKey="date" />
                        <YAxis allowDecimals={false} />
                        <Tooltip />
                        <Bar dataKey="count" fill="#00C49F" name="Visits" />
                    </RechartsBarChart>
                </ResponsiveContainer>
            </CardContent>
        </Card>
    )
}

export default function AdminPage() {
  const { role, loading: userLoading } = useAuthorizedUser();
  const [isPending, startTransition] = useTransition();
  const [stats, setStats] = useState({
      orders: [] as Order[],
      tours: [] as Tour[],
      categories: [] as Category[],
      subscribers: [] as Subscriber[],
      visits: [] as Visit[],
  });
  const dataLoading = isPending || userLoading;

  useEffect(() => {
      startTransition(async () => {
          const [orders, tours, categories, subscribers, visits] = await Promise.all([
              getOrdersClient(),
              getToursClient(true),
              getCategoriesClient(),
              getSubscribersClient(),
              getVisitsClient(30)
          ]);
          setStats({ orders, tours, categories, subscribers, visits });
      });
  }, []);

  const totalVisits = useMemo(() => stats.visits.reduce((acc, v) => acc + v.count, 0), [stats.visits]);

  if (dataLoading) {
      return (
          <div className="container mx-auto py-8 w-full">
              <Skeleton className="h-10 w-1/3 mb-2" />
              <Skeleton className="h-6 w-1/2 mb-8" />
               <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                  <Skeleton className="h-24 w-full" />
                  <Skeleton className="h-24 w-full" />
                  <Skeleton className="h-24 w-full" />
                   <Skeleton className="h-24 w-full" />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {Array.from({ length: 9 }).map((_, i) => (
                      <Skeleton key={i} className="h-32 w-full" />
                  ))}
              </div>
          </div>
      )
  }

  const adminSections = allAdminSections.filter(section => role && section.roles.includes(role));

  return (
    <div className="container mx-auto py-8 w-full">
      <h1 className="text-3xl font-bold mb-2">Admin Dashboard</h1>
      <p className="text-muted-foreground mb-8">Welcome! Here's a snapshot of your website's activity.</p>
      
       <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <Card>
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                    <CardTitle className="text-sm font-medium">Total Tours</CardTitle>
                    <ShipWheel className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                    <div className="text-2xl font-bold">{stats.tours.length}</div>
                </CardContent>
            </Card>
            <Card>
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                    <CardTitle className="text-sm font-medium">Total Orders</CardTitle>
                    <ShoppingCart className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                    <div className="text-2xl font-bold">{stats.orders.length}</div>
                </CardContent>
            </Card>
            <Card>
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                    <CardTitle className="text-sm font-medium">Subscribers</CardTitle>
                    <Users className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                    <div className="text-2xl font-bold">{stats.subscribers.length}</div>
                </CardContent>
            </Card>
            <Card>
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                    <CardTitle className="text-sm font-medium">Total Visits (30 days)</CardTitle>
                    <Eye className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                    <div className="text-2xl font-bold">{totalVisits}</div>
                </CardContent>
            </Card>
        </div>
        
        {role === 'admin' && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
                <RecentVisitsChart visits={stats.visits} />
                <ToursByCategoryChart tours={stats.tours} categories={stats.categories} />
            </div>
        )}

      <h2 className="text-2xl font-bold mb-4 mt-12">Management Sections</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {adminSections.map(section => (
            <Link href={section.href} key={section.href}>
                <Card className="hover:shadow-lg transition-shadow duration-300 h-full">
                    <CardHeader className="flex flex-row items-center gap-4">
                        <section.icon className="h-8 w-8 text-primary" />
                        <div>
                            <CardTitle>{section.name}</CardTitle>
                        </div>
                    </CardHeader>
                    <CardContent>
                        <CardDescription>{section.description}</CardDescription>
                    </CardContent>
                </Card>
            </Link>
        ))}
      </div>
    </div>
  );
}

