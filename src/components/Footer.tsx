
import { SiteSettings } from "@/lib/definitions";

export const Footer = ({ dictionary, settings }: { dictionary: any, settings: SiteSettings | null }) => {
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
