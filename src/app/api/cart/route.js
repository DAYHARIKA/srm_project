import { NextResponse } from 'next/server';
import dbConnect from '@/lib/dbConnect';
import User from '@/models/User';
import Product from '@/models/Product';
import { getCurrentUser } from '@/lib/auth';

// GET cart items populated with product details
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

    // Populate product details in the cart
    const userWithCart = await User.findById(user._id).populate({
      path: 'cart.product',
      model: Product,
    });

    return NextResponse.json({ cart: userWithCart.cart });
  } catch (error) {
    console.error('Fetch cart API error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch cart items' },
      { status: 500 }
    );
  }
}

// POST add or update cart item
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

    const { productId, quantity } = await req.json();

    if (!productId || quantity === undefined) {
      return NextResponse.json(
        { error: 'Please provide product ID and quantity' },
        { status: 400 }
      );
    }

    const qty = Number(quantity);
    if (qty < 1) {
      return NextResponse.json(
        { error: 'Quantity must be at least 1' },
        { status: 400 }
      );
    }

    // Verify product exists and check stock
    const product = await Product.findById(productId);
    if (!product) {
      return NextResponse.json(
        { error: 'Product not found' },
        { status: 404 }
      );
    }

    if (product.stock < qty) {
      return NextResponse.json(
        { error: `Insufficient stock. Only ${product.stock} items left.` },
        { status: 400 }
      );
    }

    // Find user model to modify cart
    const dbUser = await User.findById(user._id);

    // Check if item already in cart
    const cartItemIndex = dbUser.cart.findIndex(
      (item) => item.product.toString() === productId
    );

    if (cartItemIndex > -1) {
      // Update quantity
      dbUser.cart[cartItemIndex].quantity = qty;
    } else {
      // Add new item
      dbUser.cart.push({ product: productId, quantity: qty });
    }

    await dbUser.save();

    // Populate and return updated cart
    const populatedUser = await User.findById(user._id).populate({
      path: 'cart.product',
      model: Product,
    });

    return NextResponse.json({
      message: 'Cart updated successfully',
      cart: populatedUser.cart,
    });
  } catch (error) {
    console.error('Update cart API error:', error);
    return NextResponse.json(
      { error: 'Failed to update cart' },
      { status: 500 }
    );
  }
}

// DELETE cart item (or clear entire cart)
export async function DELETE(req) {
  try {
    await dbConnect();
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json(
        { error: 'Unauthorized. Please login first.' },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(req.url);
    const productId = searchParams.get('productId');

    const dbUser = await User.findById(user._id);

    if (productId) {
      // Remove specific product from cart
      dbUser.cart = dbUser.cart.filter(
        (item) => item.product.toString() !== productId
      );
      await dbUser.save();
      
      const populatedUser = await User.findById(user._id).populate({
        path: 'cart.product',
        model: Product,
      });

      return NextResponse.json({
        message: 'Item removed from cart',
        cart: populatedUser.cart,
      });
    } else {
      // Clear entire cart
      dbUser.cart = [];
      await dbUser.save();

      return NextResponse.json({
        message: 'Cart cleared successfully',
        cart: [],
      });
    }
  } catch (error) {
    console.error('Delete cart item API error:', error);
    return NextResponse.json(
      { error: 'Failed to delete cart item' },
      { status: 500 }
    );
  }
}
