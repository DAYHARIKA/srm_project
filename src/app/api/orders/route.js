import { NextResponse } from 'next/server';
import dbConnect from '@/lib/dbConnect';
import User from '@/models/User';
import Product from '@/models/Product';
import Order from '@/models/Order';
import { getCurrentUser } from '@/lib/auth';

// GET orders (all orders for admins, or user-specific orders for standard users)
export async function GET() {
  try {
    await dbConnect();
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json(
        { error: 'Unauthorized. Please login first.' },
        { status: 401 }
      );
    }

    let orders;
    if (user.role === 'admin') {
      // Admin sees everything, populated with user info
      orders = await Order.find()
        .populate({
          path: 'user',
          select: 'username email',
          model: User,
        })
        .sort({ createdAt: -1 });
    } else {
      // Users see only their own orders
      orders = await Order.find({ user: user._id })
        .sort({ createdAt: -1 });
    }

    return NextResponse.json({ orders });
  } catch (error) {
    console.error('Fetch orders API error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch orders' },
      { status: 500 }
    );
  }
}

// POST create a new order (checkout)
export async function POST(req) {
  try {
    await dbConnect();
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json(
        { error: 'Unauthorized. Please login first.' },
        { status: 401 }
      );
    }

    const { shippingAddress } = await req.json();
    if (!shippingAddress || !shippingAddress.fullName || !shippingAddress.street || !shippingAddress.city || !shippingAddress.zipCode || !shippingAddress.country) {
      return NextResponse.json(
        { error: 'Please provide complete shipping details' },
        { status: 400 }
      );
    }

    // Fetch user's cart
    const dbUser = await User.findById(user._id).populate({
      path: 'cart.product',
      model: Product,
    });

    if (!dbUser.cart || dbUser.cart.length === 0) {
      return NextResponse.json(
        { error: 'Your shopping cart is empty' },
        { status: 400 }
      );
    }

    // Validate stock and build order items list
    const orderItems = [];
    let totalAmount = 0;

    for (const item of dbUser.cart) {
      const product = item.product;
      
      if (!product) {
        return NextResponse.json(
          { error: 'One of the products in your cart no longer exists' },
          { status: 400 }
        );
      }

      if (product.stock < item.quantity) {
        return NextResponse.json(
          { error: `Insufficient stock for product "${product.title}". Only ${product.stock} items left.` },
          { status: 400 }
        );
      }

      orderItems.push({
        product: product._id,
        title: product.title,
        price: product.price,
        quantity: item.quantity,
      });

      totalAmount += product.price * item.quantity;
    }

    // Create the order
    const newOrder = await Order.create({
      user: user._id,
      items: orderItems,
      totalAmount,
      shippingAddress,
      status: 'Processing',
    });

    // Deduct stock from each product
    for (const item of dbUser.cart) {
      const product = item.product;
      product.stock -= item.quantity;
      await product.save();
    }

    // Empty the user's cart
    dbUser.cart = [];
    await dbUser.save();

    return NextResponse.json(
      {
        message: 'Order placed successfully',
        order: newOrder,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('Create order API error:', error);
    return NextResponse.json(
      { error: 'Failed to create order' },
      { status: 500 }
    );
  }
}
