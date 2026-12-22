import { permanentRedirect } from "next/navigation";

/** Legacy address -> store-shell page (C-4). See /kvkk. */
export default function LegacyCookiePage() {
  permanentRedirect("/yasal/cerez-politikasi");
}
