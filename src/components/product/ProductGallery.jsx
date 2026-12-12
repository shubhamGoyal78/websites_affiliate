import { useState } from "react";
import { Image } from "@/components/ui/image";

export default function ProductGallery({ product }) {
  const images = [product.main_image, ...(product.gallery_images || [])].filter(Boolean);
  const [active, setActive] = useState(images[0]);

  return (
    <div>
      <div className="overflow-hidden rounded-lg bg-secondary ring-1 ring-border">
        <Image
          src={active}
          alt={product.title}
          className="aspect-square w-full object-cover"
          fittingType="fit"
        />
      </div>
      {images.length > 1 && (
        <div className="mt-2 grid grid-cols-4 gap-2">
          {images.map((image) => (
            <button
              key={image}
              type="button"
              onClick={() => setActive(image)}
              className={`overflow-hidden rounded-md ring-1 transition ${
                active === image ? "ring-2 ring-primary" : "ring-border hover:ring-primary/40"
              }`}
            >
              <Image src={image} alt="" className="aspect-square w-full object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}