import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { ArrowRight, ArrowLeft, RotateCcw, ShoppingBag, Check, X } from "lucide-react";
import { CurrencyCode, Perfume, User } from "../types";
import { formatPrice } from "../lib/commerce";
import { getProductImage } from "../lib/media";
import { apiFetch } from "../lib/localApi";
import PerfumeBottle from "./PerfumeBottle";

interface ScentQuizProps {
  catalog: Perfume[];
  currency: CurrencyCode;
  currentUser: User | null;
  onUpdateUser: (user: User) => void;
  onAddToCart: (perfume: Perfume, size: string) => void;
  onViewProduct: (perfume: Perfume) => void;
  onClose: () => void;
}

interface QuizAnswers {
  scentFamily: string;
  intensity: string;
  genderVibe: string;
  occasion: string;
  season: string;
  notesPreference: string;
}

const initialAnswers: QuizAnswers = {
  scentFamily: "",
  intensity: "",
  genderVibe: "",
  occasion: "",
  season: "",
  notesPreference: "",
};

export default function InteractiveScentQuiz({
  catalog,
  currency,
  currentUser,
  onUpdateUser,
  onAddToCart,
  onViewProduct,
  onClose,
}: ScentQuizProps) {
  const [step, setStep] = useState(1);
  const [answers, setAnswers] = useState<QuizAnswers>(initialAnswers);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<{
    recommendedId: string;
    explanation: string;
    backupId: string;
    backupExplanation: string;
  } | null>(null);
  const [savedToProfile, setSavedToProfile] = useState(false);

  const totalSteps = 6;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const handleSelect = (field: keyof QuizAnswers, value: string) => {
    setAnswers((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async () => {
    setLoading(true);
    try {
      const response = await apiFetch("/api/scent-quiz", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(answers),
      });
      const data = await response.json();
      if (data.status === "success") {
        setResult({
          recommendedId: data.recommendedId,
          explanation: data.explanation,
          backupId: data.backupId,
          backupExplanation: data.backupExplanation,
        });
        setStep(7);
      }
    } catch (err) {
      console.error("Quiz submission error:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleNext = () => {
    if (step < totalSteps) setStep((s) => s + 1);
    else handleSubmit();
  };

  const handleSaveToProfile = async () => {
    if (!currentUser || !result) return;
    try {
      const response = await apiFetch("/api/auth/profile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: currentUser.username,
          preferences: {
            scentFamily: answers.scentFamily,
            intensity: answers.intensity,
            genderVibe: answers.genderVibe,
          },
        }),
      });
      const data = await response.json();
      if (data.status === "success") {
        onUpdateUser(data.user);
        setSavedToProfile(true);
      }
    } catch (err) {
      console.error("Save profile error:", err);
    }
  };

  const recommended = result
    ? catalog.find((p) => p.id === result.recommendedId) || catalog[0]
    : null;
  const backup = result
    ? catalog.find((p) => p.id === result.backupId) || catalog[1]
    : null;

  const isNextDisabled = () => {
    if (step === 1 && !answers.scentFamily) return true;
    if (step === 2 && !answers.intensity) return true;
    if (step === 3 && !answers.genderVibe) return true;
    if (step === 4 && !answers.occasion) return true;
    if (step === 5 && !answers.season) return true;
    return false;
  };

  const cardCls = (active: boolean) =>
    `p-4 rounded-xl border text-left transition-colors ${
      active
        ? "border-[#8C4A52] bg-[#F5EBE9] text-[#1C1917]"
        : "border-[#E4DCD0] bg-white text-[#1C1917] hover:border-[#8C4A52]/50"
    }`;

  return (
    <div
      className="fixed inset-0 z-50 bg-[#1C1917]/55 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Scent Quiz"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-[#FAF7F2] border border-[#E4DCD0] rounded-2xl w-full max-w-3xl p-6 sm:p-8 shadow-2xl relative"
      >
        <div className="flex items-center justify-between mb-6">
          <span className="text-xs uppercase tracking-[0.14em] font-semibold text-[#8C4A52]">
            Scent Advisor
          </span>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-[#5C524A] hover:text-[#1C1917] rounded-md"
            aria-label="Close scent quiz"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {step < 7 && (
          <div className="mb-6 space-y-2">
            <div className="flex justify-between text-xs text-[#786D64] tabular-nums">
              <span>Step {step} of {totalSteps}</span>
              <span>{Math.round((step / totalSteps) * 100)}%</span>
            </div>
            <div className="h-1 bg-[#E4DCD0] rounded-full overflow-hidden">
              <div
                className="h-full bg-[#8C4A52] transition-all duration-300"
                style={{ width: `${(step / totalSteps) * 100}%` }}
              />
            </div>
          </div>
        )}

        {loading ? (
          <div className="py-16 text-center space-y-3">
            <div className="h-10 w-10 rounded-full border-2 border-[#E4DCD0] border-t-[#8C4A52] animate-spin mx-auto" />
            <p className="font-serif text-xl font-semibold text-[#1C1917]">Matching your profile...</p>
          </div>
        ) : (
          <AnimatePresence mode="wait">
            <motion.div
              key={step}
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              transition={{ duration: 0.18 }}
            >
              {step === 1 && (
                <div className="space-y-5">
                  <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#1C1917]">
                    Which fragrance family speaks to you?
                  </h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {[
                      { name: "Oud", desc: "Smoky agarwood, deep and resinous" },
                      { name: "Floral", desc: "Taif rose, white jasmine, orange blossom" },
                      { name: "Woody", desc: "Creamy Mysore sandalwood and cedar" },
                      { name: "Fresh", desc: "Crisp grapefruit, sea salt, cool vetiver" },
                    ].map((item) => (
                      <button
                        key={item.name}
                        type="button"
                        onClick={() => handleSelect("scentFamily", item.name)}
                        className={cardCls(answers.scentFamily === item.name)}
                      >
                        <p className="font-serif text-lg font-semibold">{item.name}</p>
                        <p className="text-xs text-[#5C524A] mt-0.5">{item.desc}</p>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {step === 2 && (
                <div className="space-y-5">
                  <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#1C1917]">
                    How strong would you like the trail?
                  </h2>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {[
                      { name: "Subtle", label: "Close to skin", desc: "6–8 hours wear" },
                      { name: "Moderate", label: "Balanced presence", desc: "10–12 hours wear" },
                      { name: "Strong", label: "Commanding sillage", desc: "12–24 hours wear" },
                    ].map((item) => (
                      <button
                        key={item.name}
                        type="button"
                        onClick={() => handleSelect("intensity", item.name)}
                        className={cardCls(answers.intensity === item.name)}
                      >
                        <p className="font-serif text-lg font-semibold">{item.label}</p>
                        <p className="text-xs text-[#5C524A] mt-1">{item.desc}</p>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {step === 3 && (
                <div className="space-y-5">
                  <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#1C1917]">
                    What orientation do you prefer?
                  </h2>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {[
                      { name: "Men", desc: "Woods, marine, crisp spice" },
                      { name: "Women", desc: "Floral, soft vanilla, musk" },
                      { name: "Unisex", desc: "Oud, amber, saffron balance" },
                    ].map((item) => (
                      <button
                        key={item.name}
                        type="button"
                        onClick={() => handleSelect("genderVibe", item.name)}
                        className={cardCls(answers.genderVibe === item.name)}
                      >
                        <p className="font-serif text-lg font-semibold">{item.name}</p>
                        <p className="text-xs text-[#5C524A] mt-1">{item.desc}</p>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {step === 4 && (
                <div className="space-y-5">
                  <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#1C1917]">
                    Where will you wear it most?
                  </h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {[
                      { id: "royal", label: "Evening events & weddings", value: "Royal events, evening wear, banquets" },
                      { id: "business", label: "Office & executive meetings", value: "Executive boardrooms, professional elite" },
                      { id: "romantic", label: "Dinners & intimate evenings", value: "Romantic dates, dinners, intimate evening" },
                      { id: "casual", label: "Daytime & coastal travel", value: "Yacht parties, beach clubs, casual luxury" },
                    ].map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => handleSelect("occasion", item.value)}
                        className={cardCls(answers.occasion === item.value)}
                      >
                        <p className="text-sm font-semibold">{item.label}</p>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {step === 5 && (
                <div className="space-y-5">
                  <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#1C1917]">
                    Favorite season to wear it?
                  </h2>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    {["Spring", "Summer", "Autumn", "Winter"].map((season) => (
                      <button
                        key={season}
                        type="button"
                        onClick={() => handleSelect("season", season)}
                        className={`${cardCls(answers.season === season)} text-center`}
                      >
                        <p className="font-serif text-lg font-semibold">{season}</p>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {step === 6 && (
                <div className="space-y-5">
                  <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#1C1917]">
                    Any signature note you love? <span className="text-[#786D64] font-normal text-lg">(optional)</span>
                  </h2>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    {[
                      "Cambodian Oud",
                      "Turkish Rose",
                      "Mysore Sandalwood",
                      "Persian Saffron",
                      "Black Musk",
                      "Calabrian Grapefruit",
                    ].map((note) => (
                      <button
                        key={note}
                        type="button"
                        onClick={() => handleSelect("notesPreference", note)}
                        className={`${cardCls(answers.notesPreference === note)} text-center`}
                      >
                        <p className="text-xs font-medium">{note}</p>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {step === 7 && recommended && (
                <div className="space-y-6">
                  <div>
                    <p className="text-xs uppercase tracking-[0.14em] text-[#8C4A52] font-semibold">
                      Your match
                    </p>
                    <h2 className="font-serif text-3xl font-semibold text-[#1C1917] mt-1">
                      {recommended.name}
                    </h2>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
                    <div className="md:col-span-5 aspect-[4/3] rounded-xl overflow-hidden bg-[#F2EDE5] border border-[#E4DCD0] flex items-center justify-center">
                      {getProductImage(recommended.id) ? (
                        <img
                          src={getProductImage(recommended.id)!}
                          alt={recommended.name}
                          className="w-full h-full object-cover"
                          referrerPolicy="no-referrer"
                        />
                      ) : (
                        <div className="w-36 p-2">
                          <PerfumeBottle
                            perfumeId={recommended.id}
                            name={recommended.name}
                            collection={recommended.collection}
                          />
                        </div>
                      )}
                    </div>

                    <div className="md:col-span-7 space-y-4">
                      <p className="text-sm text-[#5C524A] leading-relaxed">{result?.explanation}</p>
                      {backup && (
                        <div className="bg-white border border-[#E4DCD0] rounded-lg p-3.5 text-xs text-[#5C524A]">
                          <strong className="text-[#1C1917]">Alternative: {backup.name}.</strong>{" "}
                          {result?.backupExplanation}
                        </div>
                      )}
                      <div className="flex flex-wrap gap-2.5 pt-1">
                        <button
                          type="button"
                          onClick={() => {
                            onAddToCart(recommended, recommended.sizes[0].size);
                            onClose();
                          }}
                          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#8C4A52] hover:bg-[#733940] text-white text-xs font-medium transition-colors"
                        >
                          <ShoppingBag className="h-3.5 w-3.5" />
                          <span>Add {recommended.sizes[0].size} ({formatPrice(recommended.sizes[0].price, currency)})</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            onClose();
                            onViewProduct(recommended);
                          }}
                          className="px-5 py-2.5 rounded-lg border border-[#E4DCD0] bg-white hover:border-[#1C1917] text-xs font-medium text-[#1C1917] transition-colors"
                        >
                          View details
                        </button>
                      </div>

                      <div className="pt-3 border-t border-[#E4DCD0] flex flex-wrap items-center justify-between gap-2 text-xs">
                        {currentUser ? (
                          <button
                            type="button"
                            disabled={savedToProfile}
                            onClick={handleSaveToProfile}
                            className="inline-flex items-center gap-1.5 text-[#8C4A52] font-medium disabled:opacity-70"
                          >
                            {savedToProfile && <Check className="h-3.5 w-3.5" />}
                            <span>{savedToProfile ? "Saved to profile" : "Save scent profile"}</span>
                          </button>
                        ) : (
                          <span className="text-[#786D64]">Sign in to save this profile.</span>
                        )}
                        <button
                          type="button"
                          onClick={() => {
                            setStep(1);
                            setAnswers(initialAnswers);
                            setResult(null);
                            setSavedToProfile(false);
                          }}
                          className="inline-flex items-center gap-1 text-[#5C524A] hover:text-[#1C1917]"
                        >
                          <RotateCcw className="h-3 w-3" />
                          <span>Retake quiz</span>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {step < 7 && (
                <div className="flex items-center justify-between mt-8 pt-5 border-t border-[#E4DCD0]">
                  <button
                    type="button"
                    disabled={step === 1}
                    onClick={() => setStep((s) => Math.max(1, s - 1))}
                    className="inline-flex items-center gap-1.5 text-sm text-[#5C524A] hover:text-[#1C1917] disabled:opacity-40"
                  >
                    <ArrowLeft className="h-4 w-4" />
                    <span>Back</span>
                  </button>
                  <button
                    type="button"
                    disabled={isNextDisabled()}
                    onClick={handleNext}
                    className="inline-flex items-center gap-2 px-6 py-2.5 rounded-lg bg-[#1C1917] hover:bg-[#8C4A52] disabled:opacity-40 text-[#FAF7F2] text-sm font-medium transition-colors"
                  >
                    <span>{step === totalSteps ? "See my match" : "Continue"}</span>
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        )}
      </div>
    </div>
  );
}
