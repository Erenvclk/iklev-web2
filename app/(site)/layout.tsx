import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

// Site sayfalarının ortak çerçevesi. /studio bu grubun dışında kaldığı için
// Sanity Studio tam ekran açılır, menü ve alt bilgi onu aşağı itmez.
export default function SiteLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-100 focus:rounded-md focus:bg-accent focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-white"
      >
        İçeriğe geç
      </a>
      <Navbar />
      <main id="main-content" className="flex-1">{children}</main>
      <Footer />
    </>
  );
}
