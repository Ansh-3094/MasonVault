import mongoose from 'mongoose';

const productSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 150 },
  description: { type: String, required: true, trim: true, maxlength: 2000 },
  price: { type: Number, required: true, min: 0, validate: Number.isFinite },
  stock: { type: Number, required: true, min: 0, validate: Number.isInteger },
  image: { type: String, trim: true, default: '' },
}, { timestamps: true });

export default mongoose.model('Product', productSchema);
