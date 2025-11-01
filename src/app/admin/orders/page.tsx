
import { getOrders } from "@/lib/data";
import { columns } from "./_components/columns";
import { DataTable } from "@/app/admin/tours/_components/data-table"; // Reusing the tours data-table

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
        <DataTable columns={columns} data={orders} />
      </div>
    );
  }
