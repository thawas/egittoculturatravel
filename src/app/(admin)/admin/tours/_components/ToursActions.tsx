
"use client"

import { Tour } from "@/lib/types"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { MoreHorizontal } from "lucide-react"
import Link from "next/link"
import DeleteContentButton from "../../../_components/DeleteContentButton"
import { usePathname } from "next/navigation"
import { i18n } from "@/i18n-config"

export default function ToursActions({ tour }: { tour: Tour }) {
  const pathname = usePathname();
  // This component lives in /admin, so we'll use the default locale for "View" links
  const lang = i18n.defaultLocale;

  return (
    <div className="text-right">
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" className="h-8 w-8 p-0">
            <span className="sr-only">Open menu</span>
            <MoreHorizontal className="h-4 w-4" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuLabel>Actions</DropdownMenuLabel>
          <DropdownMenuItem
            onClick={() => navigator.clipboard.writeText(tour.id.toString())}
          >
            Copy tour ID
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem asChild>
            <Link href={`/admin/tours/${tour.id}/edit`}>Edit</Link>
          </DropdownMenuItem>
          <DropdownMenuItem asChild>
            <Link href={`/${lang}/tours/${tour.slug}`} target="_blank">View</Link>
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DeleteContentButton contentId={tour.id} collectionName="tours" />
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  )
}
