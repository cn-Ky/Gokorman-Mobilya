import "@fortawesome/fontawesome-svg-core/styles.css";
import "./globals.css";
import { config } from "@fortawesome/fontawesome-svg-core";
config.autoAddCss = false;
export const metadata = { title: "Gökorman: mobilya tasarla", description: "3D parametrik mobilya tasarımı ve kesim listesi" };
export default function Layout({ children }: { children: React.ReactNode }) {
  return <html lang="tr"><body>{children}</body></html>;
}
