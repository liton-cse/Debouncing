import { useEffect, useState } from "react";
import type { ProductDetails } from "./type";
export default function ProductDetailsCard({
  productId,
}: {
  productId: number;
}) {
  const [product, setProduct] = useState<ProductDetails | null>(null);
  const [loading, setLoading] = useState<boolean>(false);

  useEffect(() => {
    if (!productId) return;

    const fetchProduct = async () => {
      setLoading(true);
      try {
        const response = await fetch(
          `https://dummyjson.com/products/${productId}`
        );
        const data = await response.json();
        setProduct(data);
      } catch (error) {
        console.error("Error fetching product details:", error);
        setProduct(null);
      } finally {
        setLoading(false);
      }
    };

    fetchProduct();
  }, [productId]);

  if (!productId) return null;

  if (loading)
    return <p className="mt-4 text-gray-500">Loading product details...</p>;

  if (!product) return <p className="mt-4 text-red-500">Product not found</p>;

  return (
    <div className="mt-6 w-full max-w-md bg-white border border-gray-200 rounded-2xl shadow-lg p-4">
      <img
        src={product.thumbnail}
        alt={product.title}
        className="w-full h-48 object-cover rounded-lg"
      />
      <h2 className="mt-3 text-lg font-bold">{product.title}</h2>
      <p className="text-gray-600 text-sm">{product.description}</p>
      <div className="mt-2 text-sm text-gray-500">Brand: {product.brand}</div>
      <div className="text-sm text-gray-500">Category: {product.category}</div>
      <div className="mt-2 text-blue-600 font-semibold">${product.price}</div>
    </div>
  );
}
