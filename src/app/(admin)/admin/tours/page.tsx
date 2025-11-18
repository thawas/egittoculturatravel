
'use client';

import { useEffect, useState, useTransition } from 'react';
import { getTours } from '@/lib/data';
import { Tour } from '@/lib/definitions';
import { DataTable } from '@/components/ui/data-table';
import { columns } from './_components/columns';
import { Button } from '@/components/ui/button';
import { PlusCircle } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import TourForm from './_components/TourForm';

export default function AdminToursPage() {
  const [tours, setTours] = useState<Tour[]>([]);
  const [loading, setLoading] = useState(true);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [selectedTour, setSelectedTour] = useState<Tour | null>(null);

  const [isPending, startTransition] = useTransition();

  const fetchTours = () => {
    startTransition(async () => {
      setLoading(true);
      const allTours = await getTours();
      setTours(allTours);
      setLoading(false);
    });
  }

  useEffect(() => {
    fetchTours();
  }, []);

  const handleEdit = (tour: Tour) => {
    setSelectedTour(tour);
    setIsFormOpen(true);
  };
  
  const handleAddNew = () => {
    setSelectedTour(null);
    setIsFormOpen(true);
  }

  const handleFormClose = () => {
    setIsFormOpen(false);
    setSelectedTour(null);
    fetchTours(); // Refetch tours after form submission
  }

  return (
    <div className="container mx-auto py-8">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold">Manage Tours</h1>
        <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
          <DialogTrigger asChild>
            <Button onClick={handleAddNew}>
              <PlusCircle className="mr-2 h-4 w-4" /> Add New Tour
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[800px]">
            <DialogHeader>
              <DialogTitle>{selectedTour ? 'Edit Tour' : 'Add New Tour'}</DialogTitle>
              <DialogDescription>
                {selectedTour ? 'Update the details of this tour.' : 'Create a new tour to offer to your customers.'}
              </DialogDescription>
            </DialogHeader>
            <TourForm tour={selectedTour} onFormSubmit={handleFormClose} />
          </DialogContent>
        </Dialog>
      </div>
      <DataTable
        columns={columns({ onEdit: handleEdit })}
        data={tours}
        filterColumn="title.en"
        filterPlaceholder="Filter by English title..."
        isLoading={loading || isPending}
      />
    </div>
  );
}
