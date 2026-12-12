import { NextResponse } from "next/server";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const { pool } = await import("@/lib/db");
  const result = await pool.query(
    "select r.id,r.body,r.rating,r.created_at,rr.body as provider_reply from reviews r left join review_replies rr on rr.review_id=r.id where r.provider_id=$1 order by r.updated_at desc",
    [id],
  );
  return NextResponse.json({
    reviews: result.rows.map((review) => ({
      id: review.id,
      body: review.body,
      rating: review.rating,
      createdAt: review.created_at,
      providerReply: review.provider_reply,
      verifiedPurchase: false,
    })),
  });
}
