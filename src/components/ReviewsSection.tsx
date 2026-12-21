import React, { useState, useRef } from "react";
import { Review, User } from "../types";
import { Star, Camera, UploadCloud, CheckCircle2, User as UserIcon, Calendar, Trash2 } from "lucide-react";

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
  const [successMessage, setSuccessMessage] = useState("");

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Average Rating calculation
  const totalReviews = reviews.length;
  const averageRating = totalReviews
    ? (reviews.reduce((acc, r) => acc + r.rating, 0) / totalReviews).toFixed(1)
    : "5.0";

  // Ratings count representation
  const starCounts = [0, 0, 0, 0, 0]; // 1 to 5
  reviews.forEach((r) => {
    if (r.rating >= 1 && r.rating <= 5) {
      starCounts[r.rating - 1]++;
    }
  });

  // Base64 file reader helper
  const processFiles = (files: FileList) => {
    Array.from(files).forEach((file) => {
      if (!file.type.startsWith("image/")) {
        alert("Please upload image assets only!");
        return;
      }
      if (file.size > 5 * 1024 * 1024) {
        alert("Image exceeds 5MB limit. Please choose a smaller photo.");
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
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      processFiles(e.dataTransfer.files);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      processFiles(e.target.files);
    }
  };

  const handleRemovePhoto = (idxToRemove: number) => {
    setPhotosInput((prev) => prev.filter((_, idx) => idx !== idxToRemove));
  };

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentInput.trim()) return;

    setIsSubmitting(true);
    setSuccessMessage("");

    const reviewerName = currentUser ? currentUser.fullName : "Anonymous Connoisseur";

    try {
      await onAddReview({
        productId,
        username: reviewerName,
        rating: ratingInput,
        comment: commentInput,
        photos: photosInput,
      });

      setSuccessMessage("Your luxury review has been successfully submitted to the boutique archives.");
      setCommentInput("");
      setPhotosInput([]);
      setRatingInput(5);

      // Fade out success message after 5 seconds
      setTimeout(() => {
        setSuccessMessage("");
      }, 5000);
    } catch (err) {
      console.error("Failed to post review", err);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-8" id={`reviews-section-${productId}`}>
      <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
        
        {/* Left Side: Stats Visual Summary */}
        <div className="md:col-span-5 bg-stone-900/30 border border-stone-900 rounded-xl p-5 md:p-6 space-y-5 text-center sm:text-left">
          <h4 className="font-serif text-base text-amber-400 tracking-wide">Client Scent Reviews</h4>
          
          <div className="flex flex-col sm:flex-row items-center gap-4">
            <div className="text-center sm:text-left bg-stone-950 px-5 py-4 rounded-xl border border-stone-800">
              <span className="text-4xl font-serif font-bold text-amber-400 block">{averageRating}</span>
              <div className="flex text-amber-500 my-1 justify-center sm:justify-start">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star
                    key={i}
                    className={`h-3 w-3 ${
                      i < Math.round(Number(averageRating)) ? "fill-amber-500 text-amber-500" : "text-stone-700"
                    }`}
                  />
                ))}
              </div>
              <span className="text-[10px] text-stone-500 uppercase tracking-wider font-mono block mt-1">
                {totalReviews} Boutique Reviews
              </span>
            </div>

            {/* Distribution chart */}
            <div className="flex-1 w-full space-y-1.5 text-[11px]">
              {[5, 4, 3, 2, 1].map((stars) => {
                const count = starCounts[stars - 1] || 0;
                const percentage = totalReviews ? (count / totalReviews) * 100 : 0;
                return (
                  <div key={stars} className="flex items-center gap-2">
                    <span className="w-3 text-stone-400 text-right">{stars}</span>
                    <Star className="h-2.5 w-2.5 fill-amber-500 text-amber-500" />
                    <div className="flex-1 h-1.5 bg-stone-950 rounded-full overflow-hidden border border-stone-900">
                      <div className="h-full bg-amber-400" style={{ width: `${percentage}%` }} />
                    </div>
                    <span className="w-6 text-stone-500 text-right">{count}</span>
                  </div>
                );
              })}
            </div>
          </div>
          
          <div className="bg-stone-950/60 p-4 rounded-lg border border-stone-900 text-xs text-stone-400 leading-relaxed text-left">
            <span className="text-amber-400 block font-serif mb-1">Authenticity Guaranteed</span>
            Every review is vetted and gathered from real purchasing connoisseurs. Zain guarantees 100% original formulations.
          </div>
        </div>

        {/* Right Side: Add review Form */}
        <div className="md:col-span-7 bg-stone-900/10 border border-stone-900 rounded-xl p-5 md:p-6 space-y-4">
          <h4 className="font-serif text-base text-amber-400 tracking-wide">Leave Your Impression</h4>
          
          {successMessage && (
            <div className="p-4 bg-emerald-950/40 border border-emerald-500/30 rounded-lg text-emerald-200 text-xs flex items-center gap-2" id="review-success-msg">
              <CheckCircle2 className="h-4 w-4 text-emerald-400 flex-shrink-0" />
              <span>{successMessage}</span>
            </div>
          )}

          <form onSubmit={handleSubmitReview} className="space-y-4" id="review-form">
            
            {/* Rating Star Selector */}
            <div className="space-y-1">
              <span className="text-[10px] font-mono uppercase text-stone-600 tracking-wider block">Your Longevity & Quality Rating</span>
              <div className="flex gap-1.5">
                {[1, 2, 3, 4, 5].map((starValue) => (
                  <button
                    key={starValue}
                    type="button"
                    onClick={() => setRatingInput(starValue)}
                    className="p-1 rounded bg-stone-900/30 hover:bg-stone-900 border border-stone-800 text-amber-500 transition-colors"
                    id={`star-select-${starValue}`}
                  >
                    <Star
                      className={`h-5 w-5 ${
                        starValue <= ratingInput ? "fill-amber-400 text-amber-400" : "text-stone-700"
                      }`}
                    />
                  </button>
                ))}
              </div>
            </div>

            {/* Comment */}
            <div className="space-y-1">
              <label className="text-[10px] font-mono uppercase text-stone-600 tracking-wider block">Bespoke Aroma Review</label>
              <textarea
                value={commentInput}
                onChange={(e) => setCommentInput(e.target.value)}
                placeholder="Describe your olfactory experience, the opening notes, dry-down, and projection lasting times..."
                className="w-full bg-stone-900 border border-stone-800 focus:border-amber-400 rounded-lg p-3 text-xs text-stone-200 h-24 focus:outline-none resize-none leading-relaxed"
                required
                id="review-comment-input"
              />
            </div>

            {/* Drag & Drop Photo Upload (Dual option: Filepicker & Drag and drop) */}
            <div className="space-y-2">
              <span className="text-[10px] font-mono uppercase text-stone-600 tracking-wider block">Attach Bottle Photos (Optional)</span>
              
              <div
                onDragEnter={handleDrag}
                onDragOver={handleDrag}
                onDragLeave={handleDrag}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                className={`border-2 border-dashed rounded-xl p-4 text-center cursor-pointer transition-all ${
                  dragActive
                    ? "border-amber-400 bg-amber-950/10"
                    : "border-stone-800 bg-stone-950/40 hover:border-amber-400/30"
                }`}
                id="drag-drop-area"
              >
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleFileChange}
                  multiple
                  accept="image/*"
                  className="hidden"
                  id="review-file-input"
                />
                <UploadCloud className="h-6 w-6 text-stone-600 mx-auto mb-1 animate-pulse" />
                <p className="text-xs text-stone-600">
                  <span className="text-amber-400">Drag & drop photos</span> or click to upload
                </p>
                <p className="text-[10px] text-stone-600 mt-1 uppercase font-mono">PNG, JPG, or JPEG up to 5MB</p>
              </div>

              {/* Uploaded photo previews */}
              {photosInput.length > 0 && (
                <div className="flex flex-wrap gap-2 pt-2" id="uploaded-photo-previews">
                  {photosInput.map((photo, index) => (
                    <div key={index} className="relative h-14 w-14 rounded-lg overflow-hidden border border-stone-800 bg-stone-900 group">
                      <img src={photo} alt={`Upload preview ${index}`} className="h-full w-full object-cover" />
                      <button
                        type="button"
                        onClick={() => handleRemovePhoto(index)}
                        className="absolute inset-0 bg-[#241C18]/55 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity text-red-400"
                        title="Remove photo"
                        id={`remove-photo-${index}`}
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <button
              type="submit"
              disabled={isSubmitting || !commentInput.trim()}
              className={`w-full py-2.5 rounded-full font-bold text-xs uppercase tracking-widest transition-all ${
                isSubmitting || !commentInput.trim()
                  ? "bg-stone-900 text-stone-600 cursor-not-allowed border border-stone-800"
                  : "bg-gradient-to-r from-[#C97B76] to-[#E8B4A6] text-[#2A231B] shadow-[0_4px_12px_rgba(201,123,118,0.15)] hover:brightness-110"
              }`}
              id="submit-review-btn"
            >
              {isSubmitting ? "Submitting to Archives..." : "Post Olfactory Review"}
            </button>
          </form>
        </div>

      </div>

      {/* Customer reviews list */}
      <div className="space-y-4 pt-4 border-t border-stone-900">
        <h5 className="font-serif text-sm text-stone-600 uppercase tracking-widest">Boutique Records ({totalReviews})</h5>

        {reviews.length === 0 ? (
          <p className="text-xs text-stone-600 italic py-4">Be the first to leave an exquisite review for this perfume!</p>
        ) : (
          <div className="space-y-4" id="reviews-records-list">
            {reviews.map((review) => (
              <div
                key={review.id}
                className="bg-stone-950 border border-stone-900/60 rounded-xl p-5 space-y-3"
                id={`review-item-${review.id}`}
              >
                <div className="flex justify-between items-start text-xs">
                  <div className="space-y-0.5">
                    <div className="flex items-center space-x-2">
                      <UserIcon className="h-3.5 w-3.5 text-[#B76E79]" />
                      <span className="font-serif text-stone-300 font-medium">{review.username}</span>
                    </div>
                    <div className="flex items-center space-x-1.5 text-stone-500 text-[10px] font-mono">
                      <Calendar className="h-3 w-3" />
                      <span>{new Date(review.date).toLocaleDateString("en-US", { year: 'numeric', month: 'short', day: 'numeric' })}</span>
                    </div>
                  </div>
                  <div className="flex text-amber-500">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        className={`h-3 w-3 ${
                          i < review.rating ? "fill-amber-500 text-amber-500" : "text-stone-800"
                        }`}
                      />
                    ))}
                  </div>
                </div>

                <p className="text-xs text-stone-300 leading-relaxed font-light font-sans pl-1.5 border-l border-amber-400/10 italic">
                  &ldquo;{review.comment}&rdquo;
                </p>

                {/* Review Photos */}
                {review.photos && review.photos.length > 0 && (
                  <div className="flex flex-wrap gap-2 pt-1 pl-1.5">
                    {review.photos.map((photo, pIdx) => (
                      <div
                        key={pIdx}
                        className="h-16 w-16 rounded-lg overflow-hidden border border-stone-900 hover:border-amber-400/40 cursor-zoom-in transition-all"
                      >
                        <img src={photo} alt="User submitted scent review" className="h-full w-full object-cover" referrerPolicy="no-referrer" />
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

    </div>
  );
}
