import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Sparkles, ArrowRight, ArrowLeft, RotateCcw, ShoppingBag, Heart, Check, HelpCircle } from "lucide-react";
import { Perfume, User } from "../types";
import PerfumeBottle from "./PerfumeBottle";

interface ScentQuizProps {
  catalog: Perfume[];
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
    aiRecommended: boolean;
  } | null>(null);
  const [savedToProfile, setSavedToProfile] = useState(false);

  const totalSteps = 6;

  const handleSelect = (field: keyof QuizAnswers, value: string) => {
    setAnswers((prev) => ({ ...prev, [field]: value }));
  };

  const handleNext = () => {
    if (step < totalSteps) {
      setStep((prev) => prev + 1);
    } else {
      handleSubmit();
    }
  };

  const handleBack = () => {
    if (step > 1) {
      setStep((prev) => prev - 1);
    }
  };

  const handleReset = () => {
    setStep(1);
    setAnswers(initialAnswers);
    setResult(null);
    setSavedToProfile(false);
  };

  const handleSubmit = async () => {
    setLoading(true);
    try {
      const response = await fetch("/api/scent-quiz", {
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
          aiRecommended: data.aiRecommended,
        });
        setStep(7); // Result step
      }
    } catch (err) {
      console.error("Quiz submission error:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveToProfile = async () => {
    if (!currentUser || !result) return;

    try {
      const response = await fetch("/api/auth/profile", {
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
      console.error("Save profile preferences error:", err);
    }
  };

  // Find recommended perfume in catalog
  const recommendedPerfume = result
    ? catalog.find((p) => p.id === result.recommendedId) || catalog[0]
    : null;

  const backupPerfume = result
    ? catalog.find((p) => p.id === result.backupId) || catalog[1]
    : null;

  // Render question card
  const renderQuestion = () => {
    switch (step) {
      case 1:
        return (
          <div className="space-y-6" id="quiz-step-1">
            <h3 className="text-xl font-serif text-amber-400 tracking-wide text-center">
              Which fragrance family speaks to your soul?
            </h3>
            <p className="text-xs text-stone-400 text-center max-w-md mx-auto">
              Luxury fragrance is about emotional resonance. Select the base profile that captures your spirit.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-xl mx-auto">
              {[
                { name: "Oud", desc: "Smoky agarwood, deep, majestic Arabic resin" },
                { name: "Floral", desc: "Blooming Taif rose, velvety jasmine, orange blossom" },
                { name: "Woody", desc: "Creamy Mysore sandalwood, Cedarwood, papyrus, dry forest" },
                { name: "Fresh", desc: "Crisp Calabrian grapefruit, marine notes, cooling sea breeze" },
              ].map((item) => (
                <button
                  key={item.name}
                  onClick={() => handleSelect("scentFamily", item.name)}
                  className={`p-4 rounded-xl border text-left transition-all duration-300 ${
                    answers.scentFamily === item.name
                      ? "bg-gradient-to-br from-amber-950/40 to-stone-900 border-amber-400 text-amber-400 shadow-[0_0_15px_rgba(201,123,118,0.15)]"
                      : "bg-stone-900/50 border-stone-800 text-stone-300 hover:border-amber-400/50 hover:bg-stone-900"
                  }`}
                  id={`family-btn-${item.name.toLowerCase()}`}
                >
                  <p className="font-serif text-base text-amber-400/90 font-medium">{item.name}</p>
                  <p className="text-xs text-stone-400 mt-1">{item.desc}</p>
                </button>
              ))}
            </div>
          </div>
        );

      case 2:
        return (
          <div className="space-y-6" id="quiz-step-2">
            <h3 className="text-xl font-serif text-amber-400 tracking-wide text-center">
              What is your desired scent strength or intensity?
            </h3>
            <p className="text-xs text-stone-400 text-center max-w-md mx-auto">
              Zain Perfume guarantees extreme lasting time. Choose the projection intensity.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 max-w-2xl mx-auto">
              {[
                { name: "Subtle", label: "Intimate Aura", desc: "Stays close to skin, discovered only upon closeness. (6-8 hours)" },
                { name: "Moderate", label: "Elegant Presence", desc: "Releases a beautiful, tasteful sillage that leaves a graceful trace. (10-12 hours)" },
                { name: "Strong", label: "Regal Statement", desc: "Commanding presence, deep projection, makes an unforgettable statement. (12-24 hours)" },
              ].map((item) => (
                <button
                  key={item.name}
                  onClick={() => handleSelect("intensity", item.name)}
                  className={`p-5 rounded-xl border text-left flex flex-col justify-between transition-all duration-300 ${
                    answers.intensity === item.name
                      ? "bg-gradient-to-br from-amber-950/40 to-stone-900 border-amber-400 text-amber-400 shadow-[0_0_15px_rgba(201,123,118,0.15)]"
                      : "bg-stone-900/50 border-stone-800 text-stone-300 hover:border-amber-400/50 hover:bg-stone-900"
                  }`}
                  id={`intensity-btn-${item.name.toLowerCase()}`}
                >
                  <div>
                    <p className="font-serif text-base text-amber-400/90 font-medium">{item.label}</p>
                    <p className="text-[11px] text-amber-400/60 mt-0.5">{item.name}</p>
                  </div>
                  <p className="text-xs text-stone-400 mt-4 leading-relaxed">{item.desc}</p>
                </button>
              ))}
            </div>
          </div>
        );

      case 3:
        return (
          <div className="space-y-6" id="quiz-step-3">
            <h3 className="text-xl font-serif text-amber-400 tracking-wide text-center">
              What is your aesthetic gender vibration?
            </h3>
            <p className="text-xs text-stone-400 text-center max-w-md mx-auto">
              Luxury transcends boundaries. Select your preferred fragrance orientation.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 max-w-2xl mx-auto">
              {[
                { name: "Men", title: "Masculine Power", desc: "Crisp, robust woods, smoky spices, bold aquatic marine." },
                { name: "Women", title: "Feminine Grace", desc: "Luminous, romantic florals, velvety jasmine, vanilla orchid." },
                { name: "Unisex", title: "Shared Elegance", desc: "Transcendent, balance of agarwood, saffron, amber and royal musk." },
              ].map((item) => (
                <button
                  key={item.name}
                  onClick={() => handleSelect("genderVibe", item.name)}
                  className={`p-5 rounded-xl border text-left flex flex-col justify-between transition-all duration-300 ${
                    answers.genderVibe === item.name
                      ? "bg-gradient-to-br from-amber-950/40 to-stone-900 border-amber-400 text-amber-400 shadow-[0_0_15px_rgba(201,123,118,0.15)]"
                      : "bg-stone-900/50 border-stone-800 text-stone-300 hover:border-amber-400/50 hover:bg-stone-900"
                  }`}
                  id={`gender-btn-${item.name.toLowerCase()}`}
                >
                  <div>
                    <p className="font-serif text-base text-amber-400/90 font-medium">{item.title}</p>
                    <p className="text-[11px] text-amber-400/60 mt-0.5">{item.name}</p>
                  </div>
                  <p className="text-xs text-stone-400 mt-4 leading-relaxed">{item.desc}</p>
                </button>
              ))}
            </div>
          </div>
        );

      case 4:
        return (
          <div className="space-y-6" id="quiz-step-4">
            <h3 className="text-xl font-serif text-amber-400 tracking-wide text-center">
              For what primary occasion is this masterpiece destined?
            </h3>
            <p className="text-xs text-stone-400 text-center max-w-md mx-auto">
              A perfume is an invisible outfit. Let's tailor it to your grandest moments.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-w-xl mx-auto">
              {[
                { id: "royal", label: "Royal Banquets & Gala Dinners", value: "Royal events, evening wear, banquets" },
                { id: "business", label: "Bespoke Boardrooms & High-Profile Business", value: "Executive boardrooms, professional elite" },
                { id: "romantic", label: "Romantic Candlelight Dates & Anniversaries", value: "Romantic dates, dinners, intimate evening" },
                { id: "yacht", label: "Yacht Parties, Sea Clubs & Leisure Travel", value: "Yacht parties, beach clubs, casual luxury" },
              ].map((item) => (
                <button
                  key={item.id}
                  onClick={() => handleSelect("occasion", item.value)}
                  className={`p-4 rounded-xl border text-left transition-all duration-300 ${
                    answers.occasion === item.value
                      ? "bg-gradient-to-br from-amber-950/40 to-stone-900 border-amber-400 text-amber-400 shadow-[0_0_15px_rgba(201,123,118,0.15)]"
                      : "bg-stone-900/50 border-stone-800 text-stone-300 hover:border-amber-400/50 hover:bg-stone-900"
                  }`}
                  id={`occasion-btn-${item.id}`}
                >
                  <p className="font-serif text-sm text-amber-400/90 font-medium">{item.label}</p>
                </button>
              ))}
            </div>
          </div>
        );

      case 5:
        return (
          <div className="space-y-6" id="quiz-step-5">
            <h3 className="text-xl font-serif text-amber-400 tracking-wide text-center">
              What seasonal air matches your present state?
            </h3>
            <p className="text-xs text-stone-400 text-center max-w-md mx-auto">
              Molecular evaporation changes with the elements. Select the seasonal mood.
            </p>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 max-w-xl mx-auto">
              {[
                { name: "Spring", label: "Vernal Awakening", desc: "Fresh dews & rosebuds" },
                { name: "Summer", label: "Marine Radiance", desc: "Salty sea mist & citrus" },
                { name: "Autumn", label: "Golden Decadence", desc: "Saffron spices & warm sands" },
                { name: "Winter", label: "Regal Velvet", desc: "Rich Oud wood & incense smoke" },
              ].map((item) => (
                <button
                  key={item.name}
                  onClick={() => handleSelect("season", item.name)}
                  className={`p-4 rounded-xl border text-center flex flex-col justify-between h-32 transition-all duration-300 ${
                    answers.season === item.name
                      ? "bg-gradient-to-br from-amber-950/40 to-stone-900 border-amber-400 text-amber-400 shadow-[0_0_15px_rgba(201,123,118,0.15)]"
                      : "bg-stone-900/50 border-stone-800 text-stone-300 hover:border-amber-400/50 hover:bg-stone-900"
                  }`}
                  id={`season-btn-${item.name.toLowerCase()}`}
                >
                  <p className="font-serif text-sm text-amber-400/90 font-medium">{item.name}</p>
                  <div className="mt-3">
                    <p className="text-[10px] text-amber-400/60 font-serif">{item.label}</p>
                    <p className="text-[9px] text-stone-500 mt-1">{item.desc}</p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        );

      case 6:
        return (
          <div className="space-y-6" id="quiz-step-6">
            <h3 className="text-xl font-serif text-amber-400 tracking-wide text-center">
              Are there specific ingredients you feel drawn to? (Optional)
            </h3>
            <p className="text-xs text-stone-400 text-center max-w-md mx-auto">
              Our master database will look for exact matching essential oils to tailor your ultimate fragrance.
            </p>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3 max-w-xl mx-auto">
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
                  onClick={() => handleSelect("notesPreference", note)}
                  className={`p-3.5 rounded-xl border text-center transition-all duration-300 ${
                    answers.notesPreference === note
                      ? "bg-gradient-to-br from-amber-950/40 to-stone-900 border-amber-400 text-amber-400 shadow-[0_0_15px_rgba(201,123,118,0.15)]"
                      : "bg-stone-900/50 border-stone-800 text-stone-300 hover:border-amber-400/50 hover:bg-stone-900"
                  }`}
                  id={`note-btn-${note.toLowerCase().replace(/\s+/g, "-")}`}
                >
                  <p className="font-sans text-xs text-stone-200">{note}</p>
                </button>
              ))}
            </div>
            <div className="text-center mt-4">
              <button
                onClick={() => {
                  handleSelect("notesPreference", "");
                  handleSubmit();
                }}
                className="text-stone-500 hover:text-stone-300 text-xs tracking-wider uppercase underline transition-all"
                id="skip-ingredients-btn"
              >
                Skip & Generate Recommendation
              </button>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  const isNextDisabled = () => {
    if (step === 1 && !answers.scentFamily) return true;
    if (step === 2 && !answers.intensity) return true;
    if (step === 3 && !answers.genderVibe) return true;
    if (step === 4 && !answers.occasion) return true;
    if (step === 5 && !answers.season) return true;
    return false;
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#241C18]/95 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-stone-950 border border-amber-400/30 rounded-2xl w-full max-w-4xl p-6 md:p-10 relative shadow-[0_0_50px_rgba(0,0,0,0.8)]">
        
        {/* Absolute header logo */}
        <div className="absolute top-6 left-6 flex items-center space-x-2">
          <span className="font-serif text-xs tracking-widest text-transparent bg-clip-text bg-gradient-to-r from-amber-400 to-amber-200">
            ZAIN SCENT ADVISOR
          </span>
          <Sparkles className="h-3.5 w-3.5 text-amber-400 animate-pulse" />
        </div>

        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-6 right-6 text-stone-500 hover:text-amber-400 transition-colors"
          aria-label="Close Quiz"
          id="close-quiz-btn"
        >
          <span className="text-xs uppercase tracking-widest font-mono">Cancel ✕</span>
        </button>

        {step < 7 && (
          <div className="mb-8 mt-4">
            {/* Step Progress Tracker */}
            <div className="flex items-center justify-between text-[11px] font-mono text-stone-500 uppercase tracking-widest mb-3">
              <span>Olfactory Analysis</span>
              <span>Step {step} of {totalSteps}</span>
            </div>
            <div className="h-[2px] bg-stone-900 w-full rounded-full overflow-hidden">
              <motion.div
                className="h-full bg-gradient-to-r from-[#C97B76] to-[#E8B4A6]"
                initial={{ width: "0%" }}
                animate={{ width: `${(step / totalSteps) * 100}%` }}
                transition={{ duration: 0.3 }}
              />
            </div>
          </div>
        )}

        {/* Loading Screen */}
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20 space-y-6" id="quiz-loading-screen">
            <div className="relative">
              <div className="h-16 w-16 rounded-full border-2 border-stone-800 border-t-amber-400 animate-spin"></div>
              <Sparkles className="h-5 w-5 text-amber-500 absolute inset-0 m-auto animate-pulse" />
            </div>
            <div className="text-center space-y-2 max-w-md">
              <h4 className="font-serif text-lg text-amber-400 tracking-wider">Blending Essential Oils...</h4>
              <p className="text-xs text-stone-400 italic">
                Our AI fragrance expert is consulting the royal Zain archives, analyzing the evaporation rates of pure Cambodian Oud, Damascus Rose, and Saffron to extract your perfect invisible luxury.
              </p>
            </div>
          </div>
        ) : (
          <AnimatePresence mode="wait">
            <motion.div
              key={step}
              initial={{ opacity: 0, x: 15 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -15 }}
              transition={{ duration: 0.3 }}
              className="py-4"
            >
              {step < 7 ? (
                /* QUIZ QUESTION INTERFACE */
                <div className="space-y-10">
                  <div className="min-h-[250px] flex items-center justify-center">
                    {renderQuestion()}
                  </div>

                  {/* Navigation Footer */}
                  <div className="flex items-center justify-between pt-6 border-t border-stone-900">
                    <button
                      onClick={handleBack}
                      disabled={step === 1}
                      className={`flex items-center space-x-1.5 text-xs tracking-wider uppercase transition-colors ${
                        step === 1 ? "text-stone-700 cursor-not-allowed" : "text-stone-400 hover:text-amber-400"
                      }`}
                      id="quiz-back-btn"
                    >
                      <ArrowLeft className="h-3 w-3" />
                      <span>Back</span>
                    </button>

                    <button
                      onClick={handleNext}
                      disabled={isNextDisabled()}
                      className={`px-6 py-2.5 rounded-full text-xs font-semibold tracking-widest uppercase flex items-center space-x-2 transition-all ${
                        isNextDisabled()
                          ? "bg-stone-900 text-stone-500 cursor-not-allowed border border-stone-800"
                          : "bg-gradient-to-r from-[#C97B76] to-[#E8B4A6] text-[#2A231B] shadow-[0_4px_15px_rgba(201,123,118,0.3)] hover:brightness-110"
                      }`}
                      id="quiz-next-btn"
                    >
                      <span>{step === totalSteps ? "Generate Match" : "Continue"}</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ) : (
                /* QUIZ RESULT INTERFACE */
                <div className="space-y-8" id="quiz-result-screen">
                  <div className="text-center space-y-2">
                    <div className="inline-flex items-center space-x-1.5 bg-amber-950/40 border border-amber-400/40 px-3 py-1 rounded-full text-[10px] uppercase tracking-widest text-amber-500">
                      <span>{result?.aiRecommended ? "Gemini AI Personalized Recommendation" : "Master Perfumer Analysis Match"}</span>
                      <Sparkles className="h-3 w-3" />
                    </div>
                    <h2 className="text-3xl font-serif text-transparent bg-clip-text bg-gradient-to-r from-[#C97B76] via-[#E8B4A6] to-[#B76E79] tracking-wide">
                      Your Signature Scent Found
                    </h2>
                    <p className="text-xs text-stone-400 italic">
                      "A luxurious scent is the signature of your soul."
                    </p>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                    
                    {/* Visual Bottle Render */}
                    <div className="lg:col-span-5 flex justify-center">
                      <div className="relative group w-64 h-80 bg-stone-950 border border-amber-400/20 rounded-2xl p-6 flex flex-col justify-between items-center overflow-hidden shadow-2xl">
                        {/* Golden backdrop glow */}
                        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-36 w-36 rounded-full bg-amber-500/10 blur-[40px]" />
                        
                        {/* Premium Bottle Mockup Representation */}
                        <div className="relative z-10 w-full flex-1 flex items-center justify-center py-2">
                          <PerfumeBottle perfumeId={recommendedPerfume?.id || "royal-oud"} name={recommendedPerfume?.name || "Royal Oud"} collection={recommendedPerfume?.collection || ""} />
                        </div>

                        {/* Product Meta */}
                        <div className="relative z-10 text-center mt-3">
                          <h4 className="font-serif text-lg text-amber-400">{recommendedPerfume?.name}</h4>
                          <p className="text-[10px] text-stone-500 uppercase tracking-widest">{recommendedPerfume?.collection}</p>
                          <div className="flex items-center justify-center space-x-1 mt-1">
                            <span className="text-amber-400 text-xs">{recommendedPerfume?.lasting.split(" ")[0]}</span>
                            <span className="text-[10px] text-amber-100/70">{recommendedPerfume?.lastingText}</span>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Scent Description & Formulation */}
                    <div className="lg:col-span-7 space-y-6">
                      <div className="bg-stone-900/40 border border-stone-800 rounded-xl p-5 md:p-6 space-y-4">
                        <p className="text-stone-300 text-sm leading-relaxed italic font-light">
                          "{result?.explanation}"
                        </p>
                        
                        <div className="border-t border-stone-800 pt-4 grid grid-cols-2 gap-4 text-xs">
                          <div>
                            <span className="text-stone-500 block font-mono uppercase text-[9px] tracking-wider">Aroma Notes</span>
                            <span className="text-stone-300 font-serif">{recommendedPerfume?.notes.top.split(",")[0]}, {recommendedPerfume?.notes.middle.split(",")[0]}, {recommendedPerfume?.notes.Base.split(",")[0]}</span>
                          </div>
                          <div>
                            <span className="text-stone-500 block font-mono uppercase text-[9px] tracking-wider">Vibe Profile</span>
                            <span className="text-stone-300">{recommendedPerfume?.vibe.split(",")[0]}</span>
                          </div>
                        </div>
                      </div>

                      {/* Backup suggestions */}
                      {backupPerfume && (
                        <div className="bg-stone-950/60 border border-stone-900/60 rounded-xl p-4 flex items-start space-x-4">
                          <div className="h-10 w-10 rounded border border-stone-800 bg-stone-900 flex items-center justify-center font-serif text-amber-400 font-bold text-sm">
                            II
                          </div>
                          <div className="flex-1 space-y-1">
                            <h5 className="font-serif text-xs text-amber-400 font-medium">Alternative Luxury: {backupPerfume.name}</h5>
                            <p className="text-[11px] text-stone-400 leading-relaxed font-light">
                              {result?.backupExplanation}
                            </p>
                          </div>
                        </div>
                      )}

                      {/* Action buttons */}
                      <div className="flex flex-col sm:flex-row gap-3 pt-2">
                        {recommendedPerfume && (
                          <>
                            <button
                              onClick={() => {
                                onAddToCart(recommendedPerfume, recommendedPerfume.sizes[0].size);
                                onClose();
                              }}
                              className="flex-1 bg-gradient-to-r from-[#C97B76] to-[#E8B4A6] text-[#2A231B] font-bold text-xs uppercase tracking-widest py-3 px-6 rounded-full flex items-center justify-center space-x-2 shadow-[0_4px_15px_rgba(201,123,118,0.3)] hover:brightness-115 transition-all"
                              id="quiz-buy-recommended-btn"
                            >
                              <ShoppingBag className="h-3.5 w-3.5" />
                              <span>Add Recommended Size to Cart (${recommendedPerfume.sizes[0].price})</span>
                            </button>

                            <button
                              onClick={() => onViewProduct(recommendedPerfume)}
                              className="bg-stone-900 hover:bg-stone-800 text-amber-400 border border-amber-400/30 font-semibold text-xs uppercase tracking-widest py-3 px-6 rounded-full transition-all"
                              id="quiz-view-recommended-btn"
                            >
                              Compare Bottle Sizes
                            </button>
                          </>
                        )}
                      </div>

                      {/* Profile Sync */}
                      <div className="flex items-center justify-between pt-4 border-t border-stone-900 text-xs">
                        {currentUser ? (
                          <button
                            onClick={handleSaveToProfile}
                            disabled={savedToProfile}
                            className={`flex items-center space-x-2 uppercase tracking-wider text-[11px] font-mono transition-colors ${
                              savedToProfile ? "text-green-400 cursor-default" : "text-amber-400 hover:text-amber-500"
                            }`}
                            id="quiz-sync-profile-btn"
                          >
                            {savedToProfile ? (
                              <>
                                <Check className="h-3.5 w-3.5" />
                                <span>Preferences Synced Across Devices</span>
                              </>
                            ) : (
                              <>
                                <RotateCcw className="h-3.5 w-3.5 animate-spin-slow" />
                                <span>Save Scent Profile to Registered ID</span>
                              </>
                            )}
                          </button>
                        ) : (
                          <span className="text-stone-500 italic">
                            Register/Login to save this Scent Profile across your devices.
                          </span>
                        )}

                        <button
                          onClick={handleReset}
                          className="text-stone-400 hover:text-amber-400 flex items-center space-x-1.5 uppercase tracking-wider font-mono text-[11px]"
                          id="quiz-retake-btn"
                        >
                          <RotateCcw className="h-3 w-3" />
                          <span>Retake Quiz</span>
                        </button>
                      </div>

                    </div>

                  </div>
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        )}
      </div>
    </div>
  );
}
