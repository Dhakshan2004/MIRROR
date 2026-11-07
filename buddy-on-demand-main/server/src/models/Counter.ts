import mongoose, { type InferSchemaType, Schema } from 'mongoose';

const counterSchema = new Schema(
  {
    _id: {
      type: String,
      required: true,
      default: 'registration',
    },
    sequence: {
      type: Number,
      required: true,
      default: 1000,
    },
  },
  {
    timestamps: false,
  },
);

export type CounterDocument = InferSchemaType<typeof counterSchema>;

const Counter = mongoose.model<CounterDocument>('Counter', counterSchema);

export default Counter;
