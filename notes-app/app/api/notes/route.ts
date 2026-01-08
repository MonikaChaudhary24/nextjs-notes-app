import { connectDB } from "../../lib/mongodb"; // Path 
import mongoose from "mongoose";
import { NextResponse } from "next/server";

// 1. Note Schema and Model definition)
const NoteSchema = new mongoose.Schema(
  {
    title: String,
    content: String,
  },
  { timestamps: true }
);


const Note = mongoose.models.Note || mongoose.model("Note", NoteSchema);

// --- get code--
export async function GET() {
  try {
    await connectDB();
    const notes = await Note.find().sort({ createdAt: -1 });
    return NextResponse.json(notes);
  } catch (error) {
    return NextResponse.json({ error: "Failed to fetch notes" }, { status: 500 });
  }
}

// ---  POST Code ---
export async function POST(req: Request) {
  try {
    const { title, content } = await req.json();
    await connectDB();
    const newNote = await Note.create({ title, content });
    return NextResponse.json(newNote, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: "Failed to create note" }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  try {
    const { id } = await req.json(); 
    if (!id) {
      return NextResponse.json({ error: "ID is required" }, { status: 400 });
    }
    
    await connectDB();
    
    
    await Note.deleteOne({ _id: id }); 
    
    return NextResponse.json({ message: "Deleted successfully" });
  } catch (error) {
    console.error("Delete Error:", error);
    return NextResponse.json({ error: "Delete Failed" }, { status: 500 });
  }
}