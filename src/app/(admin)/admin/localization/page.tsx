
import { getLocalizationSettings } from "@/lib/data";
import LocalizationForm from "./LocalizationForm";

export default async function AdminLocalizationPage() {
    const settings = await getLocalizationSettings();

    return (
      <div>
        <h1 className="text-3xl font-bold">Localization Settings</h1>
        <p className="mt-2 text-muted-foreground mb-8">Manage your website's languages and currencies.</p>
        <LocalizationForm settings={settings} />
      </div>
    );
  }

    