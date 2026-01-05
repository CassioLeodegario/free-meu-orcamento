import dbConnect from "@/app/lib/connect";
import User from "@/app/models/User";
import { NextResponse } from "next/server";

export async function POST(request: Request) {
  await dbConnect();

  try {
    const data = await request.json();
    const user = await User.create(data)
    return NextResponse.json(user);
  } catch (err: any) {
    return NextResponse.json({ error: err.message });
  }
}
