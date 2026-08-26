import Link from 'next/link'
import { Button } from '@/components/ui/button'

export default function HomePage() {
  return (
    <div>
      <section className="bg-gradient-to-b from-primary/5 to-background py-20">
        <div className="container mx-auto px-4 text-center">
          <h1 className="text-4xl md:text-6xl font-bold mb-4">Welcome to Store</h1>
          <p className="text-lg text-muted-foreground mb-8 max-w-lg mx-auto">
            Discover amazing products at great prices. Fast shipping and easy returns.
          </p>
          <div className="flex gap-4 justify-center">
            <Link href="/products">
              <Button size="lg">Shop Now</Button>
            </Link>
            <Link href="/products?sort=newest">
              <Button variant="outline" size="lg">New Arrivals</Button>
            </Link>
          </div>
        </div>
      </section>

      <section className="py-16">
        <div className="container mx-auto px-4">
          <h2 className="text-2xl font-bold mb-8 text-center">Shop by Category</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {['Electronics', 'Fashion', 'Home & Living', 'Sports'].map((cat) => (
              <Link
                key={cat}
                href={`/products?category=${cat.toLowerCase()}`}
                className="aspect-video rounded-lg bg-muted flex items-center justify-center text-lg font-medium hover:bg-primary/10 transition-colors"
              >
                {cat}
              </Link>
            ))}
          </div>
        </div>
      </section>
    </div>
  )
}
