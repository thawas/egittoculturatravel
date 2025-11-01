
"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/card";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Terminal, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useRouter } from "next/navigation";
import { seedDefaultContent } from "@/lib/data";
import { useFirestore } from "@/firebase";
import { FirebaseError } from "firebase/app";

export default function SeedDataPage() {
    const { toast } = useToast();
    const router = useRouter();
    const firestore = useFirestore();
    const [isSeeding, setIsSeeding] = useState(false);

    const handleSeed = async () => {
        setIsSeeding(true);
        try {
            await seedDefaultContent(firestore);
            toast({
                title: "Success!",
                description: "Database has been populated with default content.",
            });
            router.push('/admin/content');
        } catch (error: any) {
             let errorMessage = "An unknown error occurred during seeding.";
            if (error instanceof FirebaseError) {
                errorMessage = error.message;
            } else if (error instanceof Error) {
                errorMessage = error.message;
            }
            console.error("Seeding failed:", error);
            toast({
                variant: "destructive",
                title: "Seeding Failed",
                description: errorMessage,
            });
        } finally {
            setIsSeeding(false);
        }
    };

  return (
    <Card className="max-w-xl mx-auto">
      <CardHeader>
        <CardTitle>Seed Database</CardTitle>
        <CardDescription>
          Populate your Firestore database with the initial default content.
          This includes tours, testimonials, settings, and website text.
        </CardDescription>
      </CardHeader>
      <CardContent>
         <Alert variant="destructive">
            <Terminal className="h-4 w-4" />
            <AlertTitle>Warning</AlertTitle>
            <AlertDescription>
                This operation will create the default documents in your database.
                It will not overwrite existing documents with the same ID, so it is safe to run if you have already made changes.
            </AlertDescription>
        </Alert>
      </CardContent>
      <CardFooter>
        <Button onClick={handleSeed} disabled={isSeeding}>
            {isSeeding && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            {isSeeding ? "Seeding..." : "Seed Database Content"}
        </Button>
      </CardFooter>
    </Card>
  );
}
