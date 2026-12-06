import Image from "next/image";
import { GarmentArt } from "@/components/ui/GarmentArt";
import type { Product } from "@/lib/catalog";

interface ProductImageProps {
  product: Product;
  colorName?: string;
  sizes: string;
  priority?: boolean;
  className?: string;
}

// Fotografie zachycuje první barvu produktu. Pro ostatní barvy se kreslí ilustrace v dané barvě.
export function ProductImage({ product, colorName, sizes, priority, className = "" }: ProductImageProps) {
  const isDefaultColor = !colorName || colorName === product.colors[0].name;

  if (isDefaultColor) {
    return (
      <Image
        src={product.image}
        alt={product.name}
        fill
        sizes={sizes}
        priority={priority}
        className={`object-cover ${className}`}
      />
    );
  }

  const color = product.colors.find((c) => c.name === colorName) ?? product.colors[0];
  return <GarmentArt type={product.garment} color={color.hex} className={`absolute inset-0 h-full w-full p-3 ${className}`} />;
}
