import "./globals.css";

export const metadata = {
  title: "PulseBook — Social Media Platform",
  description:
    "A modern social media platform for content uploading, sharing, management, and delivery.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-[#f0f2f5] text-[#1c1e21] antialiased">
        {children}
      </body>
    </html>
  );
}
