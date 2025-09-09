// debounce.type.ts

export type DebounceFunction<T extends (...args: any[]) => void> = (
  ...args: Parameters<T>
) => void;

export interface SearchResult {
  id: number;
  name: string;
  brand?: string;
  price?: number;
}
