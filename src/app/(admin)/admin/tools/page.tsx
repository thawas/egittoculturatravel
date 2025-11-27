
'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import Link from "next/link";
import { Image, BookType, CaseSensitive } from "lucide-react";

const tools = [
    {
        name: "Image Migration",
        href: "/admin/tools/image-migration",
        icon: Image,
        description: "Migrate existing image URLs from external sources to Firebase Storage.",
    },
    {
        name: "Dictionary Migration",
        href: "/admin/tools/dictionary-migration",
        icon: BookType,
        description: "One-time migration of JSON dictionary files into the Firestore 'content' collection.",
    },
    {
        name: "Slug Generator",
        href: "/admin/tools/slug-generator",
        icon: CaseSensitive,
        description: "Auto-generate unique slugs for tours, posts, and categories that are missing them.",
    }
]

export default function AdminToolsPage() {
  return (
    <div className="container mx-auto py-8 w-full">
        <div className="flex justify-between items-center mb-8">
            <div>
                <h1 className="text-3xl font-bold">Tools</h1>
                <p className="text-muted-foreground mt-2">One-off tools for site maintenance and data migration.</p>
            </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {tools.map(tool => (
                <Link href={tool.href} key={tool.href}>
                    <Card className="hover:shadow-lg transition-shadow duration-300 h-full">
                        <CardHeader className="flex flex-row items-center gap-4">
                            <tool.icon className="h-8 w-8 text-primary" />
                            <div>
                                <CardTitle>{tool.name}</CardTitle>
                            </div>
                        </CardHeader>
                        <CardContent>
                            <CardDescription>{tool.description}</CardDescription>
                        </CardContent>
                    </Card>
                </Link>
            ))}
        </div>
    </div>
  );
}
