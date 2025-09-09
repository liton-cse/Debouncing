// components/AdvancedSearchBox.tsx
import { useState, useCallback } from "react";
import { SearchInput } from "./SearchInputBox";
import type { SearchResult } from "./debounce.type";
import ProductDetailsCard from "../products/ProductDetailsCard";

export default function AdvancedSearchBox() {
  const [selectedProductId, setSelectedProductId] = useState<number | null>(
    null
  );

  const fetchResults = useCallback(
    async (query: string): Promise<SearchResult[]> => {
      const res = await fetch(
        `https://dummyjson.com/products/search?q=${encodeURIComponent(query)}`
      );
      const data = await res.json();
      return data.products.map((p: any) => ({ id: p.id, name: p.title }));
    },
    []
  );

  const handleSelect = (item: SearchResult) => {
    setSelectedProductId(item.id);
  };

  return (
    <div className="flex flex-col items-center mt-10 w-full max-w-md mx-auto">
      <SearchInput
        placeholder="Search products..."
        fetchResults={fetchResults}
        onSelect={handleSelect}
      />
      {selectedProductId && (
        <ProductDetailsCard productId={selectedProductId} />
      )}
    </div>
  );
}
