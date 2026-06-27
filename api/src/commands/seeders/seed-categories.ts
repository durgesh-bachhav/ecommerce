import 'dotenv/config'
import { connectDB } from '@/configs/db'
import categoriesService from '@/modules/products/categories.service'
import slugify from '@/shared/utils/slug'
import Category from '@/modules/products/models/Category'
import * as readline from 'readline/promises'
import { stdin as input, stdout as output } from 'process'

const rl = readline.createInterface({ input, output })

async function ask(question: string, defaultValue = ''): Promise<string> {
  const prompt = defaultValue ? `${question} (${defaultValue}): ` : `${question}: `
  const answer = await rl.question(prompt)
  return answer.trim() || defaultValue
}

async function run() {
  await connectDB()
  console.log('\n🌱 Category Seeder\n')

  const existing = await Category.find({ status: 'active' }).lean()
  const existingMap = new Map(existing.map((c: any) => [c._id.toString(), c.name]))

  while (true) {
    console.log('\n--- New Category ---')
    const name = await ask('Category name')
    if (!name) {
      console.log('No name entered, finishing.')
      break
    }

    let slug = slugify(name)
    slug = await ask('Slug (leave empty to auto-generate)', slug)

    const description = await ask('Description')

    let parentId: string | undefined
    if (existingMap.size > 0) {
      console.log('\nAvailable parent categories:')
      const entries = Array.from(existingMap.entries())
      for (const [i, [id, n]] of entries.entries()) {
        console.log(`  ${i + 1}. ${n}`)
      }
      const parentChoice = await ask('Parent category number (or 0 for none)')
      const idx = parseInt(parentChoice, 10)
      if (idx > 0 && idx <= entries.length) {
        parentId = entries[idx - 1][0]
      }
    }

    const result = await categoriesService.create({
      name,
      slug,
      description: description || undefined,
      parentId,
    })

    if (result.status === 'success') {
      const created = result.data as any
      console.log(`  ✅ Created: ${created.name} (/${created.slug})`)
      existingMap.set(created._id.toString(), created.name)
    } else {
      console.log(`  ❌ Failed: ${result.message}`)
    }

    const again = await ask('\nAdd another category? (Y/n)', 'Y')
    if (again.toLowerCase() !== 'y') break
  }

  rl.close()
  console.log('\n✅ Seeding completed!')
  process.exit(0)
}

if (require.main === module) {
  run().catch((error) => {
    console.error('Seeder failed:', error)
    process.exit(1)
  })
}
