import { fullName, site } from "@/content/portfolio";
import { shareImage, shareSize } from "@/lib/share-image";

export const size = shareSize;
export const contentType = "image/png";
export const alt = `${fullName}, ${site.role}`;

export default function Image() {
  return shareImage(fullName, site.role);
}
