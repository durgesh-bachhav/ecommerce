import 'dotenv/config'
import { connectDB } from '@/configs/db'
import slugify from '@/shared/utils/slug'
import mongoose, { Types } from 'mongoose'
import Brand from '@/modules/products/models/Brand'
import Category from '@/modules/products/models/Category'
import Product from '@/modules/products/models/Product'
import ProductCategory from '@/modules/products/models/ProductCategory'
import ProductOption from '@/modules/products/models/ProductOption'
import ProductOptionValue from '@/modules/products/models/ProductOptionValue'
import ProductVariant from '@/modules/products/models/ProductVariant'
import ProductMedia from '@/modules/products/models/ProductMedia'

// ---------------------------------------------------------------------------
// Data definitions
// ---------------------------------------------------------------------------

const brands = [
  { name: 'Nike', slug: 'nike', description: 'Athletic footwear, apparel, and equipment' },
  { name: 'Apple', slug: 'apple', description: 'Consumer electronics and software' },
  { name: 'Samsung', slug: 'samsung', description: 'Electronics, appliances, and mobile devices' },
  { name: 'Sony', slug: 'sony', description: 'Electronics, gaming, and entertainment' },
  { name: 'The North Face', slug: 'the-north-face', description: 'Outdoor apparel, equipment, and footwear' },
]

interface CategoryDef {
  name: string
  slug: string
  children?: CategoryDef[]
}

const categoryTree: CategoryDef[] = [
  {
    name: 'Electronics', slug: 'electronics', children: [
      { name: 'Smartphones', slug: 'smartphones' },
      { name: 'Laptops', slug: 'laptops' },
      { name: 'Audio', slug: 'audio' },
    ],
  },
  {
    name: 'Clothing', slug: 'clothing', children: [
      { name: 'Shoes', slug: 'shoes' },
      { name: 'T-Shirts', slug: 't-shirts' },
      { name: 'Jackets', slug: 'jackets' },
    ],
  },
]

interface OptionValueDef {
  label: string
  value: string
  colorCode?: string
}

interface OptionDef {
  name: string
  type: 'text' | 'color' | 'image'
  values: OptionValueDef[]
}

interface VariantDef {
  sku: string
  optionValueLabels: string[]
  price: number
  comparePrice?: number
  costPrice?: number
  isDefault?: boolean
}

interface MediaDef {
  url: string
  alt?: string
  isPrimary?: boolean
  type?: 'image' | 'video' | '360'
}

interface ProductDef {
  name: string
  brandSlug: string
  categorySlug: string
  shortDescription: string
  description: string
  status: 'draft' | 'published'
  options: OptionDef[]
  variants: VariantDef[]
  media: MediaDef[]
  tags?: string[]
}

const products: ProductDef[] = [
  {
    name: 'Nike Air Max 270',
    brandSlug: 'nike',
    categorySlug: 'shoes',
    shortDescription: 'Iconic Air Max comfort with a bold style',
    description: 'The Nike Air Max 270 delivers visible Air under the heel and a sleek, modern upper design. With a large Air unit providing all-day comfort and a mesh upper for breathability, these shoes are perfect for everyday wear.',
    status: 'published',
    tags: ['shoes', 'air-max', 'lifestyle'],
    options: [
      {
        name: 'Size', type: 'text', values: [
          { label: 'US 7', value: 'us-7' },
          { label: 'US 8', value: 'us-8' },
          { label: 'US 9', value: 'us-9' },
          { label: 'US 10', value: 'us-10' },
        ],
      },
      {
        name: 'Color', type: 'color', values: [
          { label: 'Black', value: 'black', colorCode: '#000000' },
          { label: 'White', value: 'white', colorCode: '#FFFFFF' },
        ],
      },
    ],
    variants: [
      { sku: 'NIKE-AIRMAX270-BLK-7', optionValueLabels: ['US 7', 'Black'], price: 150, comparePrice: 180, isDefault: true },
      { sku: 'NIKE-AIRMAX270-BLK-8', optionValueLabels: ['US 8', 'Black'], price: 150, comparePrice: 180 },
      { sku: 'NIKE-AIRMAX270-BLK-9', optionValueLabels: ['US 9', 'Black'], price: 150, comparePrice: 180 },
      { sku: 'NIKE-AIRMAX270-BLK-10', optionValueLabels: ['US 10', 'Black'], price: 150, comparePrice: 180 },
      { sku: 'NIKE-AIRMAX270-WHT-7', optionValueLabels: ['US 7', 'White'], price: 150, comparePrice: 180 },
      { sku: 'NIKE-AIRMAX270-WHT-8', optionValueLabels: ['US 8', 'White'], price: 150, comparePrice: 180 },
      { sku: 'NIKE-AIRMAX270-WHT-9', optionValueLabels: ['US 9', 'White'], price: 150, comparePrice: 180 },
      { sku: 'NIKE-AIRMAX270-WHT-10', optionValueLabels: ['US 10', 'White'], price: 150, comparePrice: 180 },
    ],
    media: [
      { url: 'https://picsum.photos/seed/nike-airmax-1/800/800', alt: 'Nike Air Max 270 side view', isPrimary: true },
      { url: 'https://picsum.photos/seed/nike-airmax-2/800/800', alt: 'Nike Air Max 270 top view' },
    ],
  },
  {
    name: 'Nike Dri-FIT T-Shirt',
    brandSlug: 'nike',
    categorySlug: 't-shirts',
    shortDescription: 'Breathable performance tee',
    description: 'Made with Nike Dri-FIT technology, this t-shirt wicks sweat away from your skin for rapid evaporation, helping you stay dry and comfortable during your workout.',
    status: 'published',
    tags: ['t-shirt', 'dri-fit', 'training'],
    options: [
      {
        name: 'Size', type: 'text', values: [
          { label: 'S', value: 's' },
          { label: 'M', value: 'm' },
          { label: 'L', value: 'l' },
          { label: 'XL', value: 'xl' },
        ],
      },
      {
        name: 'Color', type: 'color', values: [
          { label: 'Black', value: 'black', colorCode: '#000000' },
          { label: 'White', value: 'white', colorCode: '#FFFFFF' },
        ],
      },
    ],
    variants: [
      { sku: 'NIKE-DFT-BLK-S', optionValueLabels: ['S', 'Black'], price: 35, comparePrice: 45, isDefault: true },
      { sku: 'NIKE-DFT-BLK-M', optionValueLabels: ['M', 'Black'], price: 35, comparePrice: 45 },
      { sku: 'NIKE-DFT-BLK-L', optionValueLabels: ['L', 'Black'], price: 35, comparePrice: 45 },
      { sku: 'NIKE-DFT-BLK-XL', optionValueLabels: ['XL', 'Black'], price: 35, comparePrice: 45 },
      { sku: 'NIKE-DFT-WHT-S', optionValueLabels: ['S', 'White'], price: 35, comparePrice: 45 },
      { sku: 'NIKE-DFT-WHT-M', optionValueLabels: ['M', 'White'], price: 35, comparePrice: 45 },
      { sku: 'NIKE-DFT-WHT-L', optionValueLabels: ['L', 'White'], price: 35, comparePrice: 45 },
      { sku: 'NIKE-DFT-WHT-XL', optionValueLabels: ['XL', 'White'], price: 35, comparePrice: 45 },
    ],
    media: [
      { url: 'https://picsum.photos/seed/nike-drifit-1/800/800', alt: 'Nike Dri-FIT T-Shirt front', isPrimary: true },
    ],
  },
  {
    name: 'Nike Windrunner Jacket',
    brandSlug: 'nike',
    categorySlug: 'jackets',
    shortDescription: 'Lightweight windbreaker for all conditions',
    description: 'The iconic Nike Windrunner jacket features a lightweight, water-repellent design with the classic chevron styling. Perfect for layering in unpredictable weather.',
    status: 'published',
    tags: ['jacket', 'windrunner', 'outerwear'],
    options: [
      {
        name: 'Size', type: 'text', values: [
          { label: 'S', value: 's' },
          { label: 'M', value: 'm' },
          { label: 'L', value: 'l' },
          { label: 'XL', value: 'xl' },
        ],
      },
    ],
    variants: [
      { sku: 'NIKE-WINDRUNNER-S', optionValueLabels: ['S'], price: 110, comparePrice: 130, isDefault: true },
      { sku: 'NIKE-WINDRUNNER-M', optionValueLabels: ['M'], price: 110, comparePrice: 130 },
      { sku: 'NIKE-WINDRUNNER-L', optionValueLabels: ['L'], price: 110, comparePrice: 130 },
      { sku: 'NIKE-WINDRUNNER-XL', optionValueLabels: ['XL'], price: 110, comparePrice: 130 },
    ],
    media: [
      { url: 'https://picsum.photos/seed/nike-windrunner-1/800/800', alt: 'Nike Windrunner Jacket front', isPrimary: true },
      { url: 'https://picsum.photos/seed/nike-windrunner-2/800/800', alt: 'Nike Windrunner Jacket back' },
    ],
  },
  {
    name: 'Nike Revolution 7',
    brandSlug: 'nike',
    categorySlug: 'shoes',
    shortDescription: 'Everyday running shoe with plush cushioning',
    description: 'The Nike Revolution 7 offers a soft, smooth ride with its plush foam midsole and engineered mesh upper. Designed for everyday runs and casual wear.',
    status: 'published',
    tags: ['shoes', 'running', 'revolution'],
    options: [
      {
        name: 'Size', type: 'text', values: [
          { label: 'US 7', value: 'us-7' },
          { label: 'US 8', value: 'us-8' },
          { label: 'US 9', value: 'us-9' },
          { label: 'US 10', value: 'us-10' },
          { label: 'US 11', value: 'us-11' },
        ],
      },
      {
        name: 'Color', type: 'color', values: [
          { label: 'Black', value: 'black', colorCode: '#000000' },
          { label: 'Grey', value: 'grey', colorCode: '#808080' },
          { label: 'Blue', value: 'blue', colorCode: '#0000FF' },
        ],
      },
    ],
    variants: [
      { sku: 'NIKE-REV7-BLK-7', optionValueLabels: ['US 7', 'Black'], price: 70, comparePrice: 85, isDefault: true },
      { sku: 'NIKE-REV7-BLK-9', optionValueLabels: ['US 9', 'Black'], price: 70, comparePrice: 85 },
      { sku: 'NIKE-REV7-BLK-11', optionValueLabels: ['US 11', 'Black'], price: 70, comparePrice: 85 },
      { sku: 'NIKE-REV7-GRY-8', optionValueLabels: ['US 8', 'Grey'], price: 70, comparePrice: 85 },
      { sku: 'NIKE-REV7-GRY-10', optionValueLabels: ['US 10', 'Grey'], price: 70, comparePrice: 85 },
      { sku: 'NIKE-REV7-BLU-7', optionValueLabels: ['US 7', 'Blue'], price: 70, comparePrice: 85 },
      { sku: 'NIKE-REV7-BLU-9', optionValueLabels: ['US 9', 'Blue'], price: 70, comparePrice: 85 },
      { sku: 'NIKE-REV7-BLU-11', optionValueLabels: ['US 11', 'Blue'], price: 70, comparePrice: 85 },
    ],
    media: [
      { url: 'https://picsum.photos/seed/nike-rev7-1/800/800', alt: 'Nike Revolution 7 side view', isPrimary: true },
    ],
  },
  {
    name: 'Apple iPhone 15 Pro',
    brandSlug: 'apple',
    categorySlug: 'smartphones',
    shortDescription: 'Pro-grade performance with titanium design',
    description: 'The iPhone 15 Pro features a strong and lightweight titanium design, the A17 Pro chip for incredible performance, a Pro camera system with 48MP main camera, and USB-C with USB 3 speeds.',
    status: 'published',
    tags: ['iphone', 'smartphone', 'apple'],
    options: [
      {
        name: 'Color', type: 'color', values: [
          { label: 'Natural Titanium', value: 'natural-titanium', colorCode: '#D4C9B8' },
          { label: 'Black Titanium', value: 'black-titanium', colorCode: '#2C2C2E' },
          { label: 'White Titanium', value: 'white-titanium', colorCode: '#F5F5F0' },
        ],
      },
      {
        name: 'Storage', type: 'text', values: [
          { label: '256GB', value: '256gb' },
          { label: '512GB', value: '512gb' },
          { label: '1TB', value: '1tb' },
        ],
      },
    ],
    variants: [
      { sku: 'IP15P-NAT-256', optionValueLabels: ['Natural Titanium', '256GB'], price: 1199, comparePrice: 1299, isDefault: true },
      { sku: 'IP15P-NAT-512', optionValueLabels: ['Natural Titanium', '512GB'], price: 1399, comparePrice: 1499 },
      { sku: 'IP15P-NAT-1TB', optionValueLabels: ['Natural Titanium', '1TB'], price: 1599, comparePrice: 1699 },
      { sku: 'IP15P-BLK-256', optionValueLabels: ['Black Titanium', '256GB'], price: 1199, comparePrice: 1299 },
      { sku: 'IP15P-BLK-512', optionValueLabels: ['Black Titanium', '512GB'], price: 1399, comparePrice: 1499 },
      { sku: 'IP15P-WHT-256', optionValueLabels: ['White Titanium', '256GB'], price: 1199, comparePrice: 1299 },
    ],
    media: [
      { url: 'https://picsum.photos/seed/iphone15p-1/800/800', alt: 'iPhone 15 Pro front view', isPrimary: true },
      { url: 'https://picsum.photos/seed/iphone15p-2/800/800', alt: 'iPhone 15 Pro back view' },
      { url: 'https://picsum.photos/seed/iphone15p-3/800/800', alt: 'iPhone 15 Pro side view' },
    ],
  },
  {
    name: 'Apple MacBook Air M3',
    brandSlug: 'apple',
    categorySlug: 'laptops',
    shortDescription: 'Supercharged by M3 chip, stunningly thin',
    description: 'The MacBook Air with the M3 chip brings even more performance and capabilities to the worlds most popular laptop. With up to 18 hours of battery life, a stunning Liquid Retina display, and a fanless design, its the perfect laptop for work and play.',
    status: 'published',
    tags: ['macbook', 'laptop', 'apple', 'm3'],
    options: [
      {
        name: 'Color', type: 'color', values: [
          { label: 'Midnight', value: 'midnight', colorCode: '#2E3440' },
          { label: 'Starlight', value: 'starlight', colorCode: '#F5E6D3' },
          { label: 'Space Grey', value: 'space-grey', colorCode: '#5A5A5A' },
        ],
      },
      {
        name: 'Memory', type: 'text', values: [
          { label: '16GB', value: '16gb' },
          { label: '24GB', value: '24gb' },
        ],
      },
    ],
    variants: [
      { sku: 'MBA-M3-MID-16', optionValueLabels: ['Midnight', '16GB'], price: 1299, comparePrice: 1399, isDefault: true },
      { sku: 'MBA-M3-MID-24', optionValueLabels: ['Midnight', '24GB'], price: 1499, comparePrice: 1599 },
      { sku: 'MBA-M3-STAR-16', optionValueLabels: ['Starlight', '16GB'], price: 1299, comparePrice: 1399 },
      { sku: 'MBA-M3-SGR-16', optionValueLabels: ['Space Grey', '16GB'], price: 1299, comparePrice: 1399 },
      { sku: 'MBA-M3-SGR-24', optionValueLabels: ['Space Grey', '24GB'], price: 1499, comparePrice: 1599 },
    ],
    media: [
      { url: 'https://picsum.photos/seed/macbook-air-1/800/800', alt: 'MacBook Air M3 open view', isPrimary: true },
      { url: 'https://picsum.photos/seed/macbook-air-2/800/800', alt: 'MacBook Air M3 side view' },
    ],
  },
  {
    name: 'Apple AirPods Pro 2',
    brandSlug: 'apple',
    categorySlug: 'audio',
    shortDescription: 'Adaptive Audio with USB-C',
    description: 'AirPods Pro 2 feature Active Noise Cancellation with Adaptive Audio, Personalized Spatial Audio, and USB-C charging. With up to 2x more Active Noise Cancellation than the previous generation.',
    status: 'published',
    tags: ['airpods', 'audio', 'apple'],
    options: [],
    variants: [
      { sku: 'AIRPODS-PRO-2', optionValueLabels: [], price: 249, comparePrice: 279, isDefault: true },
    ],
    media: [
      { url: 'https://picsum.photos/seed/airpods-pro-1/800/800', alt: 'AirPods Pro 2 case', isPrimary: true },
    ],
  },
  {
    name: 'Samsung Galaxy S24 Ultra',
    brandSlug: 'samsung',
    categorySlug: 'smartphones',
    shortDescription: 'Galaxy AI is here',
    description: 'The Samsung Galaxy S24 Ultra brings Galaxy AI to your fingertips. With a built-in S Pen, the Snapdragon 8 Gen 3 processor, a 200MP camera, and a titanium frame, this is Samsungs most advanced smartphone yet.',
    status: 'published',
    tags: ['galaxy', 'samsung', 'smartphone'],
    options: [
      {
        name: 'Color', type: 'color', values: [
          { label: 'Titanium Gray', value: 'titanium-gray', colorCode: '#808080' },
          { label: 'Titanium Black', value: 'titanium-black', colorCode: '#1C1C1E' },
          { label: 'Titanium Violet', value: 'titanium-violet', colorCode: '#8B5CF6' },
          { label: 'Titanium Yellow', value: 'titanium-yellow', colorCode: '#FDE047' },
        ],
      },
      {
        name: 'Storage', type: 'text', values: [
          { label: '256GB', value: '256gb' },
          { label: '512GB', value: '512gb' },
          { label: '1TB', value: '1tb' },
        ],
      },
    ],
    variants: [
      { sku: 'SM-S24U-GRY-256', optionValueLabels: ['Titanium Gray', '256GB'], price: 1299, comparePrice: 1399, isDefault: true },
      { sku: 'SM-S24U-GRY-512', optionValueLabels: ['Titanium Gray', '512GB'], price: 1419, comparePrice: 1519 },
      { sku: 'SM-S24U-BLK-256', optionValueLabels: ['Titanium Black', '256GB'], price: 1299, comparePrice: 1399 },
      { sku: 'SM-S24U-BLK-1TB', optionValueLabels: ['Titanium Black', '1TB'], price: 1659, comparePrice: 1759 },
      { sku: 'SM-S24U-VLT-256', optionValueLabels: ['Titanium Violet', '256GB'], price: 1299, comparePrice: 1399 },
      { sku: 'SM-S24U-YLW-512', optionValueLabels: ['Titanium Yellow', '512GB'], price: 1419, comparePrice: 1519 },
    ],
    media: [
      { url: 'https://picsum.photos/seed/s24-ultra-1/800/800', alt: 'Galaxy S24 Ultra front', isPrimary: true },
      { url: 'https://picsum.photos/seed/s24-ultra-2/800/800', alt: 'Galaxy S24 Ultra with S Pen' },
    ],
  },
  {
    name: 'Samsung Galaxy Book4',
    brandSlug: 'samsung',
    categorySlug: 'laptops',
    shortDescription: 'Powerful laptop with AI features',
    description: 'The Samsung Galaxy Book4 combines powerful Intel Core Ultra processing with a stunning AMOLED display. With Galaxy AI integration and a sleek design, its perfect for productivity and creativity.',
    status: 'published',
    tags: ['galaxy-book', 'laptop', 'samsung'],
    options: [
      {
        name: 'Color', type: 'color', values: [
          { label: 'Moonstone Gray', value: 'moonstone-gray', colorCode: '#9CA3AF' },
          { label: 'Platinum Silver', value: 'platinum-silver', colorCode: '#E5E7EB' },
        ],
      },
      {
        name: 'Storage', type: 'text', values: [
          { label: '256GB', value: '256gb' },
          { label: '512GB', value: '512gb' },
          { label: '1TB', value: '1tb' },
        ],
      },
    ],
    variants: [
      { sku: 'GB4-MOON-256', optionValueLabels: ['Moonstone Gray', '256GB'], price: 1149, comparePrice: 1249, isDefault: true },
      { sku: 'GB4-MOON-512', optionValueLabels: ['Moonstone Gray', '512GB'], price: 1299, comparePrice: 1399 },
      { sku: 'GB4-PLAT-256', optionValueLabels: ['Platinum Silver', '256GB'], price: 1149, comparePrice: 1249 },
      { sku: 'GB4-PLAT-1TB', optionValueLabels: ['Platinum Silver', '1TB'], price: 1449, comparePrice: 1549 },
    ],
    media: [
      { url: 'https://picsum.photos/seed/galaxy-book4-1/800/800', alt: 'Galaxy Book4 open', isPrimary: true },
    ],
  },
  {
    name: 'Samsung Galaxy Watch 6',
    brandSlug: 'samsung',
    categorySlug: 'electronics',
    shortDescription: 'Your wellness and fitness companion',
    description: 'The Samsung Galaxy Watch 6 features a sapphire crystal display, advanced sleep tracking, body composition analysis, and up to 40 hours of battery life. Powered by Wear OS with Samsung One UI Watch.',
    status: 'published',
    tags: ['smartwatch', 'galaxy-watch', 'samsung', 'wearable'],
    options: [
      {
        name: 'Color', type: 'color', values: [
          { label: 'Graphite', value: 'graphite', colorCode: '#374151' },
          { label: 'Silver', value: 'silver', colorCode: '#D1D5DB' },
        ],
      },
      {
        name: 'Size', type: 'text', values: [
          { label: '40mm', value: '40mm' },
          { label: '44mm', value: '44mm' },
        ],
      },
    ],
    variants: [
      { sku: 'SM-R940-GPH-40', optionValueLabels: ['Graphite', '40mm'], price: 299, comparePrice: 349, isDefault: true },
      { sku: 'SM-R940-GPH-44', optionValueLabels: ['Graphite', '44mm'], price: 329, comparePrice: 379 },
      { sku: 'SM-R940-SLV-40', optionValueLabels: ['Silver', '40mm'], price: 299, comparePrice: 349 },
      { sku: 'SM-R940-SLV-44', optionValueLabels: ['Silver', '44mm'], price: 329, comparePrice: 379 },
    ],
    media: [
      { url: 'https://picsum.photos/seed/galaxy-watch6-1/800/800', alt: 'Galaxy Watch 6 front', isPrimary: true },
    ],
  },
  {
    name: 'Sony WH-1000XM5',
    brandSlug: 'sony',
    categorySlug: 'audio',
    shortDescription: 'Industry-leading noise cancellation',
    description: 'The Sony WH-1000XM5 headphones feature world-class noise cancellation with Sony\'s Integrated Processor V1. With 30-hour battery life, quick charging, and crystal-clear hands-free calling, these are the ultimate wireless headphones.',
    status: 'published',
    tags: ['headphones', 'sony', 'noise-cancelling', 'audio'],
    options: [
      {
        name: 'Color', type: 'color', values: [
          { label: 'Black', value: 'black', colorCode: '#1C1C1E' },
          { label: 'Silver', value: 'silver', colorCode: '#E5E7EB' },
        ],
      },
    ],
    variants: [
      { sku: 'WH-1000XM5-BLK', optionValueLabels: ['Black'], price: 349, comparePrice: 399, isDefault: true },
      { sku: 'WH-1000XM5-SLV', optionValueLabels: ['Silver'], price: 349, comparePrice: 399 },
    ],
    media: [
      { url: 'https://picsum.photos/seed/sony-xm5-1/800/800', alt: 'Sony WH-1000XM5 folded', isPrimary: true },
      { url: 'https://picsum.photos/seed/sony-xm5-2/800/800', alt: 'Sony WH-1000XM5 on stand' },
    ],
  },
  {
    name: 'Sony WF-1000XM5',
    brandSlug: 'sony',
    categorySlug: 'audio',
    shortDescription: 'Truly wireless earbuds, exceptional sound',
    description: 'The Sony WF-1000XM5 earbuds deliver exceptional sound quality with the new Dynamic Driver X. With industry-leading noise cancellation, IPX4 water resistance, and up to 8 hours of battery life, these earbuds set a new standard.',
    status: 'published',
    tags: ['earbuds', 'sony', 'noise-cancelling', 'audio'],
    options: [
      {
        name: 'Color', type: 'color', values: [
          { label: 'Black', value: 'black', colorCode: '#1C1C1E' },
          { label: 'Silver', value: 'silver', colorCode: '#E5E7EB' },
        ],
      },
    ],
    variants: [
      { sku: 'WF-1000XM5-BLK', optionValueLabels: ['Black'], price: 279, comparePrice: 319, isDefault: true },
      { sku: 'WF-1000XM5-SLV', optionValueLabels: ['Silver'], price: 279, comparePrice: 319 },
    ],
    media: [
      { url: 'https://picsum.photos/seed/sony-wf-xm5-1/800/800', alt: 'WF-1000XM5 case open', isPrimary: true },
    ],
  },
  {
    name: 'Sony PlayStation 5',
    brandSlug: 'sony',
    categorySlug: 'electronics',
    shortDescription: 'Experience lightning-fast gaming',
    description: 'The PlayStation 5 console delivers lightning-fast loading with an ultra-high-speed SSD, deeper immersion with haptic feedback, adaptive triggers, and 3D Audio, and a stunning collection of blockbuster games.',
    status: 'published',
    tags: ['playstation', 'gaming', 'sony', 'console'],
    options: [
      {
        name: 'Storage', type: 'text', values: [
          { label: '825GB', value: '825gb' },
          { label: '2TB', value: '2tb' },
        ],
      },
    ],
    variants: [
      { sku: 'PS5-DISC-825GB', optionValueLabels: ['825GB'], price: 499, comparePrice: 549, isDefault: true },
      { sku: 'PS5-DISC-2TB', optionValueLabels: ['2TB'], price: 599, comparePrice: 649 },
    ],
    media: [
      { url: 'https://picsum.photos/seed/ps5-1/800/800', alt: 'PlayStation 5 console', isPrimary: true },
      { url: 'https://picsum.photos/seed/ps5-2/800/800', alt: 'PlayStation 5 controller' },
    ],
  },
  {
    name: 'The North Face Nuptse Jacket',
    brandSlug: 'the-north-face',
    categorySlug: 'jackets',
    shortDescription: 'Iconic 1996 Retro Nuptse puffer jacket',
    description: 'The iconic 1996 Retro Nuptse jacket returns with its classic boxy silhouette and 700-fill goose down insulation. The durable nylon ripstop fabric and stitched-through baffles keep you warm in extreme cold.',
    status: 'published',
    tags: ['jacket', 'nuptse', 'puffer', 'the-north-face'],
    options: [
      {
        name: 'Size', type: 'text', values: [
          { label: 'S', value: 's' },
          { label: 'M', value: 'm' },
          { label: 'L', value: 'l' },
          { label: 'XL', value: 'xl' },
        ],
      },
      {
        name: 'Color', type: 'color', values: [
          { label: 'Black', value: 'black', colorCode: '#000000' },
          { label: 'White', value: 'white', colorCode: '#FFFFFF' },
          { label: 'Red', value: 'red', colorCode: '#DC2626' },
        ],
      },
    ],
    variants: [
      { sku: 'TNF-NUPTSE-BLK-S', optionValueLabels: ['S', 'Black'], price: 280, comparePrice: 330, isDefault: true },
      { sku: 'TNF-NUPTSE-BLK-M', optionValueLabels: ['M', 'Black'], price: 280, comparePrice: 330 },
      { sku: 'TNF-NUPTSE-BLK-L', optionValueLabels: ['L', 'Black'], price: 280, comparePrice: 330 },
      { sku: 'TNF-NUPTSE-BLK-XL', optionValueLabels: ['XL', 'Black'], price: 280, comparePrice: 330 },
      { sku: 'TNF-NUPTSE-WHT-M', optionValueLabels: ['M', 'White'], price: 280, comparePrice: 330 },
      { sku: 'TNF-NUPTSE-WHT-L', optionValueLabels: ['L', 'White'], price: 280, comparePrice: 330 },
      { sku: 'TNF-NUPTSE-RED-S', optionValueLabels: ['S', 'Red'], price: 280, comparePrice: 330 },
      { sku: 'TNF-NUPTSE-RED-M', optionValueLabels: ['M', 'Red'], price: 280, comparePrice: 330 },
      { sku: 'TNF-NUPTSE-RED-L', optionValueLabels: ['L', 'Red'], price: 280, comparePrice: 330 },
      { sku: 'TNF-NUPTSE-RED-XL', optionValueLabels: ['XL', 'Red'], price: 280, comparePrice: 330 },
    ],
    media: [
      { url: 'https://picsum.photos/seed/nuptse-1/800/800', alt: 'Nuptse Jacket front', isPrimary: true },
      { url: 'https://picsum.photos/seed/nuptse-2/800/800', alt: 'Nuptse Jacket back' },
    ],
  },
  {
    name: 'The North Face Parka',
    brandSlug: 'the-north-face',
    categorySlug: 'jackets',
    shortDescription: 'Extreme weather parka for winter',
    description: 'Built for extreme cold, this parka features a waterproof, breathable DryVent shell with 800-fill goose down insulation. The adjustable hood and multiple pockets make it perfect for the harshest winter conditions.',
    status: 'published',
    tags: ['jacket', 'parka', 'winter', 'the-north-face'],
    options: [
      {
        name: 'Size', type: 'text', values: [
          { label: 'S', value: 's' },
          { label: 'M', value: 'm' },
          { label: 'L', value: 'l' },
          { label: 'XL', value: 'xl' },
        ],
      },
      {
        name: 'Color', type: 'color', values: [
          { label: 'Black', value: 'black', colorCode: '#000000' },
          { label: 'Olive', value: 'olive', colorCode: '#6B7D3A' },
        ],
      },
    ],
    variants: [
      { sku: 'TNF-PARKA-BLK-S', optionValueLabels: ['S', 'Black'], price: 450, comparePrice: 520, isDefault: true },
      { sku: 'TNF-PARKA-BLK-M', optionValueLabels: ['M', 'Black'], price: 450, comparePrice: 520 },
      { sku: 'TNF-PARKA-BLK-L', optionValueLabels: ['L', 'Black'], price: 450, comparePrice: 520 },
      { sku: 'TNF-PARKA-BLK-XL', optionValueLabels: ['XL', 'Black'], price: 450, comparePrice: 520 },
      { sku: 'TNF-PARKA-OLV-S', optionValueLabels: ['S', 'Olive'], price: 450, comparePrice: 520 },
      { sku: 'TNF-PARKA-OLV-M', optionValueLabels: ['M', 'Olive'], price: 450, comparePrice: 520 },
      { sku: 'TNF-PARKA-OLV-L', optionValueLabels: ['L', 'Olive'], price: 450, comparePrice: 520 },
      { sku: 'TNF-PARKA-OLV-XL', optionValueLabels: ['XL', 'Olive'], price: 450, comparePrice: 520 },
    ],
    media: [
      { url: 'https://picsum.photos/seed/tnf-parka-1/800/800', alt: 'Parka front view', isPrimary: true },
      { url: 'https://picsum.photos/seed/tnf-parka-2/800/800', alt: 'Parka with hood up' },
    ],
  },
]

// ---------------------------------------------------------------------------
// Seeding logic
// ---------------------------------------------------------------------------

async function seed() {
  await connectDB()
  console.log('\n🌱 Product Seeder\n')

  // ---- Clean existing product data ----
  console.log('Cleaning existing product data...')
  await Promise.all([
    ProductMedia.deleteMany({}),
    ProductVariant.deleteMany({}),
    ProductOptionValue.deleteMany({}),
    ProductOption.deleteMany({}),
    ProductCategory.deleteMany({}),
    Product.deleteMany({}),
  ])
  console.log('  ✅ Existing product data cleared\n')

  // ---- Create brands ----
  console.log('Creating brands...')
  const brandMap = new Map<string, string>()
  for (const b of brands) {
    const brand = await Brand.findOneAndUpdate(
      { slug: b.slug },
      { $setOnInsert: { name: b.name, slug: b.slug, description: b.description } },
      { upsert: true, returnDocument: 'after', setDefaultsOnInsert: true },
    )
    brandMap.set(b.slug, brand._id.toString())
    console.log(`  ✅ ${b.name}`)
  }
  console.log()

  // ---- Create categories ----
  console.log('Creating categories...')

  async function createCategory(def: CategoryDef, parentId: string | null = null, path: string[] = [], level = 0): Promise<string> {
    const slug = def.slug || slugify(def.name)
    const catPath = parentId ? [...path, parentId] : []
    const category = await Category.findOneAndUpdate(
      { slug },
      {
        $setOnInsert: {
          name: def.name,
          slug,
          parentId: parentId ? new Types.ObjectId(parentId) : null,
          level,
          path: catPath.map((id) => new Types.ObjectId(id)),
          status: 'active',
        },
      },
      { upsert: true, returnDocument: 'after', setDefaultsOnInsert: true },
    )
    const id = category._id.toString()
    console.log(`  ✅ ${'  '.repeat(level)}${def.name}`)
    if (def.children) {
      for (const child of def.children) {
        await createCategory(child, id, catPath, level + 1)
      }
    }
    return id
  }

  const categoryMap = new Map<string, string>()
  for (const rootDef of categoryTree) {
    const rootId = await createCategory(rootDef)
    categoryMap.set(rootDef.slug, rootId)
    if (rootDef.children) {
      for (const child of rootDef.children) {
        categoryMap.set(child.slug, (await Category.findOne({ slug: child.slug }).lean())!._id.toString())
      }
    }
  }
  console.log()

  // ---- Create products ----
  console.log('Creating products...')

  for (const def of products) {
    const brandId = brandMap.get(def.brandSlug)
    const categoryId = categoryMap.get(def.categorySlug)
    if (!brandId || !categoryId) {
      console.log(`  ❌ Skipping "${def.name}" — missing brand or category`)
      continue
    }

    // Create product
    const productSlug = slugify(def.name)
    const product = await Product.create({
      name: def.name,
      slug: productSlug,
      brandId: new Types.ObjectId(brandId),
      shortDescription: def.shortDescription,
      description: def.description,
      tags: def.tags || [],
      status: def.status,
      publishedAt: def.status === 'published' ? new Date() : undefined,
    })
    const productId = product._id

    // Create product-category junction
    await ProductCategory.create({
      productId,
      categoryId: new Types.ObjectId(categoryId),
      isPrimary: true,
    })

    // Create options and values
    const optionValueMap = new Map<string, Types.ObjectId>() // label -> _id

    for (let oi = 0; oi < def.options.length; oi++) {
      const optDef = def.options[oi]
      const optionSlug = slugify(optDef.name)
      const option = await ProductOption.create({
        productId,
        name: optDef.name,
        slug: optionSlug,
        type: optDef.type,
        position: oi,
      })
      const optionId = option._id

      const valueDocs = optDef.values.map((v, vi) => ({
        optionId,
        label: v.label,
        value: v.value,
        colorCode: v.colorCode,
        position: vi,
      }))
      const createdValues = await ProductOptionValue.insertMany(valueDocs)
      createdValues.forEach((v) => optionValueMap.set(v.label, v._id))
    }

    // Create variants
    let defaultVariantId: Types.ObjectId | null = null

    for (const vDef of def.variants) {
      const optionValueIds = vDef.optionValueLabels
        .map((label) => optionValueMap.get(label))
        .filter(Boolean) as Types.ObjectId[]

      const variant = await ProductVariant.create({
        productId,
        sku: vDef.sku,
        optionValueIds,
        price: vDef.price,
        comparePrice: vDef.comparePrice,
        costPrice: vDef.costPrice,
        isDefault: vDef.isDefault || false,
        status: 'active',
      })

      if (vDef.isDefault) {
        defaultVariantId = variant._id
      }
    }

    // Update product with default variant
    if (defaultVariantId) {
      await Product.findByIdAndUpdate(productId, { defaultVariantId })
    }

    // Create media
    const mediaDocs = def.media.map((m, mi) => ({
      productId,
      url: m.url,
      alt: m.alt || def.name,
      sortOrder: mi,
      isPrimary: m.isPrimary || false,
      type: m.type || ('image' as const),
    }))
    await ProductMedia.insertMany(mediaDocs)

    console.log(`  ✅ ${def.name} — ${def.variants.length} variants, ${def.options.length} options`)
  }

  // ---- Summary ----
  const totalProducts = await Product.countDocuments()
  const totalVariants = await ProductVariant.countDocuments()
  const totalOptions = await ProductOption.countDocuments()
  const totalMedia = await ProductMedia.countDocuments()
  const totalBrands = await Brand.countDocuments()
  const totalCategories = await Category.countDocuments()

  console.log(`\n✅ Seeding completed successfully!
  ─────────────────────────────
  Brands:     ${totalBrands}
  Categories: ${totalCategories}
  Products:   ${totalProducts}
  Options:    ${totalOptions}
  Variants:   ${totalVariants}
  Media:      ${totalMedia}
  `)

  process.exit(0)
}

if (require.main === module) {
  seed().catch((error) => {
    console.error('Seeder failed:', error)
    process.exit(1)
  })
}
