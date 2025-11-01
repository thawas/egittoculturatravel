
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/card";
import { seedDatabaseAction } from "./actions";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Terminal } from "lucide-react";

export default function SeedDataPage() {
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
        <form action={seedDatabaseAction}>
            <Button type="submit">
                Seed Database Content
            </Button>
        </form>
      </CardFooter>
    </Card>
  );
}
