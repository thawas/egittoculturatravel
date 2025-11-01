
import { getTours } from "@/lib/data";
import { columns } from "./_components/columns";
import { DataTable } from "@/components/ui/data-table";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { PlusCircle } from "lucide-react";

export default async function AdminToursPage() {
  const tours = await getTours();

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
      <DataTable 
        columns={columns} 
        data={tours}
        filterColumn="title"
        filterPlaceholder="Filter by title..."
      />
    </div>
  );
}
