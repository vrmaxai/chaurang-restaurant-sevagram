/* =====================================================================
   ROOT LAYOUT — Chaurang Restaurant (Pure Veg, Sevagram, Wardha)
   Wardha - Sevagram Rd, near Sewagram Police Station, MIDC, Wardha
   ===================================================================== */

export const metadata = {
  title: "Chaurang Restaurant | AI Review Generator",
  description:
    "Share your experience with Chaurang Restaurant on Wardha - Sevagram Rd, near Sewagram Police Station, MIDC, Sevagram, Wardha, Maharashtra — pure-vegetarian Paneer Waradi, Paneer Saoji, Paneer Angara, Veg Diwani Handi, Sev Bhaji, Kaju Masala, starters, Tawa Paratha and bamboo-crafted family dining.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body
        style={{
          margin: 0,
          padding: 0,
          backgroundColor: "#871019",
        }}
      >
        {children}
      </body>
    </html>
  );
}
