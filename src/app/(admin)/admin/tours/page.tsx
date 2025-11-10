
import { getSiteSettings } from "@/lib/data";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { PlusCircle } from "lucide-react";
import ToursClientComponent from "./_components/ToursClientComponent";
import { Tour, TranslatableString, SiteSettings } from "@/lib/types";
import { ColumnDef } from "@tanstack/react-table";
import { ArrowUpDown } from "lucide-react";
import ToursActions from "./_components/ToursActions";


function getDisplayValue(value: string | TranslatableString | undefined, defaultLang: string = 'en'): string {
    if (typeof value === 'object' && value !== null) {
        return (value as any)[defaultLang] || Object.values(value)[0] || '';
    }
    return value || '';
}

const columns = (settings: SiteSettings): ColumnDef<Tour>[] => [
  {
    accessorKey: "title",
    header: ({ column }) => {
      return (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
          Title
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      )
    },
    cell: ({ row }) => <div className="font-medium">{getDisplayValue(row.getValue("title"), settings.defaultLanguage)}</div>,
  },
  {
    accessorKey: "price",
    header: ({ column }) => {
      return (
        <div className="text-right">
             <Button
                variant="ghost"
                onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
                className="text-right w-full justify-end"
                >
                Price
                <ArrowUpDown className="ml-2 h-4 w-4" />
            </Button>
        </div>
      )
    },
    cell: ({ row }) => {
      const amount = parseFloat(row.getValue("price"))
      const formatted = new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: settings.defaultCurrency || 'USD',
      }).format(amount)

      return <div className="text-right font-medium">{formatted}</div>
    },
  },
  {
    accessorKey: "duration",
    header: "Duration",
  },
  {
    id: "actions",
    cell: ({ row }) => {
      const tour = row.original
      return <ToursActions tour={tour} />
    },
  },
]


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
