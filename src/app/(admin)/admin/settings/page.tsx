
import { getSiteSettings } from "@/lib/data";
import SettingsForm from "./SettingsForm";

export default async function AdminSettingsPage() {
    const settings = await getSiteSettings();

    return (
      <div>
        <h1 className="text-3xl font-bold">General Settings</h1>
        <p className="mt-2 text-muted-foreground mb-8">Manage general website settings, contact information, and social media links.</p>
        <SettingsForm settings={settings} />
      </div>
    );
  }

    