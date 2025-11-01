
"use client";

import { useEffect } from "react";
import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/card";
import { seedDatabaseAction, type FormState } from "./actions";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Terminal, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useRouter } from "next/navigation";


function SubmitButton() {
  const { pending } = useFormStatus();

  return (
    <Button type="submit" disabled={pending}>
      {pending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
      {pending ? "Seeding..." : "Seed Database Content"}
    </Button>
  );
}

export default function SeedDataPage() {
    const { toast } = useToast();
    const router = useRouter();
    const initialState: FormState = { message: "", status: 'idle' };
    const [state, formAction] = useActionState(seedDatabaseAction, initialState);

    useEffect(() => {
        if (state.status === 'success') {
            toast({
                title: "Success!",
                description: state.message,
            });
            router.push('/admin/content');
        } else if (state.status === 'error') {
            toast({
                variant: "destructive",
                title: "Seeding Failed",
                description: state.message,
            });
        }
    }, [state, toast, router]);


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
                This is a one-time operation. Running it will create the default documents in your database.
                It will not overwrite existing documents with the same ID, so it is safe to run multiple times, but it is not necessary.
            </AlertDescription>
        </Alert>
      </CardContent>
      <CardFooter>
        <form action={formAction}>
            <SubmitButton />
        </form>
      </CardFooter>
    </Card>
  );
}
