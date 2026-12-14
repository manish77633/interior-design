import { Star } from "lucide-react";
import type { Metadata } from "next";
import { getHome } from "@/lib/api";

export const metadata: Metadata = { title: "Customer Reviews" };
export default async function ReviewsPage() {
  const data = await getHome();
  return (
    <section className="site-container py-9">
      <h1 className="text-3xl font-extrabold">Customer Reviews</h1>
      {data?.reviews?.length ? (
        <div className="mt-5 grid gap-4 md:grid-cols-3">
          {data.reviews.map((review) => (
            <article
              key={review.id}
              className="rounded-card border border-line p-4"
            >
              <h2 className="font-bold">
                {review.name}, {review.city}
              </h2>
              <p
                className="text-sm text-action"
                aria-label={`${review.rating} out of 5 stars`}
              >
                {Array.from({ length: review.rating }, (_, index) => (
                  <Star
                    key={index}
                    size={15}
                    className="mr-0.5 inline"
                    fill="currentColor"
                    aria-hidden
                  />
                ))}
              </p>
              <p className="mt-2 text-sm">{review.text}</p>
            </article>
          ))}
        </div>
      ) : (
        <p className="mt-3 text-sm text-muted">
          Published customer reviews will appear here.
        </p>
      )}
    </section>
  );
}
