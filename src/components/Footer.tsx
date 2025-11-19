
import { getSiteSettings } from "@/lib/data";

export const Footer = async ({ dictionary }: { dictionary: any }) => {
  const settings = await getSiteSettings();
  const siteName = settings?.siteName || "Egitto Cultura Travel";
  
  const footerStyle = {
    backgroundColor: settings?.footerBackgroundColor || '#1A2B48',
    color: settings?.footerFontColor || '#FFFFFF'
  };

  return (
    <footer style={footerStyle} className="border-t">
      <div className="container mx-auto py-6 text-center text-sm">
        <p>&copy; {new Date().getFullYear()} {siteName}. {dictionary.footer.rights}.</p>
      </div>
    </footer>
  );
};
