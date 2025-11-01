
"use client"

import { Slider, TranslatableString } from "@/lib/types"
import { ColumnDef } from "@tanstack/react-table"
import { MoreHorizontal, ArrowUpDown, ArrowUp, ArrowDown } from "lucide-react"
import { useFormStatus } from "react-dom";

import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import Link from "next/link"
import Image from "next/image"
import { updateSliderOrder } from "../actions";
import DeleteContentButton from "../../../_components/DeleteContentButton";

const ReorderButton = ({ slideId, direction, allSlides }: { slideId: string; direction: 'up' | 'down', allSlides: Slider[] }) => {
    const { pending } = useFormStatus();

    const currentSlide = allSlides.find(s => s.id === slideId);
    if (!currentSlide) return null;

    const currentIndex = allSlides.indexOf(currentSlide);
    const targetIndex = direction === 'up' ? currentIndex - 1 : currentIndex + 1;

    const isDisabled = pending || targetIndex < 0 || targetIndex >= allSlides.length;

    const action = updateSliderOrder.bind(null, slideId, allSlides[targetIndex]?.id);

    return (
        <form action={action}>
            <button
                type="submit"
                disabled={isDisabled}
                className="relative flex cursor-default select-none items-center rounded-sm px-2 py-1.5 text-sm outline-none transition-colors focus:bg-accent focus:text-accent-foreground data-[disabled]:pointer-events-none data-[disabled]:opacity-50 w-full disabled:cursor-not-allowed"
            >
                {direction === 'up' ? (
                    <ArrowUp className="mr-2 h-4 w-4" />
                ) : (
                    <ArrowDown className="mr-2 h-4 w-4" />
                )}
                <span>Move {direction}</span>
            </button>
        </form>
    )
}

function getDisplayValue(value: string | TranslatableString): string {
    if (typeof value === 'object' && value !== null) {
        return (value as any).en || Object.values(value)[0] || '';
    }
    return value || '';
}

export const columns = (allSlides: Slider[]): ColumnDef<Slider>[] => [
    {
        accessorKey: "imageUrl",
        header: "Image",
        cell: ({ row }) => (
            <Image
                src={row.getValue("imageUrl")}
                alt={getDisplayValue(row.getValue("title"))}
                width={80}
                height={50}
                className="rounded-md object-cover"
            />
        )
    },
    {
        accessorKey: "title",
        header: "Title",
        cell: ({ row }) => getDisplayValue(row.getValue("title")),
    },
    {
        accessorKey: "order",
        header: ({ column }) => {
            return (
              <Button
                variant="ghost"
                onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
              >
                Order
                <ArrowUpDown className="ml-2 h-4 w-4" />
              </Button>
            )
          },
    },
    {
        id: "actions",
        cell: ({ row }) => {
            const slider = row.original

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
                        <DropdownMenuItem asChild>
                            <Link href={`/admin/sliders/${slider.id}/edit`}>Edit</Link>
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem onSelect={(e) => e.preventDefault()}>
                           <ReorderButton slideId={slider.id} direction="up" allSlides={allSlides} />
                        </DropdownMenuItem>
                         <DropdownMenuItem onSelect={(e) => e.preventDefault()}>
                           <ReorderButton slideId={slider.id} direction="down" allSlides={allSlides} />
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DeleteContentButton contentId={slider.id} collectionName="sliders" />
                    </DropdownMenuContent>
                    </DropdownMenu>
                </div>
            )
        },
    },
]
