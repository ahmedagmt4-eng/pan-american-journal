import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const SOURCE_URL =
  "https://raw.githubusercontent.com/ahmedagmt4-eng/pan-american-journal/main/food-safety-review3-2025.pdf";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ filename: string }> }
) {
  const { filename } = await params;

  if (filename !== "food-safety-review3-2025.pdf") {
    return NextResponse.json({ error: "File not found" }, { status: 404 });
  }

  try {
    const upstream = await fetch(SOURCE_URL, { cache: "no-store" });

    if (!upstream.ok || !upstream.body) {
      return NextResponse.json(
        { error: "The PDF is temporarily unavailable" },
        { status: 502 }
      );
    }

    return new NextResponse(upstream.body, {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": 'attachment; filename="food-safety-review3-2025.pdf"',
        "Cache-Control": "public, max-age=300",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch {
    return NextResponse.json(
      { error: "Unable to retrieve the PDF" },
      { status: 502 }
    );
  }
}
