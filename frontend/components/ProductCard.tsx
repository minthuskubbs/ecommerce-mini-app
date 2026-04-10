import Image from 'next/image';

export type Product = {
  id: string;
  name: string;
  description: string;
  price: number;
  imageUrl: string;
  category: string;
  stock: number;
};

export default function ProductCard({ product }: { product: Product }) {
  return (
    <article className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden hover:shadow-md transition-shadow duration-200">
      <div className="relative aspect-[4/3] bg-gray-100">
        <Image
          src={product.imageUrl}
          alt={product.name}
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
          className="object-cover"
        />
      </div>

      <div className="p-4">
        <span className="inline-block text-xs font-semibold text-blue-600 uppercase tracking-wide">
          {product.category}
        </span>
        <h2 className="mt-1 text-sm font-semibold text-gray-900 truncate" title={product.name}>
          {product.name}
        </h2>
        <p className="mt-1 text-xs text-gray-500 line-clamp-2">{product.description}</p>

        <div className="mt-3 flex items-center justify-between">
          <span className="text-base font-bold text-gray-900">
            ${Number(product.price).toFixed(2)}
          </span>
          <span
            className={`text-xs px-2 py-0.5 rounded-full font-medium ${
              product.stock > 0
                ? 'bg-green-100 text-green-700'
                : 'bg-red-100 text-red-600'
            }`}
          >
            {product.stock > 0 ? `${product.stock} in stock` : 'Out of stock'}
          </span>
        </div>
      </div>
    </article>
  );
}
