
import { getOrders } from "@/lib/data";
import { columns } from "./_components/columns";
import { DataTable } from "@/components/ui/data-table"; 

// HMR Refresh
export default async function AdminOrdersPage() {
    const orders = await getOrders();

    return (
      <div>
        <div className="flex items-center justify-between mb-6">
            <div>
                <h1 className="text-3xl font-bold">Manage Orders</h1>
                <p className="mt-2 text-muted-foreground">View and manage customer orders.</p>
            </div>
        </div>
        <DataTable 
            columns={columns} 
            data={orders}
            filterColumn="userId"
            filterPlaceholder="Filter by customer ID..."
        />
      </div>
    );
  }
