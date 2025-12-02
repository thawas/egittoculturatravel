
'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import Link from "next/link";
import { ShipWheel, Newspaper, Palette, Image, Star, Languages, Settings, Users, ShoppingCart, UserCog, FileText, TrendingUp, Eye, Wrench, Info, AlertTriangle, CheckCircle, Clock } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { useEffect, useMemo, useState, useTransition } from "react";
import { getOrdersClient, getToursClient, getCategoriesClient, getSubscribersClient, getVisitsClient, getSiteSettingsClient } from "@/lib/client-data";
import { Order, Tour, Category, Subscriber, Visit, SiteSettings, OrderStatus } from "@/lib/definitions";
import { Bar, BarChart as RechartsBarChart, Pie, PieChart as RechartsPieChart, Cell, ResponsiveContainer, XAxis, YAxis, Tooltip, Legend, CartesianGrid } from "recharts";
import { format, subDays, startOfYear } from 'date-fns';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useFirebase } from "@/firebase";

const allAdminSections = [
    { name: "Manage Tours", href: "/admin/tours", icon: ShipWheel, description: "Create, edit, and delete tour packages.", roles: ['admin', 'editor'] },
    { name: "Manage Posts", href: "/admin/posts", icon: Newspaper, description: "Write and manage blog posts.", roles: ['admin', 'editor'] },
    { name: "About Us Page", href: "/admin/content/about", icon: Info, description: "Edit the content of the 'About Us' page.", roles: ['admin', 'editor'] },
    { name: "Content Strings", href: "/admin/content", icon: FileText, description: "Manage site-wide text and translations.", roles: ['admin', 'editor'] },
    { name: "Manage Categories", href: "/admin/categories", icon: Palette, description: "Organize your tours and posts.", roles: ['admin', 'editor'] },
    { name: "Manage Sliders", href: "/admin/sliders", icon: Image, description: "Control the homepage hero slider.", roles: ['admin', 'editor'] },
    { name: "Manage Testimonials", href: "/admin/testimonials", icon: Star, description: "Curate customer testimonials.", roles: ['admin', 'editor'] },
    { name: "Manage Subscribers", href: "/admin/subscribers", icon: Users, description: "View newsletter subscribers.", roles: ['admin', 'editor'] },
    { name: "Manage Orders", href: "/admin/orders", icon: ShoppingCart, description: "View tour bookings and requests.", roles: ['admin', 'editor'] },
    { name: "Manage Users", href: "/admin/users", icon: UserCog, description: "Manage user roles and permissions.", roles: ['admin'] },
    { name: "Localization", href: "/admin/localization", icon: Languages, description: "Manage site languages and currencies.", roles: ['admin'] },
    { name: "Tools", href: "/admin/tools", icon: Wrench, description: "One-off tools for site maintenance.", roles: ['admin'] },
    { name: "Site Settings", href: "/admin/settings", icon: Settings, description: "Configure global site settings.", roles: ['admin'] },
];

const COLORS = ['#c38846', '#d4a068', '#e5b88a', '#f6d0ac', '#9a6b38', '#714e29', '#48311b'];

function ToursByParentCategoryChart({ tours, categories }: { tours: Tour[], categories: Category[] }) {
    const data = useMemo(() => {
        const parentCategories = categories.filter(c => !c.parentId);
        const categoryMap = new Map(categories.map(c => [c.id, c]));

        const tourCounts: { [key: string]: number } = {};

        tours.forEach(tour => {
            tour.categoryIds?.forEach(catId => {
                const category = categoryMap.get(catId);
                const parentId = category?.parentId;
                const key = parentId || catId;
                tourCounts[key] = (tourCounts[key] || 0) + 1;
            });
        });
        
        return parentCategories
            .map(pCat => ({
                name: pCat.name?.['en'] || pCat.slug,
                value: tourCounts[pCat.id] || 0
            }))
            .filter(item => item.value > 0)
            .sort((a, b) => b.value - a.value);

    }, [tours, categories]);

    return (
        <Card>
            <CardHeader>
                <CardTitle className="text-base md:text-lg">Tours by Parent Category</CardTitle>
            </CardHeader>
            <CardContent>
                 <ResponsiveContainer width="100%" height={150}>
                    <RechartsBarChart data={data} layout="vertical" margin={{ top: 5, right: 10, left: 60, bottom: 5 }}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis type="number" allowDecimals={false} fontSize={12} />
                        <YAxis dataKey="name" type="category" fontSize={12} />
                        <Tooltip wrapperClassName="text-sm" />
                        <Bar dataKey="value" name="Tours" barSize={20}>
                            {data.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                            ))}
                        </Bar>
                    </RechartsBarChart>
                </ResponsiveContainer>
            </CardContent>
        </Card>
    );
}

function ToursBySubCategoryChart({ tours, categories }: { tours: Tour[], categories: Category[] }) {
    const data = useMemo(() => {
        const subCategories = categories.filter(c => c.parentId);
        const tourCounts: { [key: string]: number } = {};

        tours.forEach(tour => {
            tour.categoryIds?.forEach(catId => {
                tourCounts[catId] = (tourCounts[catId] || 0) + 1;
            });
        });

        return subCategories
            .map(subCat => ({
                name: subCat.name?.['en'] || subCat.slug,
                value: tourCounts[subCat.id] || 0,
            }))
            .filter(item => item.value > 0)
            .sort((a,b) => b.value - a.value);
    }, [tours, categories]);
    
    if (data.length === 0) return null;

    return (
        <Card>
            <CardHeader>
                <CardTitle className="text-base md:text-lg">Tours by Sub-Category</CardTitle>
            </CardHeader>
            <CardContent>
                 <ResponsiveContainer width="100%" height={150}>
                    <RechartsBarChart data={data} layout="vertical" margin={{ top: 5, right: 10, left: 60, bottom: 5 }}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis type="number" allowDecimals={false} fontSize={12} />
                        <YAxis dataKey="name" type="category" fontSize={12} />
                        <Tooltip wrapperClassName="text-sm" />
                        <Bar dataKey="value" name="Tours" barSize={20}>
                            {data.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                            ))}
                        </Bar>
                    </RechartsBarChart>
                </ResponsiveContainer>
            </CardContent>
        </Card>
    )
}

function RecentVisitsChart({ visits }: { visits: Visit[] }) {
    const [timeframe, setTimeframe] = useState<string>('30');
    
    const data = useMemo(() => {
        const now = new Date();
        let startDate: Date;
        if (timeframe === 'all') {
             if (visits.length === 0) return [];
            startDate = new Date(visits[0].date); // Assumes visits are sorted
        } else {
            startDate = subDays(now, parseInt(timeframe));
        }

        const filteredVisits = visits.filter(v => new Date(v.date) >= startDate);

        const visitsByDate = new Map(filteredVisits.map(v => [format(new Date(v.date + 'T00:00:00Z'), 'MMM d'), v.count]));

        let dateArray = [];
        let d = new Date(startDate);
        while(d <= now) {
            dateArray.push(format(d, 'MMM d'));
            d.setDate(d.getDate() + 1);
        }
        
        return dateArray.map(dateStr => ({
            date: dateStr,
            count: visitsByDate.get(dateStr) || 0
        }));

    }, [visits, timeframe]);
    
    return (
        <Card>
            <CardHeader className="flex-col sm:flex-row justify-between items-start sm:items-center">
                <CardTitle className="text-base md:text-lg">Recent Visits</CardTitle>
                <Select value={timeframe} onValueChange={setTimeframe}>
                    <SelectTrigger className="w-full sm:w-[180px]">
                        <SelectValue placeholder="Select timeframe" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="7">Last 7 Days</SelectItem>
                        <SelectItem value="30">Last 30 Days</SelectItem>
                        <SelectItem value="90">Last 90 Days</SelectItem>
                        <SelectItem value="all">All Time</SelectItem>
                    </SelectContent>
                </Select>
            </CardHeader>
            <CardContent>
                 <ResponsiveContainer width="100%" height={150}>
                    <RechartsBarChart data={data}>
                        <XAxis dataKey="date" fontSize={12} tickLine={false} axisLine={false} />
                        <YAxis allowDecimals={false} fontSize={12} tickLine={false} axisLine={false} />
                        <Tooltip wrapperClassName="text-sm" />
                        <Bar dataKey="count" fill={COLORS[0]} name="Visits" radius={[4, 4, 0, 0]} />
                    </RechartsBarChart>
                </ResponsiveContainer>
            </CardContent>
        </Card>
    )
}

function TopToursChart({ orders }: { orders: Order[] }) {
    const data = useMemo(() => {
        const tourCounts: { [name: string]: number } = {};
        orders.forEach(order => {
            if (order.tourName !== 'General Inquiry' && order.tourName !== 'Custom AI Trip Plan') {
                tourCounts[order.tourName] = (tourCounts[order.tourName] || 0) + 1;
            }
        });

        return Object.entries(tourCounts)
            .map(([name, value]) => ({ name, value }))
            .sort((a, b) => b.value - a.value)
            .slice(0, 5);
    }, [orders]);

    if (data.length === 0) return null;
    
    const renderLegendText = (value: string) => {
        const maxLength = 20;
        if (value.length > maxLength) {
            return `${value.substring(0, maxLength)}...`;
        }
        return value;
    };

    return (
        <Card>
            <CardHeader>
                <CardTitle className="text-base md:text-lg">Top 5 Ordered Tours</CardTitle>
            </CardHeader>
            <CardContent>
                <ResponsiveContainer width="100%" height={150}>
                    <RechartsPieChart>
                        <Pie data={data} dataKey="value" nameKey="name" cx="30%" cy="50%" innerRadius={40} outerRadius={60} label>
                            {data.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                            ))}
                        </Pie>
                        <Tooltip wrapperClassName="text-sm" />
                        <Legend 
                            layout="vertical" 
                            verticalAlign="middle" 
                            align="right" 
                            wrapperStyle={{fontSize: '12px', lineHeight: '1.5'}}
                            formatter={renderLegendText}
                        />
                    </RechartsPieChart>
                </ResponsiveContainer>
            </CardContent>
        </Card>
    );
}


export default function AdminPage() {
  const { user, loading: userLoading } = useFirebase();
  const [isPending, startTransition] = useTransition();
  const [siteSettings, setSiteSettings] = useState<SiteSettings | null>(null);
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
          const [orders, tours, categories, subscribers, visits, settings] = await Promise.all([
              getOrdersClient(),
              getToursClient(true),
              getCategoriesClient(),
              getSubscribersClient(),
              getVisitsClient(365), // Fetch up to a year of data for filtering
              getSiteSettingsClient()
          ]);
          setStats({ orders, tours, categories, subscribers, visits });
          setSiteSettings(settings);
      });
  }, []);
  
  const orderStats = useMemo(() => {
      return stats.orders.reduce((acc, order) => {
          acc[order.status] = (acc[order.status] || 0) + 1;
          return acc;
      }, {} as Record<OrderStatus, number>);
  }, [stats.orders]);

  const totalVisits = useMemo(() => stats.visits.reduce((acc, v) => acc + v.count, 0), [stats.visits]);
  
  const isSuperAdmin = user?.email === 'thawas@gmail.com';

  if (dataLoading) {
      return (
          <div className="container mx-auto py-8 w-full">
              <Skeleton className="h-10 w-1/3 mb-2" />
              <Skeleton className="h-6 w-1/2 mb-8" />
               <div className="grid grid-cols-2 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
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

  
  const dashboardTitle = siteSettings?.siteName ? `${siteSettings.siteName} Admin Panel` : "Admin Dashboard";

  return (
    <div className="container mx-auto py-8 w-full">
      <h1 className="text-2xl md:text-3xl font-bold mb-2">{dashboardTitle}</h1>
      <p className="text-muted-foreground mb-8">Welcome! Here's a snapshot of your website's activity.</p>
      
       <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6 mb-8">
            <Card>
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                    <CardTitle className="text-sm font-medium">New Inquiries</CardTitle>
                    <AlertTriangle className="h-4 w-4 text-amber-500" />
                </CardHeader>
                <CardContent>
                    <div className="text-2xl font-bold">{orderStats.inquiry || 0}</div>
                     <p className="text-xs text-muted-foreground">Require immediate attention</p>
                </CardContent>
            </Card>
            <Card>
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                    <CardTitle className="text-sm font-medium">Pending Orders</CardTitle>
                    <Clock className="h-4 w-4 text-blue-500" />
                </CardHeader>
                <CardContent>
                    <div className="text-2xl font-bold">{orderStats.pending || 0}</div>
                    <p className="text-xs text-muted-foreground">Awaiting confirmation</p>
                </CardContent>
            </Card>
             <Card>
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                    <CardTitle className="text-sm font-medium">Confirmed Orders</CardTitle>
                    <CheckCircle className="h-4 w-4 text-green-500" />
                </CardHeader>
                <CardContent>
                    <div className="text-2xl font-bold">{orderStats.confirmed || 0}</div>
                     <p className="text-xs text-muted-foreground">Booked and confirmed</p>
                </CardContent>
            </Card>
            <Card>
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                    <CardTitle className="text-sm font-medium">Total Subscribers</CardTitle>
                    <Users className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                    <div className="text-2xl font-bold">{stats.subscribers.length}</div>
                    <p className="text-xs text-muted-foreground">Newsletter audience</p>
                </CardContent>
            </Card>
        </div>
        
        {isSuperAdmin && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                <RecentVisitsChart visits={stats.visits} />
                {stats.orders.length > 0 && <TopToursChart orders={stats.orders} />}
                <ToursByParentCategoryChart tours={stats.tours} categories={stats.categories} />
                {stats.tours.length > 0 && stats.categories.some(c => c.parentId) && (
                     <ToursBySubCategoryChart tours={stats.tours} categories={stats.categories} />
                )}
            </div>
        )}

      <h2 className="text-xl md:text-2xl font-bold mb-4 mt-12">Management Sections</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {allAdminSections.map(section => (
            <Link href={section.href} key={section.href}>
                <Card className="hover:shadow-lg transition-shadow duration-300 h-full">
                    <CardHeader className="flex flex-row items-center gap-4">
                        <section.icon className="h-6 w-6 md:h-8 md:w-8 text-primary" />
                        <div>
                            <CardTitle className="text-base md:text-lg">{section.name}</CardTitle>
                        </div>
                    </CardHeader>
                    <CardContent>
                        <CardDescription className="text-xs md:text-sm">{section.description}</CardDescription>
                    </CardContent>
                </Card>
            </Link>
        ))}
      </div>
    </div>
  );
}
