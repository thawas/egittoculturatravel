
'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Cog } from "lucide-react";

export default function AdminBackendThemePage() {

  return (
    <div className="container mx-auto py-8 w-full">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-2"><Cog /> Backend Theme Settings</h1>
          <p className="text-muted-foreground mt-2">Customize the look and feel of the admin panel itself.</p>
        </div>
      </div>
      
       <Card>
            <CardHeader>
                <CardTitle>Coming Soon</CardTitle>
                 <CardDescription>
                    This section will allow super admins to customize the colors, fonts, and layout of this admin dashboard.
                </CardDescription>
            </CardHeader>
            <CardContent>
                <p className="text-muted-foreground">Stay tuned for future updates!</p>
            </CardContent>
        </Card>
    </div>
  );
}
