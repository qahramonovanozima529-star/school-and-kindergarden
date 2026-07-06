import { useState, useEffect, useRef } from "react";
import Head from "next/head";
import Image from "next/image";
import {
  Shield,
  Sparkles,
  Star,
  Users,
  CheckCircle,
  Search,
  Moon,
  Sun,
  MapPin,
  Scale,
  Heart,
  ArrowRight,
  Eye,
  Phone,
  Mail,
  Award,
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  X,
  HeartHandshake,
  Volume2,
  Cpu,
  Trophy,
  Music,
  Languages,
  Bus,
  DollarSign,
  Activity,
  FileText,
  Camera,
  Utensils,
  Menu,
  Check
} from "lucide-react";
import { institutions as seedInsts, reviews as seedRevs, districts, featuresList } from "../data/mockData";
import { db } from "../data/db";



// Icon mapper for features list
const iconMap = {
  ShieldCheck: Shield,
  Sparkles: Sparkles,
  MessageSquareHeart: Heart,
  Activity: Activity,
  AlertTriangle: AlertCircle,
  Scale: Scale,
  MapPin: MapPin,
  Camera: Camera,
  DollarSign: DollarSign,
  Bus: Bus,
  HeartHandshake: HeartHandshake,
  Volume2: Volume2,
  Cpu: Cpu,
  Trophy: Trophy,
  Music: Music,
  Languages: Languages
};

// Animated Stat Counter Component
function StatCounter({ target, suffix = "" }) {
  const [count, setCount] = useState(0);

  useEffect(() => {
    let start = 0;
    const end = parseInt(target.replace(/\D/g, ""), 10);
    if (start === end) return;

    const duration = 1500;
    const increment = end / (duration / 16);
    
    const timer = setInterval(() => {
      start += increment;
      if (start >= end) {
        clearInterval(timer);
        setCount(end);
      } else {
        setCount(Math.floor(start));
      }
    }, 16);

    return () => clearInterval(timer);
  }, [target]);

  return (
    <span>
      {count.toLocaleString()}
      {suffix}
    </span>
  );
}

export default function Home() {
  // Theme state
  const [darkMode, setDarkMode] = useState(false);

  // Database states
  const [institutions, setInstitutions] = useState(seedInsts);
  const [reviews, setReviews] = useState(seedRevs);
  const [currentUser, setCurrentUser] = useState(null);

  // Search & Filter state
  const [searchTab, setSearchTab] = useState("kindergarten"); // 'kindergarten' | 'school'
  const [filterDistrict, setFilterDistrict] = useState("");
  const [filterPrice, setFilterPrice] = useState("");
  const [filterLanguage, setFilterLanguage] = useState("");
  const [filterAge, setFilterAge] = useState("");
  const [searchQuery, setSearchQuery] = useState("");

  // Auth Modal State
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [authTab, setAuthTab] = useState("signin"); // "signin" | "signup"
  const [authName, setAuthName] = useState("");
  const [authEmail, setAuthEmail] = useState("");
  const [authPassword, setAuthPassword] = useState("");
  const [authRole, setAuthRole] = useState("parent"); // "parent" | "admin"
  const [authError, setAuthError] = useState("");
  const [authSuccess, setAuthSuccess] = useState("");

  // Review Input State
  const [reviewText, setReviewText] = useState("");
  const [reviewRating, setReviewRating] = useState(5);

  // Favorites state
  const [favorites, setFavorites] = useState([]);

  // Comparison state
  const [comparedIds, setComparedIds] = useState([]);
  const [isCompareOpen, setIsCompareOpen] = useState(false);

  // AI Quiz state
  const [quizStep, setQuizStep] = useState(-1); // -1: Not started, 0-3: Questions, 4: Result
  const [quizAnswers, setQuizAnswers] = useState({
    age: "",
    language: "",
    budget: "",
    priority: ""
  });
  const [aiRecommendation, setAiRecommendation] = useState(null);
  const [quizConfetti, setQuizConfetti] = useState([]);

  // Reviews Slider state
  const [reviewIndex, setReviewIndex] = useState(0);

  // Mobile menu open
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Alert state
  const [alertOpen, setAlertOpen] = useState(false);
  const [alertText, setAlertText] = useState("");

  // Newsletter state
  const [email, setEmail] = useState("");
  const [newsletterSubscribed, setNewsletterSubscribed] = useState(false);

  // Interactive details modal
  const [selectedInstForModal, setSelectedInstForModal] = useState(null);

  // Map hover/click state
  const [hoveredMapPin, setHoveredMapPin] = useState(null);

  // Initialize Theme and LocalStorage on Mount
  useEffect(() => {
    // Seed and get data from LocalStorage DB
    setInstitutions(db.getInstitutions());
    setReviews(db.getReviews());
    setCurrentUser(db.getCurrentUser());

    const savedTheme = localStorage.getItem("theme");
    if (savedTheme === "dark") {
      setDarkMode(true);
      document.documentElement.classList.add("dark");
    } else {
      setDarkMode(false);
      document.documentElement.classList.remove("dark");
    }

    const savedFavs = localStorage.getItem("favorites");
    if (savedFavs) {
      try {
        setFavorites(JSON.parse(savedFavs));
      } catch (e) {
        console.error(e);
      }
    }
  }, []);

  const toggleTheme = () => {
    if (darkMode) {
      document.documentElement.classList.remove("dark");
      localStorage.setItem("theme", "light");
      setDarkMode(false);
    } else {
      document.documentElement.classList.add("dark");
      localStorage.setItem("theme", "dark");
      setDarkMode(true);
    }
  };

  // Toggle favorite
  const toggleFavorite = (id) => {
    let updated;
    if (favorites.includes(id)) {
      updated = favorites.filter((favId) => favId !== id);
    } else {
      updated = [...favorites, id];
    }
    setFavorites(updated);
    localStorage.setItem("favorites", JSON.stringify(updated));
  };

  // Toggle compare
  const toggleCompare = (id) => {
    if (comparedIds.includes(id)) {
      setComparedIds(comparedIds.filter((cid) => cid !== id));
    } else {
      if (comparedIds.length >= 3) {
        triggerAlert("You can compare up to 3 institutions at once.");
        return;
      }
      setComparedIds([...comparedIds, id]);
    }
  };

  const triggerAlert = (text) => {
    setAlertText(text);
    setAlertOpen(true);
    setTimeout(() => setAlertOpen(false), 3000);
  };

  // Handle Quick Chip click
  const handleDistrictChip = (distName) => {
    if (filterDistrict === distName) {
      setFilterDistrict("");
    } else {
      setFilterDistrict(distName);
    }
  };

  // Filter Logic
  const filteredInstitutions = institutions.filter((inst) => {
    // Tab type filter
    if (inst.type !== searchTab) return false;

    // District filter
    if (filterDistrict && inst.district !== filterDistrict) return false;

    // Language filter
    if (filterLanguage && !inst.languages.includes(filterLanguage)) return false;

    // Price filter
    if (filterPrice) {
      if (filterPrice === "under-3m" && inst.price > 3000000) return false;
      if (filterPrice === "3m-6m" && (inst.price < 3000000 || inst.price > 6000000)) return false;
      if (filterPrice === "above-6m" && inst.price < 6000000) return false;
    }

    // Age filter
    if (filterAge) {
      const selectedAge = parseInt(filterAge, 10);
      if (selectedAge < inst.ageMin || selectedAge > inst.ageMax) return false;
    }

    // Search query filter
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      return (
        inst.name.toLowerCase().includes(q) ||
        inst.district.toLowerCase().includes(q) ||
        inst.description.toLowerCase().includes(q)
      );
    }

    return true;
  });

  // Reset Filters
  const resetFilters = () => {
    setFilterDistrict("");
    setFilterPrice("");
    setFilterLanguage("");
    setFilterAge("");
    setSearchQuery("");
  };

  // AI quiz questionnaire steps
  const quizQuestions = [
    {
      id: "age",
      question: "How old is your child?",
      options: [
        { label: "Toddler (2 - 4 years)", value: "3", type: "kindergarten" },
        { label: "Preschooler (5 - 6 years)", value: "5", type: "kindergarten" },
        { label: "Primary Schooler (6 - 10 years)", value: "8", type: "school" },
        { label: "Secondary / Teen (11+ years)", value: "14", type: "school" }
      ]
    },
    {
      id: "language",
      question: "What language of instruction do you prefer?",
      options: [
        { label: "English Taught Program", value: "English" },
        { label: "Russian Taught Program", value: "Russian" },
        { label: "Uzbek Taught Program", value: "Uzbek" },
        { label: "Bilingual / Multi-language", value: "Multi" }
      ]
    },
    {
      id: "budget",
      question: "What is your budget ceiling per month?",
      options: [
        { label: "Under 3M UZS", value: "under-3m" },
        { label: "3M - 5M UZS", value: "3m-6m" },
        { label: "5M - 8M UZS", value: "5m-8m" },
        { label: "Premium / Unlimited", value: "premium" }
      ]
    },
    {
      id: "priority",
      question: "Which facility is most critical for your family?",
      options: [
        { label: "Premium Safety & 24/7 Live Cameras", value: "Safety" },
        { label: "Advanced Robotics & STEM Labs", value: "Robotics" },
        { label: "Doctor & On-Site Child Psychologist", value: "Psychologist" },
        { label: "Trackable Door-to-Door School Bus", value: "Transportation" }
      ]
    }
  ];

  const handleQuizAnswer = (key, val, additional = {}) => {
    const updatedAnswers = { ...quizAnswers, [key]: val };
    setQuizAnswers(updatedAnswers);

    // If step 0 (age selection), automatically adjust searchTab
    if (key === "age" && additional.type) {
      setSearchTab(additional.type);
    }

    if (quizStep < quizQuestions.length - 1) {
      setQuizStep(quizStep + 1);
    } else {
      // Calculate recommendation
      computeRecommendation(updatedAnswers);
    }
  };

  const computeRecommendation = (answers) => {
    // Scoring logic
    let bestScore = -1;
    let match = null;

    institutions.forEach((inst) => {
      let score = 0;

      // Filter by type matching the selected age group
      const targetType = (answers.age === "3" || answers.age === "5") ? "kindergarten" : "school";
      if (inst.type !== targetType) return;

      // Primary Language Match
      if (answers.language === "Multi") {
        score += inst.languages.length >= 2 ? 3 : 1;
      } else if (inst.languages.includes(answers.language)) {
        score += 3;
      }

      // Budget Match
      if (answers.budget === "under-3m" && inst.price <= 3000000) score += 3;
      else if (answers.budget === "3m-6m" && inst.price > 3000000 && inst.price <= 6000000) score += 3;
      else if (answers.budget === "5m-8m" && inst.price > 5000000 && inst.price <= 9000000) score += 3;
      else if (answers.budget === "premium" && inst.price >= 8000000) score += 3;
      else {
        // partial points for being close
        const diff = Math.abs(inst.price - 5000000);
        if (diff < 3000000) score += 1;
      }

      // Priority Feature Match
      if (answers.priority === "Safety" && inst.safetyScore >= 97) score += 4;
      if (answers.priority === "Robotics" && inst.features.includes("Robotics")) score += 4;
      if (answers.priority === "Psychologist" && inst.features.includes("Psychologist")) score += 4;
      if (answers.priority === "Transportation" && inst.features.includes("Transportation")) score += 4;

      if (score > bestScore) {
        bestScore = score;
        match = inst;
      }
    });

    setAiRecommendation(match || institutions[0]);
    setQuizStep(4); // Final screen

    // Trigger visual confetti effect
    const confettiElements = Array.from({ length: 40 }).map((_, i) => ({
      id: i,
      left: Math.random() * 100,
      delay: Math.random() * 1.5,
      size: Math.random() * 8 + 6,
      color: ["#5B5FEF", "#7C4DFF", "#22C55E", "#F59E0B", "#EF4444"][Math.floor(Math.random() * 5)]
    }));
    setQuizConfetti(confettiElements);
  };

  const restartQuiz = () => {
    setQuizAnswers({ age: "", language: "", budget: "", priority: "" });
    setAiRecommendation(null);
    setQuizConfetti([]);
    setQuizStep(0);
  };

  // Carousel actions
  const prevReview = () => {
    setReviewIndex((prev) => (prev === 0 ? reviews.length - 1 : prev - 1));
  };

  const nextReview = () => {
    setReviewIndex((prev) => (prev === reviews.length - 1 ? 0 : prev + 1));
  };

  // Newsletter sign-up
  const handleNewsletter = (e) => {
    e.preventDefault();
    if (!email) return;
    setNewsletterSubscribed(true);
    triggerAlert("Thank you for subscribing to EduSafe updates!");
  };

  // Map coordinates mapping for our animated pin system
  const mapPins = [
    { id: "inst-1", name: "Safe Steps Academy", x: "72%", y: "42%", type: "kindergarten" },
    { id: "inst-2", name: "Elite Science School", x: "32%", y: "25%", type: "school" },
    { id: "inst-3", name: "Golden Buds Eco-Garden", x: "85%", y: "60%", type: "kindergarten" },
    { id: "inst-4", name: "Westminster Academy", x: "50%", y: "55%", type: "school" },
    { id: "inst-5", name: "Chilonzor Smart Kids", x: "20%", y: "70%", type: "kindergarten" },
    { id: "inst-6", name: "Alisher Navoiy Legacy", x: "38%", y: "52%", type: "school" },
    { id: "inst-7", name: "Creative Kids Hub", x: "42%", y: "45%", type: "kindergarten" },
    { id: "inst-8", name: "Cambridge Prep School", x: "28%", y: "35%", type: "school" }
  ];

  return (
    <>
      <Head>
        <title>EduSafe Uzbekistan — Safe & Verified Kindergartens & Schools</title>
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
      </Head>

      {/* Main Container */}
      <div className="min-h-screen bg-bg-light dark:bg-bg-dark transition-colors duration-300 font-sans antialiased bg-gradient-mesh">
        
        {/* Floating Custom Alerts */}
        {alertOpen && (
          <div className="fixed top-24 left-1/2 transform -translate-x-1/2 z-50 glass-panel dark:glass-panel bg-white/95 dark:bg-card-dark/95 border border-primary/20 rounded-2xl py-3 px-6 shadow-2xl flex items-center gap-3 animate-bounce">
            <AlertCircle className="w-5 h-5 text-primary" />
            <p className="text-sm font-semibold text-text-light dark:text-text-dark">{alertText}</p>
          </div>
        )}

        {/* 1. Glassmorphic Navigation Bar */}
        <nav className="glass-nav sticky top-0 z-40 w-full transition-all duration-300">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between h-20">
              {/* Left Logo */}
              <div className="flex items-center gap-3 flex-shrink-0 cursor-pointer" onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}>
                <div className="relative flex items-center justify-center w-11 h-11 rounded-xl bg-gradient-premium shadow-md">
                  <Shield className="w-6 h-6 text-white" />
                  {/* Silhouette inside shield */}
                  <span className="absolute bottom-2.5 w-1.5 h-1.5 bg-white rounded-full"></span>
                </div>
                <span className="text-xl font-bold tracking-tight text-text-light dark:text-text-dark">
                  EduSafe<span className="text-primary">.uz</span>
                </span>
              </div>

              {/* Center Menu Links (Desktop) */}
              <div className="hidden lg:flex items-center gap-6 xl:gap-8">
                <a href="#hero" className="text-sm font-medium text-muted-light dark:text-muted-dark hover:text-primary dark:hover:text-white transition-colors">Home</a>
                <a href="#search" className="text-sm font-medium text-muted-light dark:text-muted-dark hover:text-primary dark:hover:text-white transition-colors" onClick={() => setSearchTab("kindergarten")}>Kindergartens</a>
                <a href="#search" className="text-sm font-medium text-muted-light dark:text-muted-dark hover:text-primary dark:hover:text-white transition-colors" onClick={() => setSearchTab("school")}>Schools</a>
                <a href="#districts" className="text-sm font-medium text-muted-light dark:text-muted-dark hover:text-primary dark:hover:text-white transition-colors">Districts</a>
                <a href="#ai-recommendation" className="text-sm font-medium text-muted-light dark:text-muted-dark hover:text-primary dark:hover:text-white transition-colors flex items-center gap-1">
                  <Sparkles className="w-3.5 h-3.5 text-secondary animate-pulse" /> AI Rec
                </a>
                <a href="#features" className="text-sm font-medium text-muted-light dark:text-muted-dark hover:text-primary dark:hover:text-white transition-colors">Compare</a>
                <a href="#reviews" className="text-sm font-medium text-muted-light dark:text-muted-dark hover:text-primary dark:hover:text-white transition-colors">Reviews</a>
                <a href="#safety" className="text-sm font-medium text-muted-light dark:text-muted-dark hover:text-primary dark:hover:text-white transition-colors">Safety Code</a>
              </div>

              {/* Right Menu Controls */}
              <div className="hidden md:flex items-center gap-4">
                {/* Search Trigger */}
                <a href="#search" className="p-2.5 rounded-full hover:bg-black/5 dark:hover:bg-white/5 text-muted-light dark:text-muted-dark hover:text-text-light dark:hover:text-text-dark transition-colors">
                  <Search className="w-5 h-5" />
                </a>

                {/* Theme Switcher */}
                <button
                  onClick={toggleTheme}
                  className="p-2.5 rounded-full hover:bg-black/5 dark:hover:bg-white/5 text-muted-light dark:text-muted-dark hover:text-text-light dark:hover:text-text-dark transition-all duration-300"
                  aria-label="Toggle theme"
                >
                  {darkMode ? <Sun className="w-5 h-5 text-warning" /> : <Moon className="w-5 h-5" />}
                </button>

                {/* Action Buttons */}
                {currentUser ? (
                  <div className="flex items-center gap-3">
                    <span className="text-xs font-bold text-primary">
                      Salom, {currentUser.name.split(" ")[0]}
                    </span>
                    {currentUser.role === "admin" && (
                      <a
                        href="/admin"
                        className="text-xs font-bold px-3 py-2 rounded-xl bg-secondary/10 text-secondary hover:bg-secondary/20 transition-all"
                      >
                        Admin Panel
                      </a>
                    )}
                    <button
                      onClick={() => {
                        db.logout();
                        setCurrentUser(null);
                        triggerAlert("Logged out successfully.");
                      }}
                      className="text-xs font-semibold px-3 py-2 rounded-xl border border-danger/25 text-danger hover:bg-danger/5 transition-all"
                    >
                      Logout
                    </button>
                  </div>
                ) : (
                  <>
                    <button 
                      onClick={() => { setAuthTab("signin"); setIsAuthOpen(true); }}
                      className="text-sm font-semibold px-4 py-2.5 rounded-xl text-text-light dark:text-text-dark hover:bg-black/5 dark:hover:bg-white/5 transition-colors"
                    >
                      Log In
                    </button>
                    <button 
                      onClick={() => { setAuthTab("signup"); setIsAuthOpen(true); }}
                      className="text-sm font-semibold px-5 py-2.5 rounded-xl bg-primary hover:bg-primary/95 hover:shadow-lg hover:shadow-primary/20 text-white transition-all duration-200"
                    >
                      Sign Up
                    </button>
                  </>
                )}
              </div>

              {/* Hamburger Button (Mobile) */}
              <div className="flex items-center gap-3 lg:hidden">
                <button
                  onClick={toggleTheme}
                  className="p-2.5 rounded-full hover:bg-black/5 dark:hover:bg-white/5 text-muted-light dark:text-muted-dark"
                >
                  {darkMode ? <Sun className="w-5 h-5 text-warning" /> : <Moon className="w-5 h-5" />}
                </button>
                <button
                  onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                  className="p-2.5 rounded-xl bg-black/5 dark:bg-white/5 text-text-light dark:text-text-dark hover:text-primary transition-colors"
                >
                  <Menu className="w-6 h-6" />
                </button>
              </div>
            </div>
          </div>

          {/* Mobile Dropdown Menu */}
          {mobileMenuOpen && (
            <div className="lg:hidden glass-panel border-t border-border-light dark:border-border-dark animate-fade-in py-4 px-6 flex flex-col gap-4">
              <a href="#hero" onClick={() => setMobileMenuOpen(false)} className="text-base font-semibold py-1">Home</a>
              <a href="#search" onClick={() => { setSearchTab("kindergarten"); setMobileMenuOpen(false); }} className="text-base font-semibold py-1">Kindergartens</a>
              <a href="#search" onClick={() => { setSearchTab("school"); setMobileMenuOpen(false); }} className="text-base font-semibold py-1">Schools</a>
              <a href="#districts" onClick={() => setMobileMenuOpen(false)} className="text-base font-semibold py-1">Districts</a>
              <a href="#ai-recommendation" onClick={() => setMobileMenuOpen(false)} className="text-base font-semibold py-1 text-secondary">AI Recommendation</a>
              <a href="#reviews" onClick={() => setMobileMenuOpen(false)} className="text-base font-semibold py-1">Reviews</a>
              <a href="#safety" onClick={() => setMobileMenuOpen(false)} className="text-base font-semibold py-1">Safety Code</a>
              <div className="flex flex-col gap-2 pt-3 border-t border-border-light dark:border-border-dark">
                {currentUser ? (
                  <>
                    <span className="text-xs font-bold text-primary py-1">
                      Salom, {currentUser.name}
                    </span>
                    {currentUser.role === "admin" && (
                      <a
                        href="/admin"
                        onClick={() => setMobileMenuOpen(false)}
                        className="w-full py-2.5 rounded-xl bg-secondary/15 text-secondary text-center font-bold text-xs"
                      >
                        Go to Admin Panel
                      </a>
                    )}
                    <button
                      onClick={() => {
                        setMobileMenuOpen(false);
                        db.logout();
                        setCurrentUser(null);
                        triggerAlert("Logged out successfully.");
                      }}
                      className="w-full py-2.5 rounded-xl border border-danger/30 text-danger text-center font-bold text-xs"
                    >
                      Logout
                    </button>
                  </>
                ) : (
                  <div className="flex gap-4">
                    <button 
                      onClick={() => { setMobileMenuOpen(false); setAuthTab("signin"); setIsAuthOpen(true); }} 
                      className="w-1/2 py-3 rounded-xl border border-border-light dark:border-border-dark text-center font-semibold text-sm"
                    >
                      Log In
                    </button>
                    <button 
                      onClick={() => { setMobileMenuOpen(false); setAuthTab("signup"); setIsAuthOpen(true); }} 
                      className="w-1/2 py-3 rounded-xl bg-primary text-white text-center font-semibold text-sm"
                    >
                      Sign Up
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}
        </nav>

        {/* 2. Hero Section */}
        <section id="hero" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 md:pt-20 pb-20 overflow-visible">
          <div className="grid lg:grid-cols-12 gap-12 lg:gap-8 items-center">
            
            {/* Left Headline Columns */}
            <div className="lg:col-span-7 space-y-8 text-center lg:text-left">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-primary/10 dark:bg-primary/20 text-primary dark:text-primary text-xs sm:text-sm font-semibold tracking-wide">
                <Award className="w-4 h-4" />
                Uzbekistan's First Verified Education Trust Platform
              </div>
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold leading-[1.1] tracking-tight">
                Find the <span className="text-gradient">safest</span> kindergarten or school for your child.
              </h1>
              <p className="text-lg text-muted-light dark:text-muted-dark max-w-xl mx-auto lg:mx-0 font-normal leading-relaxed">
                Parents in Uzbekistan cannot confidently choose educational institutions because information is scattered and trust is low. EduSafe solves this with unified verification, verified parent reviews, and active safety scoring.
              </p>
              
              {/* Call to Actions */}
              <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4">
                <a 
                  href="#search" 
                  className="w-full sm:w-auto text-center px-8 py-4 rounded-2xl bg-primary hover:bg-primary/95 text-white font-bold transition-all shadow-lg hover:shadow-primary/25 hover:-translate-y-0.5 flex items-center justify-center gap-2"
                >
                  Search Institutions <ArrowRight className="w-5 h-5" />
                </a>
                <a 
                  href="#ai-recommendation" 
                  className="w-full sm:w-auto text-center px-8 py-4 rounded-2xl glass-panel dark:glass-panel text-text-light dark:text-text-dark font-bold hover:bg-black/5 dark:hover:bg-white/5 transition-all flex items-center justify-center gap-2"
                >
                  <Sparkles className="w-5 h-5 text-secondary animate-pulse" /> Try AI Finder
                </a>
              </div>
            </div>

            {/* Right Media Columns (Interactive Map and Photo Collage) */}
            <div className="lg:col-span-5 relative w-full aspect-square md:aspect-auto md:h-[480px] lg:h-[520px] rounded-3xl overflow-visible">
              
              {/* Main Vectorized Map with Pulsing Dots */}
              <div className="w-full h-full relative rounded-3xl overflow-hidden shadow-2xl border border-border-light dark:border-border-dark glass-panel">
                <Image
                  src="/tashkent_map.png"
                  alt="Tashkent EduSafe Interactive Map"
                  fill
                  style={{ objectFit: "cover" }}
                  className="opacity-90 dark:opacity-80 transition-opacity"
                  priority
                />
                
                {/* Floating Map Pin Anchors */}
                {mapPins.map((pin) => (
                  <div
                    key={pin.id}
                    className="absolute cursor-pointer group"
                    style={{ left: pin.x, top: pin.y }}
                    onMouseEnter={() => setHoveredMapPin(pin.id)}
                    onMouseLeave={() => setHoveredMapPin(null)}
                    onClick={() => {
                      const matched = institutions.find(i => i.id === pin.id);
                      if (matched) {
                        setSelectedInstForModal(matched);
                      }
                    }}
                  >
                    {/* Ring Pulse animation */}
                    <span className={`absolute -left-3 -top-3 w-8 h-8 rounded-full bg-primary/20 dark:bg-primary/30 border border-primary/50 animate-ping pointer-events-none ${hoveredMapPin === pin.id ? "scale-150 duration-700" : ""}`}></span>
                    <div className={`relative flex items-center justify-center w-6.5 h-6.5 rounded-full shadow-lg border transition-all duration-300 ${
                      hoveredMapPin === pin.id 
                      ? "scale-125 bg-secondary border-white text-white" 
                      : pin.type === "kindergarten" 
                        ? "bg-accent border-white text-white" 
                        : "bg-primary border-white text-white"
                    }`}>
                      <Shield className="w-3.5 h-3.5" />
                    </div>

                    {/* Pop-up dynamic label */}
                    <div className={`absolute bottom-8 left-1/2 transform -translate-x-1/2 glass-panel py-2 px-3 rounded-xl border border-primary/10 shadow-2xl whitespace-nowrap transition-all duration-200 pointer-events-none ${
                      hoveredMapPin === pin.id ? "opacity-100 translate-y-0" : "opacity-0 translate-y-2"
                    }`}>
                      <p className="text-xs font-bold text-text-light dark:text-text-dark flex items-center gap-1.5">
                        <CheckCircle className="w-3.5 h-3.5 text-accent fill-accent/10" />
                        {pin.name}
                      </p>
                      <span className="text-[10px] text-muted-light dark:text-muted-dark">Click to inspect safety score</span>
                    </div>
                  </div>
                ))}

                {/* Custom Map UI Card */}
                <div className="absolute top-4 left-4 glass-panel py-2 px-3.5 rounded-xl border border-white/40 dark:border-white/5 flex items-center gap-2">
                  <div className="w-2.5 h-2.5 rounded-full bg-accent animate-pulse"></div>
                  <span className="text-[11px] font-semibold text-text-light dark:text-text-dark">Live Safety Status (Tashkent)</span>
                </div>
              </div>

              {/* Floating UI Badges around the map */}
              
              {/* Card 1: Verified badge */}
              <div className="absolute -top-6 -left-6 glass-panel py-3.5 px-4.5 rounded-2xl border border-white/50 dark:border-white/10 shadow-xl flex items-center gap-3 animate-float pointer-events-none">
                <div className="w-10 h-10 rounded-xl bg-accent/15 flex items-center justify-center">
                  <CheckCircle className="w-5.5 h-5.5 text-accent" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-text-light dark:text-text-dark">Verified Badge</h4>
                  <p className="text-[11px] text-muted-light dark:text-muted-dark">100% On-Site Checked</p>
                </div>
              </div>

              {/* Card 2: Rating */}
              <div className="absolute -bottom-6 -right-4 glass-panel py-3.5 px-4.5 rounded-2xl border border-white/50 dark:border-white/10 shadow-xl flex items-center gap-3 animate-float-delayed pointer-events-none">
                <div className="w-10 h-10 rounded-xl bg-warning/15 flex items-center justify-center">
                  <Star className="w-5.5 h-5.5 text-warning fill-warning" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-text-light dark:text-text-dark">4.9 Parent Rating</h4>
                  <p className="text-[11px] text-muted-light dark:text-muted-dark">Verified feedback system</p>
                </div>
              </div>

              {/* Card 3: Safety shield */}
              <div className="absolute top-1/4 -right-10 glass-panel py-3.5 px-4.5 rounded-2xl border border-white/50 dark:border-white/10 shadow-xl flex items-center gap-3 animate-float pointer-events-none">
                <div className="w-10 h-10 rounded-xl bg-primary/15 flex items-center justify-center">
                  <Shield className="w-5.5 h-5.5 text-primary" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-text-light dark:text-text-dark">Live surveillance HD</h4>
                  <p className="text-[11px] text-muted-light dark:text-muted-dark">Parent camera portal</p>
                </div>
              </div>

            </div>
          </div>
        </section>

        {/* 3. Smart Search & Filter Section */}
        <section id="search" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 scroll-mt-24">
          
          {/* Main Search Panel container */}
          <div className="glass-panel rounded-3xl border border-white/40 dark:border-white/5 p-6 sm:p-8 shadow-2xl relative z-10">
            
            {/* Header Tabs */}
            <div className="flex flex-col sm:flex-row justify-between items-center gap-6 border-b border-border-light dark:border-border-dark pb-6 mb-8">
              
              {/* Type Switcher tabs */}
              <div className="flex bg-black/5 dark:bg-white/5 p-1 rounded-2xl">
                <button
                  onClick={() => { setSearchTab("kindergarten"); resetFilters(); }}
                  className={`px-6 py-3 rounded-xl font-bold text-sm transition-all duration-200 ${
                    searchTab === "kindergarten" 
                    ? "bg-white dark:bg-card-dark text-primary shadow-sm" 
                    : "text-muted-light dark:text-muted-dark hover:text-text-light dark:hover:text-text-dark"
                  }`}
                >
                  Kindergartens
                </button>
                <button
                  onClick={() => { setSearchTab("school"); resetFilters(); }}
                  className={`px-6 py-3 rounded-xl font-bold text-sm transition-all duration-200 ${
                    searchTab === "school" 
                    ? "bg-white dark:bg-card-dark text-primary shadow-sm" 
                    : "text-muted-light dark:text-muted-dark hover:text-text-light dark:hover:text-text-dark"
                  }`}
                >
                  Schools
                </button>
              </div>

              {/* Free-text Search input */}
              <div className="relative w-full sm:max-w-xs">
                <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 w-4.5 h-4.5 text-muted-light dark:text-muted-dark" />
                <input
                  type="text"
                  placeholder="Search name, district..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-11 pr-4 py-3.5 rounded-2xl bg-black/5 dark:bg-white/5 border border-transparent focus:border-primary/30 focus:bg-white dark:focus:bg-card-dark text-sm outline-none transition-all text-text-light dark:text-text-dark"
                />
              </div>

            </div>

            {/* Dropdowns filters */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6 mb-8">
              
              {/* Dropdown: District */}
              <div className="flex flex-col gap-2">
                <label className="text-xs font-semibold text-muted-light dark:text-muted-dark">District</label>
                <select
                  value={filterDistrict}
                  onChange={(e) => setFilterDistrict(e.target.value)}
                  className="w-full px-4 py-3.5 rounded-xl bg-black/5 dark:bg-white/5 border border-transparent focus:border-primary/20 outline-none text-sm text-text-light dark:text-text-dark font-medium cursor-pointer"
                >
                  <option value="" className="text-black dark:text-white bg-bg-light dark:bg-bg-dark">All Districts</option>
                  {districts.map((d) => (
                    <option key={d.name} value={d.name} className="text-black dark:text-white bg-bg-light dark:bg-bg-dark">{d.name}</option>
                  ))}
                  <option value="Yakkasaroy" className="text-black dark:text-white bg-bg-light dark:bg-bg-dark">Yakkasaroy</option>
                  <option value="Sergeli" className="text-black dark:text-white bg-bg-light dark:bg-bg-dark">Sergeli</option>
                  <option value="Bektemir" className="text-black dark:text-white bg-bg-light dark:bg-bg-dark">Bektemir</option>
                  <option value="Yangihayot" className="text-black dark:text-white bg-bg-light dark:bg-bg-dark">Yangihayot</option>
                  <option value="Uchtepa" className="text-black dark:text-white bg-bg-light dark:bg-bg-dark">Uchtepa</option>
                </select>
              </div>

              {/* Dropdown: Price */}
              <div className="flex flex-col gap-2">
                <label className="text-xs font-semibold text-muted-light dark:text-muted-dark">Max Monthly Budget</label>
                <select
                  value={filterPrice}
                  onChange={(e) => setFilterPrice(e.target.value)}
                  className="w-full px-4 py-3.5 rounded-xl bg-black/5 dark:bg-white/5 border border-transparent focus:border-primary/20 outline-none text-sm text-text-light dark:text-text-dark font-medium cursor-pointer"
                >
                  <option value="" className="text-black dark:text-white bg-bg-light dark:bg-bg-dark">Any Price</option>
                  <option value="under-3m" className="text-black dark:text-white bg-bg-light dark:bg-bg-dark">Under 3M UZS</option>
                  <option value="3m-6m" className="text-black dark:text-white bg-bg-light dark:bg-bg-dark">3.0M — 6.0M UZS</option>
                  <option value="above-6m" className="text-black dark:text-white bg-bg-light dark:bg-bg-dark">Above 6.0M UZS</option>
                </select>
              </div>

              {/* Dropdown: Language */}
              <div className="flex flex-col gap-2">
                <label className="text-xs font-semibold text-muted-light dark:text-muted-dark">Instruction Language</label>
                <select
                  value={filterLanguage}
                  onChange={(e) => setFilterLanguage(e.target.value)}
                  className="w-full px-4 py-3.5 rounded-xl bg-black/5 dark:bg-white/5 border border-transparent focus:border-primary/20 outline-none text-sm text-text-light dark:text-text-dark font-medium cursor-pointer"
                >
                  <option value="" className="text-black dark:text-white bg-bg-light dark:bg-bg-dark">Any Language</option>
                  <option value="English" className="text-black dark:text-white bg-bg-light dark:bg-bg-dark">English</option>
                  <option value="Russian" className="text-black dark:text-white bg-bg-light dark:bg-bg-dark">Russian</option>
                  <option value="Uzbek" className="text-black dark:text-white bg-bg-light dark:bg-bg-dark">Uzbek</option>
                </select>
              </div>

              {/* Dropdown: Age */}
              <div className="flex flex-col gap-2">
                <label className="text-xs font-semibold text-muted-light dark:text-muted-dark">Child Age</label>
                <select
                  value={filterAge}
                  onChange={(e) => setFilterAge(e.target.value)}
                  className="w-full px-4 py-3.5 rounded-xl bg-black/5 dark:bg-white/5 border border-transparent focus:border-primary/20 outline-none text-sm text-text-light dark:text-text-dark font-medium cursor-pointer"
                >
                  <option value="" className="text-black dark:text-white bg-bg-light dark:bg-bg-dark">Any Age</option>
                  {searchTab === "kindergarten" ? (
                    <>
                      <option value="2" className="text-black dark:text-white bg-bg-light dark:bg-bg-dark">2 years old</option>
                      <option value="3" className="text-black dark:text-white bg-bg-light dark:bg-bg-dark">3 years old</option>
                      <option value="4" className="text-black dark:text-white bg-bg-light dark:bg-bg-dark">4 years old</option>
                      <option value="5" className="text-black dark:text-white bg-bg-light dark:bg-bg-dark">5 years old</option>
                      <option value="6" className="text-black dark:text-white bg-bg-light dark:bg-bg-dark">6 years old</option>
                    </>
                  ) : (
                    <>
                      <option value="6" className="text-black dark:text-white bg-bg-light dark:bg-bg-dark">6 years old</option>
                      <option value="8" className="text-black dark:text-white bg-bg-light dark:bg-bg-dark">8 years old</option>
                      <option value="10" className="text-black dark:text-white bg-bg-light dark:bg-bg-dark">10 years old</option>
                      <option value="12" className="text-black dark:text-white bg-bg-light dark:bg-bg-dark">12 years old</option>
                      <option value="15" className="text-black dark:text-white bg-bg-light dark:bg-bg-dark">15+ years old</option>
                    </>
                  )}
                </select>
              </div>

            </div>

            {/* Quick Filter chips */}
            <div>
              <span className="text-xs font-bold text-muted-light dark:text-muted-dark mr-4 block sm:inline-block mb-3 sm:mb-0">
                Quick Districts:
              </span>
              <div className="inline-flex flex-wrap gap-2">
                {districts.map((dist) => (
                  <button
                    key={dist.name}
                    onClick={() => handleDistrictChip(dist.name)}
                    className={`px-4 py-2 rounded-xl text-xs font-semibold tracking-wide transition-all ${
                      filterDistrict === dist.name 
                      ? "bg-primary text-white shadow-md shadow-primary/15" 
                      : "bg-black/5 dark:bg-white/5 text-text-light dark:text-text-dark hover:bg-black/10 dark:hover:bg-white/10"
                    }`}
                  >
                    {dist.name}
                  </button>
                ))}
              </div>
            </div>

          </div>

        </section>

        {/* 4. Statistics Section (Animated Counter Displays) */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 mb-12">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 glass-panel py-8 px-6 sm:px-12 rounded-3xl border border-white/40 dark:border-white/5">
            
            <div className="text-center space-y-2 border-r border-border-light dark:border-border-dark last:border-0">
              <h2 className="text-3xl sm:text-4xl font-extrabold text-primary">
                <StatCounter target="700" suffix="+" />
              </h2>
              <p className="text-xs sm:text-sm font-medium text-muted-light dark:text-muted-dark">Kindergartens listed</p>
            </div>

            <div className="text-center space-y-2 border-r border-border-light dark:border-border-dark last:border-0">
              <h2 className="text-3xl sm:text-4xl font-extrabold text-secondary">
                <StatCounter target="450" suffix="+" />
              </h2>
              <p className="text-xs sm:text-sm font-medium text-muted-light dark:text-muted-dark">Schools cataloged</p>
            </div>

            <div className="text-center space-y-2 border-r border-border-light dark:border-border-dark last:border-0 animate-pulse-subtle">
              <h2 className="text-3xl sm:text-4xl font-extrabold text-accent">
                <StatCounter target="30000" suffix="+" />
              </h2>
              <p className="text-xs sm:text-sm font-medium text-muted-light dark:text-muted-dark">Verified parent reviews</p>
            </div>

            <div className="text-center space-y-2 last:border-0">
              <h2 className="text-3xl sm:text-4xl font-extrabold text-gradient">
                <StatCounter target="98" suffix="%" />
              </h2>
              <p className="text-xs sm:text-sm font-medium text-muted-light dark:text-muted-dark">Trust Verification score</p>
            </div>

          </div>
        </section>

        {/* 5. Top Institutions Grid & Compare Trigger */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4 mb-10">
            <div>
              <div className="inline-flex items-center gap-1 text-primary text-xs font-bold tracking-widest uppercase mb-2">
                <Activity className="w-3.5 h-3.5" /> High Standards Catalog
              </div>
              <h2 className="text-3xl font-extrabold tracking-tight">
                Top Rated {searchTab === "kindergarten" ? "Kindergartens" : "Schools"} in Tashkent
              </h2>
            </div>
            
            <span className="text-xs font-semibold text-muted-light dark:text-muted-dark bg-black/5 dark:bg-white/5 py-2 px-4 rounded-xl">
              Showing {filteredInstitutions.length} verified results
            </span>
          </div>

          {filteredInstitutions.length === 0 ? (
            <div className="glass-panel py-16 px-8 rounded-3xl text-center max-w-xl mx-auto border border-primary/10">
              <AlertCircle className="w-12 h-12 text-primary/70 mx-auto mb-4" />
              <h3 className="text-lg font-bold mb-2">No matching institutions found</h3>
              <p className="text-sm text-muted-light dark:text-muted-dark mb-6">
                Try widening your price cap, changing age values, or removing specific district selectors.
              </p>
              <button
                onClick={resetFilters}
                className="px-6 py-3 rounded-xl bg-primary text-white text-sm font-semibold transition-all hover:bg-primary/95"
              >
                Reset Search Filters
              </button>
            </div>
          ) : (
            <div className="grid gap-8 md:grid-cols-2">
              {filteredInstitutions.map((inst) => {
                const isFavorite = favorites.includes(inst.id);
                const isCompared = comparedIds.includes(inst.id);
                return (
                  <div
                    key={inst.id}
                    className="glass-panel glow-hover rounded-3xl border border-white/50 dark:border-white/5 overflow-hidden flex flex-col sm:flex-row h-full relative"
                  >
                    
                    {/* Card Photo container */}
                    <div className="relative w-full sm:w-44 h-48 sm:h-auto flex-shrink-0 bg-slate-100">
                      <Image
                        src={inst.image}
                        alt={inst.name}
                        fill
                        style={{ objectFit: "cover" }}
                      />
                      
                      {/* Favorite Button */}
                      <button
                        onClick={(e) => { e.stopPropagation(); toggleFavorite(inst.id); }}
                        className={`absolute top-4 left-4 p-2.5 rounded-full backdrop-blur-md transition-all shadow-md ${
                          isFavorite 
                          ? "bg-danger text-white scale-110" 
                          : "bg-white/80 dark:bg-black/50 text-text-light dark:text-text-dark hover:bg-white hover:text-danger"
                        }`}
                        aria-label="Add to favorites"
                      >
                        <Heart className={`w-4 h-4 ${isFavorite ? "fill-white" : ""}`} />
                      </button>

                      {/* Safety Score floating stamp */}
                      <div className="absolute bottom-4 left-4 flex items-center gap-1.5 px-3 py-1 rounded-full bg-black/65 backdrop-blur-sm text-white text-[11px] font-bold">
                        <Shield className="w-3.5 h-3.5 text-accent" />
                        Score: {inst.safetyScore}
                      </div>
                    </div>

                    {/* Card content text details */}
                    <div className="p-6 flex flex-col justify-between flex-grow">
                      <div>
                        
                        {/* Title and tags header */}
                        <div className="flex justify-between items-start gap-2 mb-2">
                          <span className="text-[11px] font-bold uppercase tracking-wider text-primary">
                            {inst.district}
                          </span>
                          
                          {inst.verified && (
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-accent/10 text-accent text-[10px] font-bold">
                              <Check className="w-3 h-3" /> Verified
                            </span>
                          )}
                        </div>

                        <h3 
                          onClick={() => setSelectedInstForModal(inst)}
                          className="text-lg font-bold tracking-tight text-text-light dark:text-text-dark hover:text-primary transition-colors cursor-pointer mb-2"
                        >
                          {inst.name}
                        </h3>

                        <p className="text-xs text-muted-light dark:text-muted-dark leading-relaxed mb-4 line-clamp-2">
                          {inst.description}
                        </p>

                        {/* Middle attributes (Ages, languages, price) */}
                        <div className="grid grid-cols-2 gap-y-2.5 gap-x-2 border-t border-border-light dark:border-border-dark pt-3 mb-5 text-[11px] sm:text-xs">
                          <div>
                            <span className="text-muted-light dark:text-muted-dark">Ages:</span>
                            <p className="font-semibold">{inst.ageLabel}</p>
                          </div>
                          <div>
                            <span className="text-muted-light dark:text-muted-dark">Fee:</span>
                            <p className="font-bold text-text-light dark:text-text-dark">{inst.priceLabel}</p>
                          </div>
                          <div className="col-span-2">
                            <span className="text-muted-light dark:text-muted-dark">Languages:</span>
                            <p className="font-semibold text-primary">{inst.languages.join(", ")}</p>
                          </div>
                        </div>

                      </div>

                      {/* Card buttons footer */}
                      <div className="flex items-center justify-between gap-3 border-t border-border-light dark:border-border-dark pt-4 mt-auto">
                        
                        {/* Read More link */}
                        <button
                          onClick={() => setSelectedInstForModal(inst)}
                          className="inline-flex items-center gap-1 text-xs font-bold text-text-light dark:text-text-dark hover:text-primary transition-colors"
                        >
                          Details <Eye className="w-4 h-4" />
                        </button>

                        {/* Compare toggle button */}
                        <button
                          onClick={() => toggleCompare(inst.id)}
                          className={`inline-flex items-center gap-1 px-4 py-2.5 rounded-xl text-xs font-semibold tracking-wide transition-all ${
                            isCompared 
                            ? "bg-secondary text-white shadow-md shadow-secondary/15" 
                            : "bg-black/5 dark:bg-white/5 text-muted-light dark:text-muted-dark hover:bg-black/10 dark:hover:bg-white/10 hover:text-text-light dark:hover:text-text-dark"
                          }`}
                        >
                          <Scale className="w-4 h-4" />
                          {isCompared ? "Selected" : "Compare"}
                        </button>

                      </div>

                    </div>

                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Floating Compare Drawer Widget */}
        {comparedIds.length > 0 && (
          <div className="fixed bottom-6 right-6 left-6 md:right-12 md:left-auto md:w-[380px] z-40 bg-white/95 dark:bg-card-dark/95 backdrop-blur-xl border border-primary/20 dark:border-white/10 rounded-2xl p-5 shadow-2xl transition-all duration-300 animate-slide-up">
            
            <div className="flex justify-between items-center mb-4">
              <h4 className="text-sm font-bold flex items-center gap-2 text-text-light dark:text-text-dark">
                <Scale className="w-4.5 h-4.5 text-primary" />
                Comparison Tray ({comparedIds.length}/3)
              </h4>
              <button 
                onClick={() => setComparedIds([])}
                className="p-1 rounded-lg hover:bg-black/5 dark:hover:bg-white/5 text-muted-light dark:text-muted-dark"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3.5 mb-5">
              {comparedIds.map((cid) => {
                const match = institutions.find(inst => inst.id === cid);
                if (!match) return null;
                return (
                  <div key={cid} className="flex justify-between items-center gap-3 bg-black/5 dark:bg-white/5 p-2 rounded-xl">
                    <span className="text-xs font-semibold text-text-light dark:text-text-dark truncate">
                      {match.name}
                    </span>
                    <button 
                      onClick={() => toggleCompare(cid)}
                      className="p-1 text-danger hover:bg-danger/10 rounded-lg"
                      aria-label="Remove item"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                );
              })}
            </div>

            <button
              onClick={() => setIsCompareOpen(true)}
              className="w-full py-3.5 rounded-xl bg-gradient-premium hover:shadow-lg text-white font-bold text-xs tracking-wider uppercase text-center block transition-all"
            >
              Compare Side-By-Side
            </button>

          </div>
        )}

        {/* 6. Comprehensive Details Modal */}
        {selectedInstForModal && (
          <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
            <div className="relative glass-panel dark:glass-panel bg-white dark:bg-card-dark rounded-3xl border border-white/30 dark:border-white/5 shadow-2xl max-w-2xl w-full max-h-[85vh] overflow-y-auto p-6 sm:p-8">
              
              <button 
                onClick={() => setSelectedInstForModal(null)}
                className="absolute top-6 right-6 p-2 rounded-xl bg-black/5 dark:bg-white/5 text-muted-light dark:text-muted-dark hover:text-text-light dark:hover:text-text-dark transition-colors"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="flex items-center gap-3 text-xs font-bold text-primary mb-3">
                <span className="uppercase tracking-widest">{selectedInstForModal.type}</span>
                <span className="w-1.5 h-1.5 rounded-full bg-slate-300"></span>
                <span>{selectedInstForModal.district} District</span>
              </div>

              <h2 className="text-2xl font-extrabold tracking-tight mb-4 text-text-light dark:text-text-dark">
                {selectedInstForModal.name}
              </h2>

              {/* Photo Banner */}
              <div className="relative w-full h-56 rounded-2xl overflow-hidden mb-6 bg-slate-100">
                <Image
                  src={selectedInstForModal.image}
                  alt={selectedInstForModal.name}
                  fill
                  style={{ objectFit: "cover" }}
                />
              </div>

              {/* Description */}
              <p className="text-sm text-muted-light dark:text-muted-dark leading-relaxed mb-6">
                {selectedInstForModal.description}
              </p>

              {/* Main Core details table */}
              <div className="grid grid-cols-2 gap-4 border-t border-b border-border-light dark:border-border-dark py-4 mb-6">
                <div>
                  <span className="text-[11px] font-bold text-muted-light dark:text-muted-dark uppercase tracking-wider">Language of Instruction</span>
                  <p className="text-sm font-semibold text-primary">{selectedInstForModal.languages.join(", ")}</p>
                </div>
                <div>
                  <span className="text-[11px] font-bold text-muted-light dark:text-muted-dark uppercase tracking-wider">Monthly Fee structure</span>
                  <p className="text-sm font-bold text-text-light dark:text-text-dark">{selectedInstForModal.priceLabel}</p>
                </div>
                <div>
                  <span className="text-[11px] font-bold text-muted-light dark:text-muted-dark uppercase tracking-wider">Ages & Class Sizes</span>
                  <p className="text-sm font-semibold">{selectedInstForModal.ageLabel}</p>
                </div>
                <div>
                  <span className="text-[11px] font-bold text-muted-light dark:text-muted-dark uppercase tracking-wider">Address Location</span>
                  <p className="text-sm font-semibold flex items-center gap-1 text-muted-light dark:text-muted-dark truncate">
                    <MapPin className="w-3.5 h-3.5 text-primary flex-shrink-0" />
                    {selectedInstForModal.address}
                  </p>
                </div>
              </div>

              {/* Safety verification metrics */}
              <h4 className="text-sm font-extrabold text-text-light dark:text-text-dark mb-3 flex items-center gap-2">
                <Shield className="w-4.5 h-4.5 text-accent" />
                Live Verification Checklist ({selectedInstForModal.safetyScore}% Safety Rating)
              </h4>
              <div className="grid gap-3 mb-6">
                <div className="bg-black/5 dark:bg-white/5 p-3 rounded-xl">
                  <span className="text-xs font-bold text-primary block mb-1">CCTV Monitoring System</span>
                  <p className="text-xs text-text-light dark:text-text-dark">{selectedInstForModal.safetyDetails.cameras}</p>
                </div>
                <div className="bg-black/5 dark:bg-white/5 p-3 rounded-xl">
                  <span className="text-xs font-bold text-primary block mb-1">Active Perimeter Security</span>
                  <p className="text-xs text-text-light dark:text-text-dark">{selectedInstForModal.safetyDetails.security}</p>
                </div>
                <div className="bg-black/5 dark:bg-white/5 p-3 rounded-xl">
                  <span className="text-xs font-bold text-primary block mb-1">Medical & Psychologist Coverage</span>
                  <p className="text-xs text-text-light dark:text-text-dark">{selectedInstForModal.safetyDetails.medical}</p>
                </div>
                <div className="bg-black/5 dark:bg-white/5 p-3 rounded-xl">
                  <span className="text-xs font-bold text-primary block mb-1">Meal & Nutrition Standards</span>
                  <p className="text-xs text-text-light dark:text-text-dark">{selectedInstForModal.safetyDetails.nutrition}</p>
                </div>
              </div>

              {/* Write a Review Block */}
              <div className="border-t border-border-light dark:border-border-dark pt-5 mt-4">
                <h4 className="text-sm font-extrabold text-text-light dark:text-text-dark mb-3 flex items-center gap-2">
                  <MessageSquareHeartIcon className="w-4.5 h-4.5 text-primary" />
                  Leave a Verified Review
                </h4>
                {currentUser ? (
                  <form onSubmit={(e) => {
                    e.preventDefault();
                    if (!reviewText) return;
                    db.addReview({
                      author: currentUser.name,
                      role: currentUser.role === "admin" ? "Verified System Admin" : "Verified Parent",
                      institution: selectedInstForModal.name,
                      rating: reviewRating,
                      content: reviewText
                    });
                    setReviews(db.getReviews());
                    setInstitutions(db.getInstitutions());
                    setReviewText("");
                    triggerAlert("Your verified review was posted successfully!");
                  }} className="space-y-3">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-semibold text-muted-light dark:text-muted-dark">Rating:</span>
                      <div className="flex gap-1">
                        {[1, 2, 3, 4, 5].map((stars) => (
                          <button
                            key={stars}
                            type="button"
                            onClick={() => setReviewRating(stars)}
                            className="p-1 text-warning"
                          >
                            <Star className={`w-4 h-4 ${reviewRating >= stars ? "fill-warning" : ""}`} />
                          </button>
                        ))}
                      </div>
                    </div>
                    <textarea
                      placeholder="Share your experience with this institution..."
                      value={reviewText}
                      onChange={(e) => setReviewText(e.target.value)}
                      required
                      rows={2}
                      className="w-full p-3 text-xs rounded-xl bg-black/5 dark:bg-white/5 border border-transparent focus:border-primary/20 outline-none text-text-light dark:text-text-dark resize-none"
                    />
                    <button
                      type="submit"
                      className="px-4 py-2 rounded-xl bg-primary text-white text-xs font-bold transition-all hover:bg-primary/95"
                    >
                      Post Review
                    </button>
                  </form>
                ) : (
                  <p className="text-xs text-muted-light dark:text-muted-dark">
                    Please <button onClick={() => { setSelectedInstForModal(null); setIsAuthOpen(true); }} className="text-primary font-bold hover:underline">sign in</button> to post a verified parent review.
                  </p>
                )}
              </div>

              {/* Action Buttons footer */}
              <div className="flex gap-4 border-t border-border-light dark:border-border-dark pt-5">
                <button
                  onClick={() => {
                    setSelectedInstForModal(null);
                    triggerAlert(`Contact details requested for ${selectedInstForModal.name}. Our operator will call shortly!`);
                  }}
                  className="flex-grow py-3.5 rounded-xl bg-primary text-white font-bold text-sm tracking-wide text-center"
                >
                  Contact Registry
                </button>
                <button
                  onClick={() => {
                    toggleFavorite(selectedInstForModal.id);
                  }}
                  className="px-5 py-3.5 rounded-xl border border-border-light dark:border-border-dark text-muted-light dark:text-muted-dark hover:text-danger hover:border-danger/30 transition-colors flex items-center justify-center"
                  aria-label="Toggle favorite"
                >
                  <Heart className={`w-5 h-5 ${favorites.includes(selectedInstForModal.id) ? "fill-danger text-danger" : ""}`} />
                </button>
              </div>

            </div>
          </div>
        )}

        {/* Detailed Side-by-Side Comparison Modal */}
        {isCompareOpen && (
          <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
            <div className="relative glass-panel dark:glass-panel bg-white dark:bg-card-dark rounded-3xl border border-white/30 dark:border-white/5 shadow-2xl max-w-4xl w-full p-6 sm:p-8">
              
              <button 
                onClick={() => setIsCompareOpen(false)}
                className="absolute top-6 right-6 p-2 rounded-xl bg-black/5 dark:bg-white/5 text-muted-light dark:text-muted-dark hover:text-text-light dark:hover:text-text-dark transition-colors"
              >
                <X className="w-5 h-5" />
              </button>

              <h2 className="text-2xl font-extrabold tracking-tight mb-6 text-center text-text-light dark:text-text-dark flex items-center justify-center gap-2">
                <Scale className="w-6 h-6 text-primary" />
                Side-by-Side Comparison
              </h2>

              <div className="grid grid-cols-4 gap-4 overflow-x-auto no-scrollbar pb-4 min-w-[640px]">
                
                {/* Metric Labels Column */}
                <div className="space-y-6 pt-24 font-bold text-xs uppercase tracking-wider text-muted-light dark:text-muted-dark">
                  <div className="h-10 flex items-center">Type</div>
                  <div className="h-10 flex items-center border-t border-border-light dark:border-border-dark">Rating</div>
                  <div className="h-10 flex items-center border-t border-border-light dark:border-border-dark">Safety Score</div>
                  <div className="h-10 flex items-center border-t border-border-light dark:border-border-dark">District</div>
                  <div className="h-10 flex items-center border-t border-border-light dark:border-border-dark">Monthly Fee</div>
                  <div className="h-10 flex items-center border-t border-border-light dark:border-border-dark">Languages</div>
                  <div className="h-20 flex items-start border-t border-border-light dark:border-border-dark pt-3">Key Features</div>
                </div>

                {/* Compare items Columns */}
                {comparedIds.map((cid) => {
                  const match = institutions.find(inst => inst.id === cid);
                  if (!match) return null;
                  return (
                    <div key={cid} className="space-y-6 text-center">
                      
                      {/* Header block with thumbnail */}
                      <div className="h-20 flex flex-col justify-end items-center mb-4">
                        <div className="relative w-12 h-12 rounded-xl overflow-hidden mb-1">
                          <Image src={match.image} alt={match.name} fill style={{ objectFit: "cover" }} />
                        </div>
                        <h4 className="text-xs font-bold text-text-light dark:text-text-dark truncate w-full px-1">{match.name}</h4>
                      </div>

                      {/* Type */}
                      <div className="h-10 flex items-center justify-center text-xs font-bold text-primary uppercase bg-black/5 dark:bg-white/5 rounded-xl">
                        {match.type}
                      </div>

                      {/* Rating */}
                      <div className="h-10 flex items-center justify-center text-xs font-bold text-warning border-t border-border-light dark:border-border-dark">
                        <Star className="w-3.5 h-3.5 fill-warning inline mr-1" />
                        {match.rating} ({match.reviewCount})
                      </div>

                      {/* Safety Score */}
                      <div className="h-10 flex items-center justify-center border-t border-border-light dark:border-border-dark">
                        <span className="px-2.5 py-1 rounded-full bg-accent/10 text-accent font-extrabold text-xs">
                          {match.safetyScore} / 100
                        </span>
                      </div>

                      {/* District */}
                      <div className="h-10 flex items-center justify-center text-xs font-semibold border-t border-border-light dark:border-border-dark">
                        {match.district}
                      </div>

                      {/* Monthly Fee */}
                      <div className="h-10 flex items-center justify-center text-xs font-extrabold text-text-light dark:text-text-dark border-t border-border-light dark:border-border-dark">
                        {match.priceLabel}
                      </div>

                      {/* Languages */}
                      <div className="h-10 flex items-center justify-center text-[10px] font-semibold border-t border-border-light dark:border-border-dark leading-tight">
                        {match.languages.join(", ")}
                      </div>

                      {/* Key Features */}
                      <div className="h-20 flex flex-wrap gap-1 justify-center items-start border-t border-border-light dark:border-border-dark pt-3 overflow-y-auto no-scrollbar">
                        {match.features.map(f => (
                          <span key={f} className="text-[9px] font-bold px-2 py-0.5 rounded bg-primary/10 text-primary">
                            {f}
                          </span>
                        ))}
                      </div>

                    </div>
                  );
                })}

                {/* Remaining comparison slots placeholder */}
                {Array.from({ length: 3 - comparedIds.length }).map((_, i) => (
                  <div key={i} className="border border-dashed border-border-light dark:border-border-dark rounded-3xl flex flex-col items-center justify-center h-full min-h-[420px] text-muted-light dark:text-muted-dark">
                    <Scale className="w-8 h-8 opacity-25 mb-2" />
                    <p className="text-xs font-semibold">Select institution</p>
                    <a href="#search" onClick={() => setIsCompareOpen(false)} className="text-[10px] text-primary hover:underline mt-1 font-bold">Browse list</a>
                  </div>
                ))}

              </div>

            </div>
          </div>
        )}

        {/* 6. Features Checklist Grid */}
        <section id="features" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 border-t border-border-light dark:border-border-dark">
          
          <div className="text-center max-w-3xl mx-auto mb-16 space-y-4">
            <span className="text-primary text-xs font-bold tracking-widest uppercase">Everything you need</span>
            <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
              Designed from scratch to protect and guide your child.
            </h2>
            <p className="text-base text-muted-light dark:text-muted-dark">
              EduSafe Uzbekistan combines rigorous real-world validation checks, smart AI recommendations, and transparent pricing structures.
            </p>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {featuresList.map((feat) => {
              const IconComp = iconMap[feat.icon] || Shield;
              return (
                <div
                  key={feat.title}
                  className="glass-panel glow-hover p-6 rounded-2xl border border-white/50 dark:border-white/5 flex flex-col justify-between"
                >
                  <div className="space-y-4">
                    <div className="w-11 h-11 rounded-xl bg-primary/10 dark:bg-primary/20 flex items-center justify-center text-primary">
                      <IconComp className="w-5.5 h-5.5" />
                    </div>
                    <h3 className="text-base font-bold tracking-tight text-text-light dark:text-text-dark">
                      {feat.title}
                    </h3>
                    <p className="text-xs text-muted-light dark:text-muted-dark leading-relaxed">
                      {feat.desc}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>

        </section>

        {/* 7. AI Recommendation Wizard Section */}
        <section id="ai-recommendation" className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-16 scroll-mt-24">
          <div className="glass-panel rounded-3xl border border-white/40 dark:border-white/5 p-8 sm:p-12 shadow-2xl relative overflow-hidden bg-gradient-mesh">
            
            {/* Background elements */}
            <div className="absolute -right-24 -top-24 w-64 h-64 rounded-full bg-secondary/10 blur-3xl pointer-events-none"></div>
            <div className="absolute -left-24 -bottom-24 w-64 h-64 rounded-full bg-primary/10 blur-3xl pointer-events-none"></div>

            {/* Custom Confetti explosion canvas container */}
            {quizConfetti.map((confetti) => (
              <div
                key={confetti.id}
                className="absolute w-2 h-2 rounded-full pointer-events-none animate-bounce"
                style={{
                  left: `${confetti.left}%`,
                  top: "0px",
                  width: `${confetti.size}px`,
                  height: `${confetti.size}px`,
                  backgroundColor: confetti.color,
                  animationDelay: `${confetti.delay}s`,
                  opacity: 0.8
                }}
              ></div>
            ))}

            <div className="relative z-10 max-w-2xl mx-auto">
              
              {quizStep === -1 ? (
                /* Welcome Screen */
                <div className="text-center space-y-6 py-6">
                  <div className="w-14 h-14 rounded-2xl bg-secondary/15 flex items-center justify-center mx-auto text-secondary animate-bounce">
                    <Sparkles className="w-7 h-7" />
                  </div>
                  
                  <h3 className="text-3xl font-extrabold text-text-light dark:text-text-dark">
                    Find the perfect school in under 60 seconds.
                  </h3>
                  <p className="text-sm text-muted-light dark:text-muted-dark leading-relaxed max-w-md mx-auto">
                    Answer 4 quick questions about your child, budget constraints, language preferences, and safety priorities, and our AI recommender matching algorithms will highlight the top institutions.
                  </p>

                  <button
                    onClick={() => setQuizStep(0)}
                    className="px-8 py-4 rounded-xl bg-gradient-premium hover:shadow-lg hover:shadow-primary/20 text-white font-bold transition-all"
                  >
                    Start AI Questionnaire
                  </button>
                </div>
              ) : quizStep < 4 ? (
                /* Active Question Steps */
                <div>
                  
                  {/* Progress tracker bar */}
                  <div className="flex justify-between items-center mb-6">
                    <span className="text-xs font-bold text-secondary uppercase tracking-widest">
                      Step {quizStep + 1} of 4
                    </span>
                    <span className="text-xs font-medium text-muted-light dark:text-muted-dark">
                      {Math.round(((quizStep) / 4) * 100)}% Complete
                    </span>
                  </div>

                  <div className="w-full h-1.5 bg-black/5 dark:bg-white/5 rounded-full mb-8 overflow-hidden">
                    <div 
                      className="h-full bg-gradient-premium transition-all duration-300"
                      style={{ width: `${((quizStep + 1) / 4) * 100}%` }}
                    ></div>
                  </div>

                  <h3 className="text-xl sm:text-2xl font-bold mb-6 text-text-light dark:text-text-dark">
                    {quizQuestions[quizStep].question}
                  </h3>

                  <div className="grid gap-3.5">
                    {quizQuestions[quizStep].options.map((opt) => (
                      <button
                        key={opt.value}
                        onClick={() => handleQuizAnswer(quizQuestions[quizStep].id, opt.value, opt)}
                        className="w-full text-left p-4.5 rounded-xl border border-border-light dark:border-border-dark bg-black/5 dark:bg-white/5 hover:bg-primary/5 hover:border-primary/40 text-sm font-semibold transition-all hover:translate-x-1 flex justify-between items-center"
                      >
                        {opt.label}
                        <ChevronRight className="w-4.5 h-4.5 text-muted-light dark:text-muted-dark" />
                      </button>
                    ))}
                  </div>

                </div>
              ) : (
                /* Finished Result screen */
                <div className="text-center space-y-6 py-4">
                  <div className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-accent/10 text-accent text-xs font-bold">
                    <CheckCircle className="w-4 h-4" /> AI Match Found (100% Score)
                  </div>

                  <h3 className="text-2xl font-extrabold text-text-light dark:text-text-dark">
                    We recommend: {aiRecommendation.name}
                  </h3>
                  
                  {/* Result Card block */}
                  <div className="glass-panel text-left p-6 rounded-2xl border border-primary/20 max-w-md mx-auto relative overflow-hidden">
                    <div className="relative w-full h-40 rounded-xl overflow-hidden mb-4 bg-slate-100">
                      <Image src={aiRecommendation.image} alt={aiRecommendation.name} fill style={{ objectFit: "cover" }} />
                    </div>

                    <div className="flex justify-between items-start gap-2 mb-2">
                      <span className="text-[10px] font-bold text-primary uppercase tracking-wider">
                        {aiRecommendation.district} District
                      </span>
                      <span className="text-[10px] font-bold text-accent">
                        ⭐ {aiRecommendation.rating} ({aiRecommendation.reviewCount} reviews)
                      </span>
                    </div>

                    <h4 className="text-base font-bold mb-2">{aiRecommendation.name}</h4>
                    <p className="text-xs text-muted-light dark:text-muted-dark leading-relaxed mb-4">
                      {aiRecommendation.description}
                    </p>

                    <div className="flex justify-between items-center border-t border-border-light dark:border-border-dark pt-3 text-xs">
                      <div>
                        <span className="text-muted-light dark:text-muted-dark block text-[10px]">MONTHLY FEE</span>
                        <span className="font-extrabold text-text-light dark:text-text-dark">{aiRecommendation.priceLabel}</span>
                      </div>
                      <button
                        onClick={() => setSelectedInstForModal(aiRecommendation)}
                        className="py-2 px-4 rounded-lg bg-primary text-white text-xs font-semibold hover:bg-primary/95 transition-all"
                      >
                        Inspect Safety Details
                      </button>
                    </div>
                  </div>

                  {/* Actions buttons */}
                  <div className="flex justify-center gap-4 pt-3">
                    <button
                      onClick={restartQuiz}
                      className="px-6 py-3 rounded-xl border border-border-light dark:border-border-dark text-xs font-semibold text-text-light dark:text-text-dark hover:bg-black/5 dark:hover:bg-white/5"
                    >
                      Start Over
                    </button>
                    <a
                      href="#search"
                      className="px-6 py-3 rounded-xl bg-primary text-white text-xs font-bold hover:bg-primary/95"
                    >
                      See All {searchTab === "kindergarten" ? "Kindergartens" : "Schools"}
                    </a>
                  </div>

                </div>
              )}

            </div>

          </div>
        </section>

        {/* 8. District Explorer Section */}
        <section id="districts" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 border-t border-border-light dark:border-border-dark">
          
          <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4 mb-12">
            <div>
              <span className="text-primary text-xs font-bold tracking-widest uppercase">Coverage</span>
              <h2 className="text-3xl font-extrabold tracking-tight">Explore Institutions by Districts</h2>
            </div>
            <p className="text-sm text-muted-light dark:text-muted-dark max-w-sm">
              We monitor all major districts across Tashkent, evaluating safety standards in both municipal and luxury private options.
            </p>
          </div>

          <div className="grid gap-6 grid-cols-2 md:grid-cols-3 lg:grid-cols-6">
            {districts.map((d) => (
              <div
                key={d.name}
                onClick={() => {
                  setFilterDistrict(d.name);
                  window.scrollTo({ top: document.getElementById("search").offsetTop - 80, behavior: "smooth" });
                }}
                className="glass-panel glow-hover rounded-2xl overflow-hidden cursor-pointer border border-white/50 dark:border-white/5 group text-center"
              >
                <div className="relative w-full h-28 bg-slate-100">
                  <Image src={d.image} alt={d.name} fill style={{ objectFit: "cover" }} className="group-hover:scale-105 transition-transform duration-300" />
                </div>
                <div className="p-4">
                  <h4 className="text-sm font-bold group-hover:text-primary transition-colors text-text-light dark:text-text-dark">{d.name}</h4>
                  <span className="text-[10px] text-muted-light dark:text-muted-dark mt-1 block">
                    {d.count} Locations • ⭐ {d.rating}
                  </span>
                </div>
              </div>
            ))}
          </div>

        </section>

        {/* 9. Verified Parent Reviews Section */}
        <section id="reviews" className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-20 border-t border-border-light dark:border-border-dark text-center">
          
          <div className="space-y-4 mb-12">
            <span className="text-primary text-xs font-bold tracking-widest uppercase">Verified Parents</span>
            <h2 className="text-3xl font-extrabold tracking-tight">What parents say about EduSafe</h2>
          </div>

          {/* Testimonial slider card */}
          <div className="glass-panel rounded-3xl border border-white/40 dark:border-white/5 p-8 sm:p-12 relative overflow-hidden shadow-xl text-left">
            
            <div className="absolute top-8 right-8 text-primary opacity-10">
              <MessageSquareHeartIcon className="w-24 h-24" />
            </div>

            <div className="flex items-center gap-1.5 mb-6 text-warning">
              {Array.from({ length: reviews[reviewIndex].rating }).map((_, i) => (
                <Star key={i} className="w-5 h-5 fill-warning" />
              ))}
            </div>

            <blockquote className="text-base sm:text-lg text-text-light dark:text-text-dark leading-relaxed font-medium mb-8">
              "{reviews[reviewIndex].content}"
            </blockquote>

            <div className="flex items-center justify-between gap-4 border-t border-border-light dark:border-border-dark pt-6">
              
              {/* Author info */}
              <div className="flex items-center gap-3">
                <div className="relative w-12 h-12 rounded-full overflow-hidden border-2 border-primary/20">
                  <Image src={reviews[reviewIndex].avatar} alt={reviews[reviewIndex].author} fill style={{ objectFit: "cover" }} />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-text-light dark:text-text-dark">{reviews[reviewIndex].author}</h4>
                  <p className="text-[11px] text-muted-light dark:text-muted-dark">
                    {reviews[reviewIndex].role} • <span className="text-primary font-semibold">{reviews[reviewIndex].institution}</span>
                  </p>
                </div>
              </div>

              {/* Slider nav arrows */}
              <div className="flex gap-2">
                <button
                  onClick={prevReview}
                  className="p-2.5 rounded-xl border border-border-light dark:border-border-dark hover:bg-black/5 dark:hover:bg-white/5 text-text-light dark:text-text-dark"
                  aria-label="Previous review"
                >
                  <ChevronLeft className="w-4.5 h-4.5" />
                </button>
                <button
                  onClick={nextReview}
                  className="p-2.5 rounded-xl border border-border-light dark:border-border-dark hover:bg-black/5 dark:hover:bg-white/5 text-text-light dark:text-text-dark"
                  aria-label="Next review"
                >
                  <ChevronRight className="w-4.5 h-4.5" />
                </button>
              </div>

            </div>

          </div>

        </section>

        {/* 10. Safety Section */}
        <section id="safety" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 border-t border-border-light dark:border-border-dark">
          <div className="grid lg:grid-cols-12 gap-12 items-center">
            
            {/* Left Texts */}
            <div className="lg:col-span-6 space-y-6">
              <span className="text-primary text-xs font-bold tracking-widest uppercase">Verification protocol</span>
              <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
                How EduSafe verifies schools and kindergartens
              </h2>
              <p className="text-sm text-muted-light dark:text-muted-dark leading-relaxed">
                We believe security data should be standardized and verified on-site. EduSafe conducts strict inspections of all institutions prior to verification status issuance.
              </p>

              {/* Checklist list */}
              <div className="space-y-4">
                <div className="flex items-start gap-3">
                  <div className="w-6 h-6 rounded-full bg-accent/15 flex items-center justify-center text-accent flex-shrink-0 mt-0.5">
                    <Check className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold">24-Point Administrative Audits</h4>
                    <p className="text-xs text-muted-light dark:text-muted-dark">Active checks of medical licenses, fire safety equipment, evacuation routes, and staff records.</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="w-6 h-6 rounded-full bg-accent/15 flex items-center justify-center text-accent flex-shrink-0 mt-0.5">
                    <Check className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold">Encrypted Parental Video Portals</h4>
                    <p className="text-xs text-muted-light dark:text-muted-dark">Verification of camera server security, preventing external breaches while maintaining high uptime for parents.</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="w-6 h-6 rounded-full bg-accent/15 flex items-center justify-center text-accent flex-shrink-0 mt-0.5">
                    <Check className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold">Verified Parent Complaint Escalations</h4>
                    <p className="text-xs text-muted-light dark:text-muted-dark">Reports of safety breaches are securely routed to our moderation panel, forcing immediate investigation.</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Graphic grid representing safety rating score logic */}
            <div className="lg:col-span-6 glass-panel p-8 rounded-3xl border border-white/50 dark:border-white/5 space-y-6 relative overflow-hidden">
              <div className="absolute right-0 top-0 w-32 h-32 bg-primary/10 rounded-full blur-2xl pointer-events-none"></div>
              
              <div className="flex justify-between items-center">
                <h3 className="text-lg font-bold flex items-center gap-2">
                  <Award className="w-5 h-5 text-primary" /> Safety Score Metrics
                </h3>
                <span className="px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-bold">Ver. 2.1 Standard</span>
              </div>

              {/* Progress bars illustrating rating details */}
              <div className="space-y-4">
                <div>
                  <div className="flex justify-between text-xs font-bold mb-1">
                    <span>Surveillance Infrastructure (30%)</span>
                    <span>98% Pass Rate</span>
                  </div>
                  <div className="w-full h-2 bg-black/5 dark:bg-white/5 rounded-full overflow-hidden">
                    <div className="h-full bg-primary" style={{ width: "98%" }}></div>
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-xs font-bold mb-1">
                    <span>Staff Background & Certs (30%)</span>
                    <span>100% Verified</span>
                  </div>
                  <div className="w-full h-2 bg-black/5 dark:bg-white/5 rounded-full overflow-hidden">
                    <div className="h-full bg-secondary" style={{ width: "100%" }}></div>
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-xs font-bold mb-1">
                    <span>Medical & Emergency Readiness (20%)</span>
                    <span>94% Score</span>
                  </div>
                  <div className="w-full h-2 bg-black/5 dark:bg-white/5 rounded-full overflow-hidden">
                    <div className="h-full bg-accent" style={{ width: "94%" }}></div>
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-xs font-bold mb-1">
                    <span>Sanitation, Diet & Allergies (20%)</span>
                    <span>96% Compliance</span>
                  </div>
                  <div className="w-full h-2 bg-black/5 dark:bg-white/5 rounded-full overflow-hidden">
                    <div className="h-full bg-warning" style={{ width: "96%" }}></div>
                  </div>
                </div>
              </div>

              <div className="bg-black/5 dark:bg-white/5 p-4 rounded-2xl flex items-center gap-3">
                <Activity className="w-5 h-5 text-accent animate-pulse flex-shrink-0" />
                <p className="text-xs text-muted-light dark:text-muted-dark leading-relaxed">
                  Compliance data is updated quarterly. Changes in institution licensing trigger automatic rating re-evaluations.
                </p>
              </div>

            </div>

          </div>
        </section>

        {/* 11. Mobile App Section */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 mb-12">
          <div className="glass-panel bg-gradient-premium text-white rounded-3xl border border-white/10 p-8 sm:p-12 overflow-hidden relative shadow-2xl">
            <div className="grid lg:grid-cols-12 gap-8 items-center relative z-10">
              
              {/* Left Side texts */}
              <div className="lg:col-span-7 space-y-6">
                <span className="px-3.5 py-1.5 rounded-full bg-white/20 text-white text-xs font-bold tracking-wide">
                  Now Available on iOS & Android
                </span>
                <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
                  EduSafe Mobile App: Safety in your pocket
                </h2>
                <p className="text-sm opacity-90 leading-relaxed max-w-lg">
                  Access 24/7 camera streams, receive instant notifications regarding student bus boarding, submit complaints, and review menus on-the-go.
                </p>

                <div className="flex flex-wrap items-center gap-6 pt-2">
                  {/* QR Code box */}
                  <div className="p-3 bg-white rounded-2xl inline-block shadow-md">
                    <div className="relative w-28 h-28">
                       <Image
                        src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'%3E%3Cpath d='M10 10h30v30H10zM50 10h40v10H50zM50 30h20v15H50zM60 10h10v20H60zM10 50h15v20H10zM35 50h5v40h-5zM10 80h30v10H10zM50 50h40v40H50z' fill='%230F172A'/%3E%3C/svg%3E"
                        alt="QR Code"
                        fill
                      />
                    </div>
                  </div>
                  
                  <div className="space-y-3">
                    <p className="text-xs font-semibold opacity-90 max-w-xs">
                      Scan the QR code with your mobile camera to download the verified app immediately.
                    </p>
                    <div className="flex gap-3">
                      <button 
                        onClick={() => triggerAlert("Redirecting to App Store...")}
                        className="px-4 py-2 bg-white text-black font-bold text-xs rounded-xl hover:bg-white/95 transition-colors shadow-md"
                      >
                        App Store
                      </button>
                      <button 
                        onClick={() => triggerAlert("Redirecting to Google Play...")}
                        className="px-4 py-2 bg-white text-black font-bold text-xs rounded-xl hover:bg-white/95 transition-colors shadow-md"
                      >
                        Google Play
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Right Side Mockup */}
              <div className="lg:col-span-5 relative w-full h-[320px] md:h-[400px] flex justify-center lg:justify-end overflow-visible">
                <div className="relative w-[230px] h-[450px] lg:-bottom-20 rounded-[36px] overflow-hidden shadow-2xl border-6 border-slate-900 bg-white shadow-black/40">
                   <Image
                    src="/app_mockup.png"
                    alt="EduSafe Mobile App Dashboard"
                    fill
                    style={{ objectFit: "cover" }}
                  />
                </div>
              </div>

            </div>
          </div>
        </section>

        {/* 12. Modern Multi-Column Footer */}
        <footer className="bg-slate-50 dark:bg-card-dark border-t border-border-light dark:border-border-dark pt-16 pb-12 transition-colors duration-300">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid gap-8 sm:grid-cols-2 md:grid-cols-4 lg:grid-cols-6 mb-12">
              
              {/* Column 1: Brand & Desc */}
              <div className="lg:col-span-2 space-y-4">
                <div className="flex items-center gap-3 cursor-pointer" onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}>
                  <div className="w-10 h-10 rounded-xl bg-gradient-premium flex items-center justify-center">
                    <Shield className="w-5.5 h-5.5 text-white" />
                  </div>
                  <span className="text-lg font-bold text-text-light dark:text-text-dark">EduSafe</span>
                </div>
                <p className="text-xs text-muted-light dark:text-muted-dark leading-relaxed max-w-xs">
                  Evaluating trust, verifying quality, and certifying safety across Uzbekistan educational institutions. Supporting families to choose with absolute confidence.
                </p>
                <div className="flex items-center gap-4 text-xs font-semibold text-muted-light dark:text-muted-dark pt-2">
                  <a href="mailto:info@edusafe.uz" className="hover:text-primary transition-colors flex items-center gap-1">
                    <Mail className="w-3.5 h-3.5" /> info@edusafe.uz
                  </a>
                  <a href="tel:+998712000000" className="hover:text-primary transition-colors flex items-center gap-1">
                    <Phone className="w-3.5 h-3.5" /> +998 71 200 0000
                  </a>
                </div>
              </div>

              {/* Column 2: Platform links */}
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider mb-4 text-text-light dark:text-text-dark">Platform</h4>
                <ul className="space-y-3.5 text-xs text-muted-light dark:text-muted-dark">
                  <li><a href="#search" className="hover:text-primary transition-colors">Kindergarten Directory</a></li>
                  <li><a href="#search" className="hover:text-primary transition-colors">School Catalog</a></li>
                  <li><a href="#districts" className="hover:text-primary transition-colors">Tashkent District Explorer</a></li>
                  <li><a href="#ai-recommendation" className="hover:text-primary transition-colors">AI Finder Quiz</a></li>
                </ul>
              </div>

              {/* Column 3: Safety Code info */}
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider mb-4 text-text-light dark:text-text-dark">Safety Standards</h4>
                <ul className="space-y-3.5 text-xs text-muted-light dark:text-muted-dark">
                  <li><a href="#safety" className="hover:text-primary transition-colors">Verification Code</a></li>
                  <li><a href="#safety" className="hover:text-primary transition-colors">Complaints Moderation</a></li>
                  <li><a href="#features" className="hover:text-primary transition-colors">Live CCTV Rules</a></li>
                  <li><a href="#safety" className="hover:text-primary transition-colors">Rating Formulation</a></li>
                </ul>
              </div>

              {/* Column 4: Institutional services */}
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider mb-4 text-text-light dark:text-text-dark">For Institutions</h4>
                <ul className="space-y-3.5 text-xs text-muted-light dark:text-muted-dark">
                  <li><button onClick={() => triggerAlert("Institution registration request has been logged.")} className="hover:text-primary text-left transition-colors">Claim Institution Page</button></li>
                  <li><button onClick={() => triggerAlert("Verification audit scheduling is coming soon.")} className="hover:text-primary text-left transition-colors">Schedule Safety Audit</button></li>
                  <li><button onClick={() => triggerAlert("Premium plan highlights coming soon.")} className="hover:text-primary text-left transition-colors">Premium Listings</button></li>
                  <li><button onClick={() => triggerAlert("Operator support portal coming soon.")} className="hover:text-primary text-left transition-colors">Portal Help</button></li>
                </ul>
              </div>

              {/* Column 5: Newsletter */}
              <div className="lg:col-span-2 space-y-4">
                <h4 className="text-xs font-bold uppercase tracking-wider text-text-light dark:text-text-dark">Weekly Safety Alert</h4>
                <p className="text-xs text-muted-light dark:text-muted-dark leading-relaxed">
                  Join 12,000+ parents. Receive safety alerts, license suspension reports, and educational reviews monthly.
                </p>
                <form onSubmit={handleNewsletter} className="flex gap-2">
                  <input
                    type="email"
                    required
                    placeholder="Enter parent email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    disabled={newsletterSubscribed}
                    className="flex-grow px-3.5 py-2.5 rounded-xl bg-black/5 dark:bg-white/5 border border-transparent focus:border-primary/20 text-xs outline-none transition-all"
                  />
                  <button
                    type="submit"
                    disabled={newsletterSubscribed}
                    className="px-4 py-2.5 rounded-xl bg-primary hover:bg-primary/95 text-white text-xs font-bold transition-all flex items-center justify-center"
                  >
                    {newsletterSubscribed ? "Joined" : "Join"}
                  </button>
                </form>
              </div>

            </div>

            {/* Sub-footer Copyright */}
            <div className="border-t border-border-light dark:border-border-dark pt-8 flex flex-col md:flex-row justify-between items-center gap-4 text-xs text-muted-light dark:text-muted-dark">
              <p>© {new Date().getFullYear()} EduSafe Uzbekistan. All rights reserved.</p>
              <div className="flex gap-6">
                <button onClick={() => triggerAlert("Privacy Policy details...")} className="hover:text-primary transition-colors">Privacy Policy</button>
                <button onClick={() => triggerAlert("Terms of Service details...")} className="hover:text-primary transition-colors">Terms of Service</button>
              </div>
            </div>

          </div>
        </footer>

        {/* Auth Modal (Sign In / Sign Up) */}
        {isAuthOpen && (
          <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
            <div className="relative glass-panel dark:glass-panel bg-white dark:bg-card-dark rounded-3xl border border-white/30 dark:border-white/5 shadow-2xl max-w-md w-full p-6 sm:p-8">
              
              <button 
                onClick={() => {
                  setIsAuthOpen(false);
                  setAuthError("");
                  setAuthSuccess("");
                }}
                className="absolute top-6 right-6 p-2 rounded-xl bg-black/5 dark:bg-white/5 text-muted-light dark:text-muted-dark hover:text-text-light dark:hover:text-text-dark transition-colors"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="flex bg-black/5 dark:bg-white/5 p-1 rounded-2xl mb-6">
                <button
                  onClick={() => { setAuthTab("signin"); setAuthError(""); setAuthSuccess(""); }}
                  className={`w-1/2 py-2.5 rounded-xl font-bold text-xs tracking-wide transition-all ${
                    authTab === "signin" 
                    ? "bg-white dark:bg-card-dark text-primary shadow-sm" 
                    : "text-muted-light dark:text-muted-dark"
                  }`}
                >
                  Sign In
                </button>
                <button
                  onClick={() => { setAuthTab("signup"); setAuthError(""); setAuthSuccess(""); }}
                  className={`w-1/2 py-2.5 rounded-xl font-bold text-xs tracking-wide transition-all ${
                    authTab === "signup" 
                    ? "bg-white dark:bg-card-dark text-primary shadow-sm" 
                    : "text-muted-light dark:text-muted-dark"
                  }`}
                >
                  Sign Up
                </button>
              </div>

              <h3 className="text-xl font-bold text-text-light dark:text-text-dark mb-4 text-center">
                {authTab === "signin" ? "Sign In to EduSafe" : "Create Account"}
              </h3>

              {authError && (
                <div className="mb-4 p-3.5 rounded-xl bg-danger/10 border border-danger/20 text-xs font-semibold text-danger flex items-center gap-2">
                  <AlertCircle className="w-4.5 h-4.5 flex-shrink-0" />
                  {authError}
                </div>
              )}

              {authSuccess && (
                <div className="mb-4 p-3.5 rounded-xl bg-accent/10 border border-accent/20 text-xs font-semibold text-accent flex items-center gap-2">
                  <CheckCircle className="w-4.5 h-4.5 flex-shrink-0" />
                  {authSuccess}
                </div>
              )}

              {authTab === "signin" ? (
                /* Sign In Form */
                <form onSubmit={(e) => {
                  e.preventDefault();
                  const res = db.authenticateUser(authEmail, authPassword);
                  if (res.success) {
                    setAuthSuccess("Authenticated successfully!");
                    setTimeout(() => {
                      setCurrentUser(res.user);
                      setIsAuthOpen(false);
                      setAuthEmail("");
                      setAuthPassword("");
                      setAuthSuccess("");
                      triggerAlert(`Welcome back, ${res.user.name}!`);
                    }, 800);
                  } else {
                    setAuthError(res.message);
                  }
                }} className="space-y-4">
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[10px] font-bold text-muted-light dark:text-muted-dark uppercase tracking-wider">Email Address</label>
                    <input
                      type="email"
                      required
                      placeholder="e.g. admin@edusafe.uz"
                      value={authEmail}
                      onChange={(e) => setAuthEmail(e.target.value)}
                      className="w-full px-4 py-3 rounded-xl bg-black/5 dark:bg-white/5 border border-transparent focus:border-primary/20 outline-none text-xs text-text-light dark:text-text-dark font-medium"
                    />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[10px] font-bold text-muted-light dark:text-muted-dark uppercase tracking-wider">Password</label>
                    <input
                      type="password"
                      required
                      placeholder="Enter password"
                      value={authPassword}
                      onChange={(e) => setAuthPassword(e.target.value)}
                      className="w-full px-4 py-3 rounded-xl bg-black/5 dark:bg-white/5 border border-transparent focus:border-primary/20 outline-none text-xs text-text-light dark:text-text-dark font-medium"
                    />
                  </div>
                  <button
                    type="submit"
                    className="w-full py-3.5 mt-2 rounded-xl bg-gradient-premium hover:shadow-lg text-white font-bold text-xs tracking-wider uppercase text-center block transition-all"
                  >
                    Authenticate
                  </button>
                  <p className="text-[10px] text-center text-muted-light dark:text-muted-dark leading-relaxed">
                    Demo Admin: <span className="font-bold text-primary">admin@edusafe.uz / admin123</span><br/>
                    Demo Parent: <span className="font-bold text-primary">sitora@parent.uz / parent123</span>
                  </p>
                </form>
              ) : (
                /* Sign Up Form */
                <form onSubmit={(e) => {
                  e.preventDefault();
                  const res = db.registerUser(authName, authEmail, authPassword, authRole);
                  if (res.success) {
                    setAuthSuccess("Registration successful! Logging in...");
                    setTimeout(() => {
                      db.authenticateUser(authEmail, authPassword);
                      setCurrentUser(res.user);
                      setIsAuthOpen(false);
                      setAuthName("");
                      setAuthEmail("");
                      setAuthPassword("");
                      setAuthRole("parent");
                      setAuthSuccess("");
                      triggerAlert(`Account created! Welcome, ${res.user.name}.`);
                    }, 800);
                  } else {
                    setAuthError(res.message);
                  }
                }} className="space-y-4">
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[10px] font-bold text-muted-light dark:text-muted-dark uppercase tracking-wider">Full Name</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Sitora Alimova"
                      value={authName}
                      onChange={(e) => setAuthName(e.target.value)}
                      className="w-full px-4 py-3 rounded-xl bg-black/5 dark:bg-white/5 border border-transparent focus:border-primary/20 outline-none text-xs text-text-light dark:text-text-dark font-medium"
                    />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[10px] font-bold text-muted-light dark:text-muted-dark uppercase tracking-wider">Email Address</label>
                    <input
                      type="email"
                      required
                      placeholder="e.g. parent@edusafe.uz"
                      value={authEmail}
                      onChange={(e) => setAuthEmail(e.target.value)}
                      className="w-full px-4 py-3 rounded-xl bg-black/5 dark:bg-white/5 border border-transparent focus:border-primary/20 outline-none text-xs text-text-light dark:text-text-dark font-medium"
                    />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[10px] font-bold text-muted-light dark:text-muted-dark uppercase tracking-wider">Password</label>
                    <input
                      type="password"
                      required
                      placeholder="Min 6 characters"
                      value={authPassword}
                      onChange={(e) => setAuthPassword(e.target.value)}
                      className="w-full px-4 py-3 rounded-xl bg-black/5 dark:bg-white/5 border border-transparent focus:border-primary/20 outline-none text-xs text-text-light dark:text-text-dark font-medium"
                    />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[10px] font-bold text-muted-light dark:text-muted-dark uppercase tracking-wider">Account Role</label>
                    <div className="flex gap-4">
                      <label className="flex items-center gap-2 text-xs font-semibold cursor-pointer">
                        <input
                          type="radio"
                          name="role"
                          value="parent"
                          checked={authRole === "parent"}
                          onChange={() => setAuthRole("parent")}
                          className="w-4 h-4 text-primary"
                        />
                        Parent profile
                      </label>
                      <label className="flex items-center gap-2 text-xs font-semibold cursor-pointer">
                        <input
                          type="radio"
                          name="role"
                          value="admin"
                          checked={authRole === "admin"}
                          onChange={() => setAuthRole("admin")}
                          className="w-4 h-4 text-primary"
                        />
                        School Admin
                      </label>
                    </div>
                  </div>
                  <button
                    type="submit"
                    className="w-full py-3.5 mt-2 rounded-xl bg-gradient-premium hover:shadow-lg text-white font-bold text-xs tracking-wider uppercase text-center block transition-all"
                  >
                    Create Account
                  </button>
                </form>
              )}

            </div>
          </div>
        )}

      </div>
    </>
  );
}

// Inline fallback icon components
function MessageSquareHeartIcon(props) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
      <path d="M14.5 9.5 12 12l-2.5-2.5" />
    </svg>
  );
}
