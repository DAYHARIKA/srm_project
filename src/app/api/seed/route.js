import { NextResponse } from 'next/server';
import dbConnect from '@/lib/dbConnect';
import Product from '@/models/Product';

const MOCK_PRODUCTS = [
  {
    title: 'AeroMax Wireless Headphones',
    description: 'Immersive sound with hybrid active noise cancellation, 40-hour battery life, and plush memory foam earcups for ultimate comfort.',
    price: 189.99,
    image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600&auto=format&fit=crop&q=60',
    category: 'Electronics',
    stock: 12,
  },
  {
    title: 'NovaFit Smartwatch v2',
    description: 'Track your steps, heart rate, blood oxygen, and sleep quality. Features a bright 1.8-inch AMOLED display and 10-day battery life.',
    price: 129.50,
    image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600&auto=format&fit=crop&q=60',
    category: 'Electronics',
    stock: 8,
  },
  {
    title: 'Minimalist Leather Wallet',
    description: 'Crafted from premium full-grain leather, featuring RFID blocking, space for 8 cards, and a sleek brushed-aluminum money clip.',
    price: 45.00,
    image: 'https://images.unsplash.com/photo-1627124765135-56c63a23b9ac?w=600&auto=format&fit=crop&q=60',
    category: 'Fashion',
    stock: 25,
  },
  {
    title: 'UltraLight Running Shoes',
    description: 'Engineered mesh upper for breathability and responsive foam midsole for ultimate comfort on long-distance jogs.',
    price: 95.00,
    image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600&auto=format&fit=crop&q=60',
    category: 'Fashion',
    stock: 15,
  },
  {
    title: 'Pro-Series Steel Dumbbell Set',
    description: 'Hexagonal design prevents rolling, coated in durable rubber to protect floors. Set contains two 15lb dumbbells.',
    price: 69.99,
    image: 'https://images.unsplash.com/photo-1638536532686-d610adfc8e5c?w=600&auto=format&fit=crop&q=60',
    category: 'Fitness',
    stock: 5,
  },
  {
    title: 'EgoHumidifier & Aroma Diffuser',
    description: 'Ultra-quiet cool mist humidifier with 7-color ambient LED lighting. Automatically shuts off when water runs dry.',
    price: 34.99,
    image: 'https://images.unsplash.com/photo-1602928321679-560bb453f190?w=600&auto=format&fit=crop&q=60',
    category: 'Home',
    stock: 20,
  },
];

export async function POST() {
  try {
    await dbConnect();
    
    // Check if products already exist
    const count = await Product.countDocuments();
    if (count > 0) {
      return NextResponse.json(
        { error: 'Database already has products. Seeding skipped.' },
        { status: 400 }
      );
    }

    const seeded = await Product.insertMany(MOCK_PRODUCTS);

    return NextResponse.json({
      message: 'Database seeded successfully',
      count: seeded.length,
      products: seeded,
    });
  } catch (error) {
    console.error('Seed API Error:', error);
    return NextResponse.json(
      { error: 'An error occurred during database seeding' },
      { status: 500 }
    );
  }
}
