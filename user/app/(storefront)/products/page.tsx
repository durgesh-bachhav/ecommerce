'use client'

import { useEffect, useState, useCallback } from 'react'
import { useSearchParams } from 'next/navigation'
import ProductService from '@/services/product.service'
import ProductCard from '@/components/product/ProductCard'
import LoaderScreen from '@/components/shared/LoaderScreen'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Search, SlidersHorizontal, X } from 'lucide-react'
import type { Product, Category, Brand } from '@/types/product.types'

export default function ProductsPage() {
  const searchParams = useSearchParams()
  const [products, setProducts] = useState<Product[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [brands, setBrands] = useState<Brand[]>([])
  const [loading, setLoading] = useState(true)
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const perPage = 12

  const search = searchParams.get('search') || ''
  const categoryId = searchParams.get('categoryId') || ''
  const sortParam = searchParams.get('sort') || ''

  const [filterSearch, setFilterSearch] = useState(search)
  const [filterCategory, setFilterCategory] = useState(categoryId)
  const [filterBrand, setFilterBrand] = useState('')
  const [filterSort, setFilterSort] = useState(sortParam)
  const [minPrice, setMinPrice] = useState('')
  const [maxPrice, setMaxPrice] = useState('')
  const [showFilters, setShowFilters] = useState(false)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const result = await ProductService.list({
        page,
        perPage,
        search: filterSearch || undefined,
        categoryId: filterCategory || undefined,
        brandId: filterBrand || undefined,
        minPrice: minPrice ? Number(minPrice) : undefined,
        maxPrice: maxPrice ? Number(maxPrice) : undefined,
        sort: filterSort || undefined,
      })
      if (result.status === 'success' && result.data) {
        setProducts(result.data.records)
        setTotal(result.data.total)
      }
    } catch {
      // silent
    } finally {
      setLoading(false)
    }
  }, [page, filterSearch, filterCategory, filterBrand, filterSort, minPrice, maxPrice])

  useEffect(() => { load() }, [load])

  useEffect(() => {
    Promise.all([
      ProductService.getCategories(),
      ProductService.getBrands(),
    ]).then(([catResult, brandResult]) => {
      if (catResult.status === 'success' && catResult.data) setCategories(catResult.data)
      if (brandResult.status === 'success' && brandResult.data) setBrands(brandResult.data)
    })
  }, [])

  const totalPages = Math.ceil(total / perPage)

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Products</h1>
        <Button variant="outline" size="sm" className="md:hidden" onClick={() => setShowFilters(!showFilters)}>
          <SlidersHorizontal className="size-4 mr-2" /> Filters
        </Button>
      </div>

      <div className="flex gap-6">
        <aside className={`w-64 shrink-0 space-y-4 ${showFilters ? 'block' : 'hidden'} md:block`}>
          <div className="space-y-2">
            <label className="text-sm font-medium">Search</label>
            <div className="flex gap-2">
              <Input
                value={filterSearch}
                onChange={(e) => setFilterSearch(e.target.value)}
                placeholder="Search..."
              />
              <Button variant="outline" size="icon" onClick={() => { setPage(1); load() }}>
                <Search className="size-4" />
              </Button>
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium">Category</label>
            <div className="space-y-1">
              <button
                onClick={() => { setFilterCategory(''); setPage(1) }}
                className={`block text-sm w-full text-left px-2 py-1 rounded ${!filterCategory ? 'bg-primary/10 text-primary' : 'hover:bg-muted'}`}
              >
                All
              </button>
              {categories.map((cat) => (
                <button
                  key={cat._id}
                  onClick={() => { setFilterCategory(cat._id); setPage(1) }}
                  className={`block text-sm w-full text-left px-2 py-1 rounded ${filterCategory === cat._id ? 'bg-primary/10 text-primary' : 'hover:bg-muted'}`}
                >
                  {cat.name}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium">Brand</label>
            <div className="space-y-1">
              <button
                onClick={() => { setFilterBrand(''); setPage(1) }}
                className={`block text-sm w-full text-left px-2 py-1 rounded ${!filterBrand ? 'bg-primary/10 text-primary' : 'hover:bg-muted'}`}
              >
                All Brands
              </button>
              {brands.map((brand) => (
                <button
                  key={brand._id}
                  onClick={() => { setFilterBrand(brand._id); setPage(1) }}
                  className={`block text-sm w-full text-left px-2 py-1 rounded ${filterBrand === brand._id ? 'bg-primary/10 text-primary' : 'hover:bg-muted'}`}
                >
                  {brand.name}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium">Price Range</label>
            <div className="flex gap-2 items-center">
              <Input
                type="number"
                placeholder="Min"
                value={minPrice}
                onChange={(e) => setMinPrice(e.target.value)}
                className="w-full"
                min="0"
              />
              <span className="text-muted-foreground">-</span>
              <Input
                type="number"
                placeholder="Max"
                value={maxPrice}
                onChange={(e) => setMaxPrice(e.target.value)}
                className="w-full"
                min="0"
              />
            </div>
            <Button variant="outline" size="sm" className="w-full" onClick={() => { setPage(1); load() }}>
              Apply Price
            </Button>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium">Sort By</label>
            <select
              value={filterSort}
              onChange={(e) => { setFilterSort(e.target.value); setPage(1) }}
              className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
            >
              <option value="">Newest</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
              <option value="name_asc">Name: A-Z</option>
            </select>
          </div>

          {(filterSearch || filterCategory || filterBrand || minPrice || maxPrice) && (
            <Button variant="ghost" size="sm" onClick={() => { setFilterSearch(''); setFilterCategory(''); setFilterBrand(''); setMinPrice(''); setMaxPrice(''); setPage(1) }}>
              <X className="size-3 mr-1" /> Clear filters
            </Button>
          )}
        </aside>

        <div className="flex-1">
          {loading ? (
            <LoaderScreen />
          ) : products.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">No products found</div>
          ) : (
            <>
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {products.map((product) => (
                  <ProductCard key={product._id} product={product} />
                ))}
              </div>

              {totalPages > 1 && (
                <div className="flex items-center justify-between mt-8">
                  <p className="text-sm text-muted-foreground">Page {page} of {totalPages} ({total} products)</p>
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage(page - 1)}>Previous</Button>
                    <Button variant="outline" size="sm" disabled={page >= totalPages} onClick={() => setPage(page + 1)}>Next</Button>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  )
}
