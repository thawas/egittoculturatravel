
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import Link from "next/link";

export default function AdminPage() {
  return (
    <div className="container mx-auto py-8">
      <h1 className="text-3xl font-bold mb-8">Admin Dashboard</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        <Link href="/admin/tours">
            <Card className="hover:shadow-lg transition-shadow duration-300">
                <CardHeader>
                    <CardTitle>Manage Tours</CardTitle>
                </CardHeader>
                <CardContent>
                    <p>Create, edit, and delete tour packages.</p>
                </CardContent>
            </Card>
        </Link>
        {/* Add more admin sections here as needed */}
      </div>
    </div>
  );
}
