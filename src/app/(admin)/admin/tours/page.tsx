
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { PlusCircle } from "lucide-react";
import { getSiteSettings } from "@/lib/data";
import { columns } from "./_components/columns";
import ToursClientComponent from "./ToursClientComponent";

export const dynamic = 'force-dynamic';

export default async function AdminToursPage() {
    const settings = await getSiteSettings();
    const tableColumns = columns(settings);

    return (
        <div>
            <div className="flex items-center justify-between mb-6">
                <div>
                <h1 className="text-3xl font-bold">Manage Tours</h1>
                <p className="mt-2 text-muted-foreground">Add, edit, and delete tours.</p>
                </div>
                <Button asChild>
                <Link href="/admin/tours/new">
                    <PlusCircle className="mr-2 h-5 w-5" />
                    Add New Tour
                </Link>
                </Button>
            </div>
            <ToursClientComponent columns={tableColumns} />
        </div>
    );
}
