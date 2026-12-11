import { createClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";

export async function GET(request: Request) {
  const supabase = await createClient();
  const { searchParams } = new URL(request.url);

  const status = searchParams.get("status");
  const categoryId = searchParams.get("categoryId");
  const isFeatured = searchParams.get("isFeatured");
  const limit = searchParams.get("limit");
  const offset = searchParams.get("offset");

  let query = supabase
    .from("news_articles")
    .select(`
      *,
      category:news_categories(*),
      author:profiles(*)
    `)
    .order("published_at", { ascending: false });

  if (status) {
    query = query.eq("status", status);
  }
  if (categoryId) {
    query = query.eq("category_id", categoryId);
  }
  if (isFeatured !== null) {
    query = query.eq("is_featured", isFeatured === "true");
  }
  if (limit) {
    query = query.limit(parseInt(limit));
  }
  if (offset) {
    query = query.range(parseInt(offset), parseInt(offset) + (parseInt(limit || "10")) - 1);
  }

  const { data, error } = await query;

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ articles: data });
}

export async function POST(request: Request) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();

  // Add author_id from current user
  const articleData = { ...body, author_id: user.id };

  const { data, error } = await supabase
    .from("news_articles")
    .insert(articleData)
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ article: data }, { status: 201 });
}