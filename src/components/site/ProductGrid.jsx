import ProductCard from "./ProductCard";

export default function ProductGrid({ products = [], emptyMessage = "No products match these filters yet." }) {
  if (!products.length) {
    return (
      <div className="rounded-lg border border-dashed border-border px-6 py-16 text-center">
        <p className="font-heading text-base font-semibold">{emptyMessage}</p>
        <p className="mt-2 text-sm text-muted-foreground">
          Try clearing a filter or picking a different category.
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3">
      {products.map((product) => (
        <ProductCard key={product.id || product.slug} product={product} />
      ))}
    </div>
  );
}