import "./globals.css";
import { ReactNode } from "react";

export const metadata = {
  title: "EXPERT POS",
  description: "Role-based POS demo"
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <div className="container">
          <header className="appHeader">EXPERT POS</header>
          <main>{children}</main>
        </div>
      </body>
    </html>
  );
}
