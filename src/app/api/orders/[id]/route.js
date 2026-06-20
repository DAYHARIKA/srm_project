import { NextResponse } from 'next/server';
import dbConnect from '@/lib/dbConnect';
import Order from '@/models/Order';
import User from '@/models/User';
import { getCurrentUser } from '@/lib/auth';

// GET details of a specific order
export async function GET(req, { params }) {
  try {
    await dbConnect();
    const { id } = await params;
    
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json(
        { error: 'Unauthorized. Please login first.' },
        { status: 401 }
      );
    }

    const order = await Order.findById(id).populate({
      path: 'user',
      select: 'username email',
      model: User,
    });

    if (!order) {
      return NextResponse.json(
        { error: 'Order not found' },
        { status: 404 }
      );
    }

    // Verify ownership (only the user who ordered, or an admin can view)
    if (order.user._id.toString() !== user._id.toString() && user.role !== 'admin') {
      return NextResponse.json(
        { error: 'Forbidden. You do not have permission to view this order.' },
        { status: 403 }
      );
    }

    return NextResponse.json({ order });
  } catch (error) {
    console.error('Fetch order detail API error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch order details' },
      { status: 500 }
    );
  }
}

// PUT update order status (Admin only)
export async function PUT(req, { params }) {
  try {
    await dbConnect();
    const { id } = await params;

    const user = await getCurrentUser();
    if (!user || user.role !== 'admin') {
      return NextResponse.json(
        { error: 'Unauthorized. Admin access required.' },
        { status: 403 }
      );
    }

    const { status } = await req.json();
    if (!status) {
      return NextResponse.json(
        { error: 'Please provide status' },
        { status: 400 }
      );
    }

    const allowedStatuses = ['Processing', 'Shipped', 'Delivered', 'Cancelled'];
    if (!allowedStatuses.includes(status)) {
      return NextResponse.json(
        { error: `Invalid status. Allowed values are: ${allowedStatuses.join(', ')}` },
        { status: 400 }
      );
    }

    const order = await Order.findById(id);
    if (!order) {
      return NextResponse.json(
        { error: 'Order not found' },
        { status: 404 }
      );
    }

    order.status = status;
    await order.save();

    return NextResponse.json({
      message: 'Order status updated successfully',
      order,
    });
  } catch (error) {
    console.error('Update order status API error:', error);
    return NextResponse.json(
      { error: 'Failed to update order status' },
      { status: 500 }
    );
  }
}
