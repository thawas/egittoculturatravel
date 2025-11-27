
'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Construction } from "lucide-react";

export default function AdminGalleryImagesPage() {
    return (
        <div className="container mx-auto py-8 w-full">
            <div className="flex justify-between items-center mb-8">
                <div>
                <h1 className="text-3xl font-bold">Manage Images</h1>
                <p className="text-muted-foreground mt-2">Upload, edit, and organize your site's images.</p>
                </div>
            </div>
            <Card className="mt-8">
                <CardHeader>
                    <CardTitle>Under Construction</CardTitle>
                    <CardDescription>This feature is currently being built.</CardDescription>
                </CardHeader>
                <CardContent className="flex flex-col items-center justify-center text-center text-muted-foreground py-16">
                    <Construction className="h-16 w-16 mb-4" />
                    <p>Image management, including the uploader test, is coming in Phase 2.</p>
                </CardContent>
            </Card>
        </div>
    );
}
