import React, { useState, useRef } from "react";
import { Review, User } from "../types";
import { Star, UploadCloud, CheckCircle2, Trash2 } from "lucide-react";

interface ReviewsSectionProps {
  productId: string;
  reviews: Review[];
  currentUser: User | null;
  onAddReview: (reviewData: {
    productId: string;
    username: string;
    rating: number;
    comment: string;
    photos: string[];
  }) => Promise<void>;
}

export default function ReviewsSection({
  productId,
  reviews,
  currentUser,
  onAddReview,
}: ReviewsSectionProps) {
  const [ratingInput, setRatingInput] = useState(5);
  const [commentInput, setCommentInput] = useState("");
  const [photosInput, setPhotosInput] = useState<string[]>([]);
  const [dragActive, setDragActive] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const totalReviews = reviews.length;
  const averageRating = totalReviews
    ? (reviews.reduce((acc, r) => acc + r.rating, 0) / totalReviews).toFixed(1)
    : "5.0";

  const starCounts = [0, 0, 0, 0, 0];
  reviews.forEach((r) => {
    if (r.rating >= 1 && r.rating <= 5) {
      starCounts[r.rating - 1]++;
    }
  });

  const processFiles = (files: FileList) => {
    Array.from(files).forEach((file) => {
      if (!file.type.startsWith("image/")) {
        setFeedback({ type: "error", text: "Please upload image files only." });
        return;
      }
      if (file.size > 5 * 1024 * 1024) {
        setFeedback({ type: "error", text: "Each image must be under 5MB." });
        return;
      }
      const reader = new FileReader();
      reader.onload = (e) => {
        if (e.target?.result && typeof e.target.result === "string") {
          setPhotosInput((prev) => [...prev, e.target!.result as string]);
        }
      };
      reader.readAsDataURL(file);
    });
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(e.type === "dragenter" || e.type === "dragover");
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files?.length) {
      processFiles(e.dataTransfer.files);
    }
  };

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentInput.trim()) return;
    setIsSubmitting(true);
    setFeedback(null);

    try {
      await onAddReview({
        productId,
        username: currentUser ? currentUser.fullName : "Verified Guest",
        rating: ratingInput,
        comment: commentInput.trim(),
        photos: photosInput,
      });
      setFeedback({ type: "success", text: "Thank you — your review has been published." });
      setCommentInput("");
      setPhotosInput([]);
      setRatingInput(5);
    } catch {
      setFeedback({ type: "error", text: "Could not submit review. Please try again." });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-8" id={`reviews-section-${productId}`}>
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
        {/* Rating Summary */}
        <div className="md:col-span-5 bg-white border border-[#E4DCD0] rounded-xl p-5 space-y-4">
          <h3 className="font-serif text-xl font-semibold text-[#1C1917]">Client reviews</h3>
          <div className="flex items-center gap-5">
            <div className="text-center shrink-0">
              <p className="font-serif text-4xl font-semibold text-[#1C1917] tabular-nums">{averageRating}</p>
              <div className="flex justify-center mt-1">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star
                    key={i}
                    className={`h-3.5 w-3.5 ${
                      i < Math.round(Number(averageRating)) ? "fill-[#9A7448] text-[#9A7448]" : "text-[#D6CBC0]"
                    }`}
                  />
                ))}
              </div>
              <p className="text-xs text-[#786D64] mt-1 tabular-nums">{totalReviews} total</p>
            </div>

            <div className="flex-1 space-y-1.5 text-xs">
              {[5, 4, 3, 2, 1].map((stars) => {
                const count = starCounts[stars - 1] || 0;
                const pct = totalReviews ? (count / totalReviews) * 100 : 0;
                return (
                  <div key={stars} className="flex items-center gap-2">
                    <span className="w-3 text-right text-[#5C524A] tabular-nums">{stars}</span>
                    <Star className="h-3 w-3 fill-[#9A7448] text-[#9A7448]" />
                    <div className="flex-1 h-1.5 bg-[#F2EDE5] rounded-full overflow-hidden">
                      <div className="h-full bg-[#8C4A52]" style={{ width: `${pct}%` }} />
                    </div>
                    <span className="w-4 text-right text-[#786D64] tabular-nums">{count}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Review Form */}
        <div className="md:col-span-7 bg-white border border-[#E4DCD0] rounded-xl p-5 space-y-4">
          <h4 className="font-serif text-xl font-semibold text-[#1C1917]">Write a review</h4>

          {feedback && (
            <div
              className={`p-3 rounded-lg text-xs flex items-center gap-2 ${
                feedback.type === "success"
                  ? "bg-[#F5EBE9] text-[#1C1917] border border-[#E8C8BD]"
                  : "bg-red-50 text-red-800 border border-red-200"
              }`}
            >
              {feedback.type === "success" && <CheckCircle2 className="h-4 w-4 text-[#8C4A52] shrink-0" />}
              <span>{feedback.text}</span>
            </div>
          )}

          <form onSubmit={handleSubmitReview} className="space-y-3.5">
            <div className="space-y-1">
              <span className="text-xs font-medium text-[#5C524A] block">Rating</span>
              <div className="flex gap-1">
                {[1, 2, 3, 4, 5].map((starValue) => (
                  <button
                    key={starValue}
                    type="button"
                    onClick={() => setRatingInput(starValue)}
                    className="p-1.5 rounded-md border border-[#E4DCD0] hover:border-[#8C4A52] bg-[#FAF7F2] transition-colors"
                    aria-label={`Rate ${starValue} out of 5 stars`}
                  >
                    <Star
                      className={`h-4 w-4 ${
                        starValue <= ratingInput ? "fill-[#9A7448] text-[#9A7448]" : "text-[#D6CBC0]"
                      }`}
                    />
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1">
              <label htmlFor={`review-text-${productId}`} className="text-xs font-medium text-[#5C524A] block">
                Your impression
              </label>
              <textarea
                id={`review-text-${productId}`}
                value={commentInput}
                onChange={(e) => setCommentInput(e.target.value)}
                placeholder="Share notes, longevity, and how you wear it..."
                rows={3}
                required
                className="w-full bg-[#FAF7F2] border border-[#E4DCD0] rounded-lg p-3 text-sm text-[#1C1917] resize-none focus:outline-none focus:border-[#8C4A52]"
              />
            </div>

            <div
              onDragEnter={handleDrag}
              onDragOver={handleDrag}
              onDragLeave={handleDrag}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              className={`border border-dashed rounded-lg p-3 text-center cursor-pointer transition-colors ${
                dragActive ? "border-[#8C4A52] bg-[#F5EBE9]" : "border-[#D6CBC0] bg-[#FAF7F2] hover:border-[#8C4A52]"
              }`}
            >
              <input
                type="file"
                ref={fileInputRef}
                onChange={(e) => e.target.files?.length && processFiles(e.target.files)}
                multiple
                accept="image/*"
                className="hidden"
              />
              <p className="text-xs text-[#5C524A] inline-flex items-center gap-1.5">
                <UploadCloud className="h-4 w-4 text-[#8C4A52]" />
                <span>Add bottle photos (optional, PNG/JPG)</span>
              </p>
            </div>

            {photosInput.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {photosInput.map((photo, index) => (
                  <div key={index} className="relative h-14 w-14 rounded-lg overflow-hidden border border-[#E4DCD0] group">
                    <img src={photo} alt={`Preview ${index + 1}`} className="h-full w-full object-cover" />
                    <button
                      type="button"
                      onClick={() => setPhotosInput((prev) => prev.filter((_, i) => i !== index))}
                      className="absolute inset-0 bg-[#1C1917]/60 flex items-center justify-center opacity-0 group-hover:opacity-100 text-white transition-opacity"
                      aria-label={`Remove photo ${index + 1}`}
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            <button
              type="submit"
              disabled={isSubmitting || !commentInput.trim()}
              className="px-5 py-2.5 rounded-lg bg-[#1C1917] hover:bg-[#8C4A52] disabled:opacity-50 text-[#FAF7F2] text-xs font-medium transition-colors"
            >
              {isSubmitting ? "Submitting..." : "Post review"}
            </button>
          </form>
        </div>
      </div>

      {/* Reviews List */}
      <div className="space-y-3">
        {reviews.length === 0 ? (
          <p className="text-sm text-[#786D64] py-4">Be the first to share your impression of this fragrance.</p>
        ) : (
          reviews.map((review) => (
            <div
              key={review.id}
              className="bg-white border border-[#E4DCD0] rounded-xl p-5 space-y-2"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-sm font-semibold text-[#1C1917]">{review.username}</p>
                  <p className="text-xs text-[#786D64]">
                    {new Date(review.date).toLocaleDateString("en-US", {
                      year: "numeric",
                      month: "short",
                      day: "numeric",
                    })}
                  </p>
                </div>
                <div className="flex">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star
                      key={i}
                      className={`h-3.5 w-3.5 ${
                        i < review.rating ? "fill-[#9A7448] text-[#9A7448]" : "text-[#D6CBC0]"
                      }`}
                    />
                  ))}
                </div>
              </div>
              <p className="text-sm text-[#5C524A] leading-relaxed">{review.comment}</p>
              {review.photos && review.photos.length > 0 && (
                <div className="flex flex-wrap gap-2 pt-2">
                  {review.photos.map((photo, pIdx) => (
                    <div key={pIdx} className="h-16 w-16 rounded-lg overflow-hidden border border-[#E4DCD0]">
                      <img src={photo} alt="Client uploaded photo" className="h-full w-full object-cover" referrerPolicy="no-referrer" />
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
