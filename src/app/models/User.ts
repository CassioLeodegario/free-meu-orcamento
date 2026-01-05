import mongoose, { Schema, Document } from "mongoose";

export interface IUser extends Document{
  email: string;
  name: string;
  phone: string;
  allowNotifications: boolean;
  count: number;
  userAgent: string;
}

const productSchema:Schema = new mongoose.Schema({
  email: {
    type: String,
    required: true,
    unique: true,
  },
  name: {
    type: String,
  },
  phone: {
    type: String,
  },
  allowNotifications: {
    type: Boolean,
    default: false,
  },
  count: {
    type: Number,
  },
  userAgent: {
    type: String,
  },
})

const User = mongoose.models.User || mongoose.model<IUser>("User", productSchema);

export default User;