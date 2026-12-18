import mongoose from 'mongoose';

const orderSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  products: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Product',
    required: true,
  }],
  quantity: { type: Number, required: true, min: 1, validate: Number.isInteger },
  totalAmount: { type: Number, required: true, min: 0, validate: Number.isFinite },
  status: {
    type: String,
    enum: ['pending', 'processing', 'completed', 'cancelled'],
    default: 'pending',
    required: true,
  },
}, { timestamps: true });

orderSchema.path('products').validate(
  (products) => products.length > 0,
  'At least one product is required.',
);

export default mongoose.model('Order', orderSchema);
