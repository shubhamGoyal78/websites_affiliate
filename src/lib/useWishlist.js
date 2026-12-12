import { useEffect, useState } from "react";
import { onWishlistChange, readWishlist, toggleWishlist } from "@/lib/wishlist";

export default function useWishlist() {
  const [slugs, setSlugs] = useState([]);

  useEffect(() => {
    setSlugs(readWishlist());
    return onWishlistChange(() => setSlugs(readWishlist()));
  }, []);

  return {
    slugs,
    isSaved: (slug) => slugs.includes(slug),
    toggle: (slug) => setSlugs(toggleWishlist(slug)),
  };
}