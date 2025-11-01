
import { getContent } from "@/lib/data";
import { columns } from "./_components/columns";
import { DataTable } from "@/components/ui/data-table";

export default async function AdminContentPage() {
    const content = await getContent();

    return (
      <div>
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-3xl font-bold">Manage Content</h1>
            <p className="mt-2 text-muted-foreground">Edit website content like logos and sliders.</p>
          </div>
        </div>
        <DataTable 
            columns={columns} 
            data={content}
            filterColumn="type"
            filterPlaceholder="Filter by content type..."
        />
      </div>
    );
  }
