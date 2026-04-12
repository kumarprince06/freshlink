/**
 * Large visual tile for “Shop by Category” on the home page.
 *
 * `category.icon` is a string key into `icons` (leaf, apple, fish, beef). Extend `icons`
 * when catalog JSON introduces new icon keys, or replace with CMS-driven SVGs later.
 */
import type { ComponentType } from 'react'
import { Apple, Drumstick, Fish, Leaf } from 'lucide-react'
import type { CatalogPayload } from '@/types/api'

type Cat = CatalogPayload['categories'][number]

const icons: Record<string, ComponentType<{ className?: string }>> = {
  leaf: Leaf,
  apple: Apple,
  fish: Fish,
  beef: Drumstick,
}

export function CategoryCard({ category }: { category: Cat }) {
  const Icon = icons[category.icon] ?? Leaf
  return (
    <div className="group relative aspect-[4/3] overflow-hidden rounded-2xl shadow-sm">
      <img
        src={category.image}
        alt=""
        className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.03]"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
      <div className="absolute bottom-4 left-4 flex items-center gap-2 text-white">
        <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white/20 backdrop-blur">
          <Icon className="h-5 w-5" />
        </span>
        <span className="text-lg font-semibold">{category.name}</span>
      </div>
    </div>
  )
}
