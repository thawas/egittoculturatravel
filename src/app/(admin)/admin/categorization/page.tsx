
import { getSettings } from "@/lib/data";
import CategorizationForm from "./CategorizationForm";

export default async function AdminCategorizationPage() {
    const settings = await getSettings();

    return (
      <div>
        <h1 className="text-3xl font-bold">Categorization Settings</h1>
        <p className="mt-2 text-muted-foreground mb-8">Manage lookup values for tour categorization, like destinations, activities, and trip types.</p>
        <CategorizationForm settings={settings} />
      </div>
    );
  }
