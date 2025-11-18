'use client';

import { useEffect, useState } from 'react';
import { getTours } from '@/lib/data';
import { Tour } from '@/lib/definitions';
import { DataTable } from '@/components/ui/data-table';
import { columns } from './_components/columns';
import { Button } from '@/components/ui/button';
import { PlusCircle } from 'lucide-react';
import {
  Dialog,
  DialogContent,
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

  useEffect(() => {
    async function fetchTours() {
      const allTours = await getTours();
      setTours(allTours);
      setLoading(false);
    }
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
  }

  if (loading) {
    return <div>Loading...</div>;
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
            </DialogHeader>
            <TourForm tour={selectedTour} onFormSubmit={handleFormClose} />
          </DialogContent>
        </Dialog>
      </div>
      <DataTable
        columns={columns({ onEdit: handleEdit, onDelete: () => {} })}
        data={tours}
        filterColumn="title.en"
        filterPlaceholder="Filter by English title..."
      />
    </div>
  );
}
