import { useState, useEffect } from "react";
import Head from "next/head";
import Link from "next/link";
import { useRouter } from "next/router";
import {
  Shield,
  Plus,
  Trash2,
  Edit,
  CheckCircle,
  XCircle,
  ArrowLeft,
  Search,
  SlidersHorizontal,
  DollarSign,
  Activity,
  Award,
  Users,
  MessageSquare,
  Sparkles,
  MapPin,
  Eye,
  LogOut,
  Moon,
  Sun,
  X,
  FileCheck
} from "lucide-react";
import { db } from "../data/db";
import { districts } from "../data/mockData";

export default function AdminDashboard() {
  const router = useRouter();

  // Authentication status
  const [adminUser, setAdminUser] = useState(null);
  const [loadingAuth, setLoadingAuth] = useState(true);

  // Database states
  const [institutions, setInstitutions] = useState([]);
  const [reviews, setReviews] = useState([]);

  // UI state
  const [activeTab, setActiveTab] = useState("listings"); // "listings" | "reviews" | "audits"
  const [searchQuery, setSearchQuery] = useState("");
  const [filterType, setFilterType] = useState("");
  
  // Modals state
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingInst, setEditingInst] = useState(null); // null if adding, inst object if editing
  
  // Alerts
  const [alertOpen, setAlertOpen] = useState(false);
  const [alertText, setAlertText] = useState("");

  // Dark mode
  const [darkMode, setDarkMode] = useState(false);

  // Form Fields
  const [formName, setFormName] = useState("");
  const [formType, setFormType] = useState("kindergarten");
  const [formDistrict, setFormDistrict] = useState("Mirzo Ulug'bek");
  const [formPrice, setFormPrice] = useState("");
  const [formLanguages, setFormLanguages] = useState(["Uzbek"]);
  const [formAgeMin, setFormAgeMin] = useState("3");
  const [formAgeMax, setFormAgeMax] = useState("6");
  const [formSafetyScore, setFormSafetyScore] = useState("95");
  const [formImage, setFormImage] = useState("");
  const [formDescription, setFormDescription] = useState("");
  const [formAddress, setFormAddress] = useState("");
  const [formVerified, setFormVerified] = useState(true);
  
  // Custom Safety Details
  const [formCameras, setFormCameras] = useState("24/7 Live Stream HD Camera access for parents");
  const [formSecurity, setFormSecurity] = useState("Double-perimeter professional guard gate & ID scanners");
  const [formMedical, setFormMedical] = useState("Full-time pediatrician & child psychologist on premise");
  const [formNutrition, setFormNutrition] = useState("5-meals a day organic halal nutrition supervised by child dietician");
  
  // Available features checkboxes
  const [formFeatures, setFormFeatures] = useState(["Psychologist", "Languages"]);

  // Authentication check
  useEffect(() => {
    const user = db.getCurrentUser();
    if (!user || user.role !== "admin") {
      router.push("/");
    } else {
      setAdminUser(user);
      setLoadingAuth(false);
    }

    // Load data
    setInstitutions(db.getInstitutions());
    setReviews(db.getReviews());

    // Dark Mode check
    const savedTheme = localStorage.getItem("theme");
    if (savedTheme === "dark") {
      setDarkMode(true);
      document.documentElement.classList.add("dark");
    } else {
      setDarkMode(false);
      document.documentElement.classList.remove("dark");
    }
  }, []);

  const triggerAlert = (text) => {
    setAlertText(text);
    setAlertOpen(true);
    setTimeout(() => setAlertOpen(false), 3000);
  };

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

  const handleLogout = () => {
    db.logout();
    router.push("/");
  };

  // Open Form for Adding
  const openAddModal = () => {
    setEditingInst(null);
    setFormName("");
    setFormType("kindergarten");
    setFormDistrict("Mirzo Ulug'bek");
    setFormPrice("3500000");
    setFormLanguages(["English", "Uzbek"]);
    setFormAgeMin("3");
    setFormAgeMax("6");
    setFormSafetyScore("96");
    setFormImage("");
    setFormDescription("Premium early development kindergarten providing modern facilities and strict security protocols.");
    setFormAddress("10 Amir Temur Ave, Tashkent");
    setFormVerified(true);
    setFormFeatures(["Psychologist", "Languages", "Sports"]);
    setFormCameras("24/7 Live Stream HD Camera access for parents");
    setFormSecurity("Double-perimeter professional guard gate & ID scanners");
    setFormMedical("Full-time pediatrician & child psychologist on premise");
    setFormNutrition("5-meals a day organic halal nutrition supervised by child dietician");
    setIsFormOpen(true);
  };

  // Open Form for Editing
  const openEditModal = (inst) => {
    setEditingInst(inst);
    setFormName(inst.name);
    setFormType(inst.type);
    setFormDistrict(inst.district);
    setFormPrice(inst.price.toString());
    setFormLanguages(inst.languages);
    setFormAgeMin(inst.ageMin.toString());
    setFormAgeMax(inst.ageMax.toString());
    setFormSafetyScore(inst.safetyScore.toString());
    setFormImage(inst.image);
    setFormDescription(inst.description);
    setFormAddress(inst.address);
    setFormVerified(inst.verified);
    setFormFeatures(inst.features);
    setFormCameras(inst.safetyDetails.cameras);
    setFormSecurity(inst.safetyDetails.security);
    setFormMedical(inst.safetyDetails.medical);
    setFormNutrition(inst.safetyDetails.nutrition);
    setIsFormOpen(true);
  };

  // Delete Institution
  const handleDeleteInst = (id, name) => {
    if (confirm(`Are you sure you want to delete ${name}?`)) {
      db.deleteInstitution(id);
      setInstitutions(db.getInstitutions());
      triggerAlert(`${name} was deleted successfully.`);
    }
  };

  // Quick Toggle Verification badge
  const toggleVerification = (inst) => {
    const updated = { ...inst, verified: !inst.verified };
    db.saveInstitution(updated);
    setInstitutions(db.getInstitutions());
    triggerAlert(`Verification status updated for ${inst.name}.`);
  };

  // Delete Review
  const handleDeleteReview = (id, author) => {
    if (confirm(`Delete review from ${author}?`)) {
      db.deleteReview(id);
      setReviews(db.getReviews());
      triggerAlert("Review deleted successfully.");
    }
  };

  // Form Submit
  const handleFormSubmit = (e) => {
    e.preventDefault();

    // Validate
    if (!formName || !formPrice) {
      triggerAlert("Please enter a name and price.");
      return;
    }

    // Default image if empty
    const imgUrl = formImage || (formType === "kindergarten" 
      ? "https://images.unsplash.com/photo-1576085898323-218337e3343c?auto=format&fit=crop&q=80&w=600"
      : "https://images.unsplash.com/photo-1546410531-bb4caa6b424d?auto=format&fit=crop&q=80&w=600");

    const instData = {
      name: formName,
      type: formType,
      district: formDistrict,
      price: parseInt(formPrice, 10),
      priceLabel: `${(parseInt(formPrice, 10) / 1000000).toFixed(1)}M UZS / mo`,
      languages: formLanguages,
      ageMin: parseInt(formAgeMin, 10),
      ageMax: parseInt(formAgeMax, 10),
      ageLabel: `${formAgeMin} - ${formAgeMax} years`,
      rating: editingInst ? editingInst.rating : 5.0,
      reviewCount: editingInst ? editingInst.reviewCount : 0,
      safetyScore: parseInt(formSafetyScore, 10),
      features: formFeatures,
      image: imgUrl,
      description: formDescription,
      address: formAddress,
      verified: formVerified,
      safetyDetails: {
        cameras: formCameras,
        security: formSecurity,
        medical: formMedical,
        nutrition: formNutrition
      }
    };

    if (editingInst) {
      instData.id = editingInst.id;
    }

    db.saveInstitution(instData);
    setInstitutions(db.getInstitutions());
    setIsFormOpen(false);
    triggerAlert(editingInst ? "Institution updated successfully!" : "New Institution added successfully!");
  };

  // Features checkbox toggle
  const toggleFeatureCheckbox = (feat) => {
    if (formFeatures.includes(feat)) {
      setFormFeatures(formFeatures.filter(f => f !== feat));
    } else {
      setFormFeatures([...formFeatures, feat]);
    }
  };

  // Languages checkbox toggle
  const toggleLanguageCheckbox = (lang) => {
    if (formLanguages.includes(lang)) {
      setFormLanguages(formLanguages.filter(l => l !== lang));
    } else {
      setFormLanguages([...formLanguages, lang]);
    }
  };

  // Filter listings
  const filteredInstitutions = institutions.filter((inst) => {
    // search filter
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      if (!inst.name.toLowerCase().includes(q) && !inst.district.toLowerCase().includes(q)) return false;
    }
    // type filter
    if (filterType && inst.type !== filterType) return false;

    return true;
  });

  // Calculate KPIs
  const avgSafetyScore = institutions.length > 0 
    ? Math.round(institutions.reduce((acc, i) => acc + i.safetyScore, 0) / institutions.length) 
    : 0;

  if (loadingAuth) {
    return (
      <div className="min-h-screen bg-bg-light dark:bg-bg-dark flex items-center justify-center">
        <div className="text-center space-y-4">
          <Shield className="w-10 h-10 text-primary animate-spin mx-auto" />
          <p className="text-xs font-semibold text-muted-light">Authenticating admin session...</p>
        </div>
      </div>
    );
  }

  return (
    <>
      <Head>
        <title>EduSafe Admin — Premium Management Console</title>
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
      </Head>

      <div className="min-h-screen bg-bg-light dark:bg-bg-dark transition-colors duration-300 font-sans antialiased text-text-light dark:text-text-dark bg-gradient-mesh">
        
        {/* Floating Custom Alerts */}
        {alertOpen && (
          <div className="fixed top-8 left-1/2 transform -translate-x-1/2 z-50 glass-panel dark:glass-panel bg-white/95 dark:bg-card-dark/95 border border-primary/20 rounded-2xl py-3.5 px-6 shadow-2xl flex items-center gap-3 animate-bounce">
            <CheckCircle className="w-5 h-5 text-accent" />
            <p className="text-sm font-semibold">{alertText}</p>
          </div>
        )}

        {/* Admin Header Navbar */}
        <header className="glass-nav sticky top-0 z-30 w-full transition-all duration-300">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between h-20">
              
              {/* Logo block */}
              <div className="flex items-center gap-3">
                <Link href="/" className="flex items-center gap-3 cursor-pointer">
                  <div className="relative flex items-center justify-center w-10 h-10 rounded-xl bg-gradient-premium shadow-md">
                    <Shield className="w-5.5 h-5.5 text-white" />
                  </div>
                  <span className="text-lg font-bold tracking-tight">
                    EduSafe<span className="text-primary">.uz</span>
                    <span className="ml-2 text-[10px] font-bold py-0.5 px-2 bg-secondary/15 text-secondary rounded-lg">ADMIN</span>
                  </span>
                </Link>
              </div>

              {/* Navigation link triggers */}
              <div className="flex items-center gap-3 sm:gap-4">
                
                {/* Theme Switch */}
                <button
                  onClick={toggleTheme}
                  className="p-2.5 rounded-full hover:bg-black/5 dark:hover:bg-white/5 text-muted-light dark:text-muted-dark hover:text-text-light dark:hover:text-text-dark transition-all duration-300"
                >
                  {darkMode ? <Sun className="w-5 h-5 text-warning" /> : <Moon className="w-5 h-5" />}
                </button>

                {/* Back to Site */}
                <Link 
                  href="/" 
                  className="hidden sm:inline-flex items-center gap-1.5 text-xs font-semibold px-4 py-2.5 rounded-xl hover:bg-black/5 dark:hover:bg-white/5 transition-colors border border-border-light dark:border-border-dark"
                >
                  <ArrowLeft className="w-4 h-4" /> Return to Website
                </Link>

                {/* Logout Button */}
                <button
                  onClick={handleLogout}
                  className="p-2.5 rounded-xl border border-danger/20 hover:bg-danger/5 text-danger flex items-center gap-1 text-xs font-bold transition-all"
                  aria-label="Logout"
                >
                  <LogOut className="w-4 h-4" /> <span className="hidden sm:inline">Sign Out</span>
                </button>

              </div>
            </div>
          </div>
        </header>

        {/* Dashboard Main container */}
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          
          {/* Welcome Dashboard greeting */}
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
            <div>
              <h1 className="text-3xl font-extrabold tracking-tight">Operational Dashboard</h1>
              <p className="text-sm text-muted-light dark:text-muted-dark mt-1">
                Connected as <span className="font-semibold text-primary">{adminUser?.name}</span> • Managed Database
              </p>
            </div>

            <button
              onClick={openAddModal}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-primary hover:bg-primary/95 text-white text-xs font-bold transition-all hover:shadow-lg hover:shadow-primary/20"
            >
              <Plus className="w-4.5 h-4.5" /> Add New Institution
            </button>
          </div>

          {/* KPI Analytics Cards */}
          <section className="grid gap-6 grid-cols-2 lg:grid-cols-4 mb-10">
            
            {/* KPI 1 */}
            <div className="glass-panel p-5 rounded-2xl border border-white/40 dark:border-white/5 flex items-center justify-between">
              <div>
                <span className="text-[10px] font-bold text-muted-light dark:text-muted-dark uppercase tracking-wider">Total Listings</span>
                <h3 className="text-2xl font-extrabold text-primary mt-1">{institutions.length}</h3>
                <p className="text-[10px] text-accent mt-1 font-semibold">Active institutions</p>
              </div>
              <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary">
                <Award className="w-5 h-5" />
              </div>
            </div>

            {/* KPI 2 */}
            <div className="glass-panel p-5 rounded-2xl border border-white/40 dark:border-white/5 flex items-center justify-between">
              <div>
                <span className="text-[10px] font-bold text-muted-light dark:text-muted-dark uppercase tracking-wider">Avg Safety Rating</span>
                <h3 className="text-2xl font-extrabold text-secondary mt-1">{avgSafetyScore}%</h3>
                <p className="text-[10px] text-accent mt-1 font-semibold">Verification compliance</p>
              </div>
              <div className="w-10 h-10 rounded-xl bg-secondary/10 flex items-center justify-center text-secondary">
                <Activity className="w-5 h-5 animate-pulse" />
              </div>
            </div>

            {/* KPI 3 */}
            <div className="glass-panel p-5 rounded-2xl border border-white/40 dark:border-white/5 flex items-center justify-between">
              <div>
                <span className="text-[10px] font-bold text-muted-light dark:text-muted-dark uppercase tracking-wider">Total Reviews</span>
                <h3 className="text-2xl font-extrabold text-accent mt-1">{reviews.length}</h3>
                <p className="text-[10px] text-accent mt-1 font-semibold">100% verified parent audits</p>
              </div>
              <div className="w-10 h-10 rounded-xl bg-accent/10 flex items-center justify-center text-accent">
                <MessageSquare className="w-5 h-5" />
              </div>
            </div>

            {/* KPI 4 */}
            <div className="glass-panel p-5 rounded-2xl border border-white/40 dark:border-white/5 flex items-center justify-between">
              <div>
                <span className="text-[10px] font-bold text-muted-light dark:text-muted-dark uppercase tracking-wider">Pending Audits</span>
                <h3 className="text-2xl font-extrabold text-warning mt-1">3</h3>
                <p className="text-[10px] text-muted-light dark:text-muted-dark mt-1 font-semibold">Awaiting validation checks</p>
              </div>
              <div className="w-10 h-10 rounded-xl bg-warning/10 flex items-center justify-center text-warning">
                <FileCheck className="w-5 h-5" />
              </div>
            </div>

          </section>

          {/* Tab Selection */}
          <div className="flex border-b border-border-light dark:border-border-dark mb-8">
            <button
              onClick={() => setActiveTab("listings")}
              className={`pb-4 px-6 font-bold text-sm tracking-wide border-b-2 transition-all ${
                activeTab === "listings"
                ? "border-primary text-primary"
                : "border-transparent text-muted-light hover:text-text-light dark:hover:text-text-dark"
              }`}
            >
              Listings ({institutions.length})
            </button>
            <button
              onClick={() => setActiveTab("reviews")}
              className={`pb-4 px-6 font-bold text-sm tracking-wide border-b-2 transition-all ${
                activeTab === "reviews"
                ? "border-primary text-primary"
                : "border-transparent text-muted-light hover:text-text-light dark:hover:text-text-dark"
              }`}
            >
              Moderation Queue ({reviews.length})
            </button>
            <button
              onClick={() => setActiveTab("audits")}
              className={`pb-4 px-6 font-bold text-sm tracking-wide border-b-2 transition-all ${
                activeTab === "audits"
                ? "border-primary text-primary"
                : "border-transparent text-muted-light hover:text-text-light dark:hover:text-text-dark"
              }`}
            >
              Pending Audits (3)
            </button>
          </div>

          {/* TAB CONTENT: Listings */}
          {activeTab === "listings" && (
            <div className="space-y-6">
              
              {/* Listings Search Filter Forms */}
              <div className="glass-panel p-4 rounded-2xl border border-white/30 dark:border-white/5 flex flex-col md:flex-row gap-4 items-center justify-between">
                
                <div className="relative w-full md:max-w-xs">
                  <Search className="absolute left-3.5 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-light" />
                  <input
                    type="text"
                    placeholder="Search name, district..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-black/5 dark:bg-white/5 border border-transparent focus:border-primary/20 text-xs outline-none transition-all text-text-light dark:text-text-dark"
                  />
                </div>

                <div className="flex gap-4 w-full md:w-auto">
                  <select
                    value={filterType}
                    onChange={(e) => setFilterType(e.target.value)}
                    className="w-full md:w-40 px-3 py-2.5 rounded-xl bg-black/5 dark:bg-white/5 border border-transparent outline-none text-xs text-text-light dark:text-text-dark font-medium cursor-pointer"
                  >
                    <option value="" className="text-black dark:text-white bg-bg-light dark:bg-bg-dark">All Types</option>
                    <option value="kindergarten" className="text-black dark:text-white bg-bg-light dark:bg-bg-dark">Kindergartens</option>
                    <option value="school" className="text-black dark:text-white bg-bg-light dark:bg-bg-dark">Schools</option>
                  </select>
                </div>

              </div>

              {/* Data Table */}
              <div className="glass-panel rounded-2xl border border-white/30 dark:border-white/5 overflow-hidden shadow-md">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse min-w-[700px]">
                    <thead>
                      <tr className="bg-black/5 dark:bg-white/5 text-[10px] font-bold text-muted-light dark:text-muted-dark uppercase tracking-wider border-b border-border-light dark:border-border-dark">
                        <th className="py-4.5 px-6">Name</th>
                        <th className="py-4.5 px-6">Type</th>
                        <th className="py-4.5 px-6">District</th>
                        <th className="py-4.5 px-6 text-center">Safety Score</th>
                        <th className="py-4.5 px-6">Monthly Fee</th>
                        <th className="py-4.5 px-6 text-center">Verification Badge</th>
                        <th className="py-4.5 px-6 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border-light dark:divide-border-dark text-xs font-medium">
                      {filteredInstitutions.map((inst) => (
                        <tr key={inst.id} className="hover:bg-black/2 dark:hover:bg-white/2 transition-colors">
                          <td className="py-4 px-6 font-bold text-text-light dark:text-text-dark">
                            {inst.name}
                          </td>
                          <td className="py-4 px-6 text-primary font-bold uppercase text-[10px] tracking-wide">
                            {inst.type}
                          </td>
                          <td className="py-4 px-6 text-muted-light dark:text-muted-dark">
                            {inst.district}
                          </td>
                          <td className="py-4 px-6 text-center">
                            <span className={`px-2.5 py-1 rounded-full font-extrabold text-[11px] ${
                              inst.safetyScore >= 96 
                              ? "bg-accent/10 text-accent" 
                              : inst.safetyScore >= 94 
                                ? "bg-warning/10 text-warning" 
                                : "bg-danger/10 text-danger"
                            }`}>
                              {inst.safetyScore}
                            </span>
                          </td>
                          <td className="py-4 px-6 text-text-light dark:text-text-dark font-semibold">
                            {inst.priceLabel}
                          </td>
                          <td className="py-4 px-6 text-center">
                            <button
                              onClick={() => toggleVerification(inst)}
                              className={`p-1.5 rounded-lg border transition-all ${
                                inst.verified 
                                ? "border-accent/30 bg-accent/10 text-accent" 
                                : "border-border-light dark:border-border-dark bg-black/5 dark:bg-white/5 text-muted-light"
                              }`}
                              title={inst.verified ? "Verified: Click to revoke" : "Not Verified: Click to verify"}
                            >
                              <CheckCircle className="w-4.5 h-4.5" />
                            </button>
                          </td>
                          <td className="py-4 px-6 text-right">
                            <div className="flex justify-end gap-2.5">
                              <button
                                onClick={() => openEditModal(inst)}
                                className="p-2 text-primary hover:bg-primary/10 rounded-lg transition-colors"
                                title="Edit listings details"
                              >
                                <Edit className="w-4.5 h-4.5" />
                              </button>
                              <button
                                onClick={() => handleDeleteInst(inst.id, inst.name)}
                                className="p-2 text-danger hover:bg-danger/10 rounded-lg transition-colors"
                                title="Delete listing"
                              >
                                <Trash2 className="w-4.5 h-4.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

            </div>
          )}

          {/* TAB CONTENT: Reviews Moderation */}
          {activeTab === "reviews" && (
            <div className="grid gap-6 md:grid-cols-2">
              {reviews.map((rev) => (
                <div key={rev.id} className="glass-panel p-5 rounded-2xl border border-white/30 dark:border-white/5 space-y-4 shadow-sm relative">
                  
                  {/* Rating Stars header */}
                  <div className="flex justify-between items-start gap-4">
                    <div className="flex items-center gap-1.5 text-warning">
                      {Array.from({ length: rev.rating }).map((_, i) => (
                        <StarIcon key={i} className="w-4 h-4 fill-warning text-warning" />
                      ))}
                    </div>
                    
                    <button
                      onClick={() => handleDeleteReview(rev.id, rev.author)}
                      className="p-1.5 rounded-lg border border-danger/10 text-danger hover:bg-danger/5 transition-colors absolute top-4 right-4"
                      title="Moderate & Delete review"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <p className="text-xs text-text-light dark:text-text-dark font-medium leading-relaxed italic">
                    "{rev.content}"
                  </p>

                  <div className="flex items-center gap-3 border-t border-border-light dark:border-border-dark pt-3 text-[11px] text-muted-light dark:text-muted-dark">
                    <div className="relative w-8 h-8 rounded-full overflow-hidden border border-primary/20 bg-slate-100 flex-shrink-0">
                      <img src={rev.avatar} alt={rev.author} className="w-full h-full object-cover" />
                    </div>
                    <div>
                      <p className="font-bold text-text-light dark:text-text-dark">{rev.author}</p>
                      <p className="text-[10px]">
                        Reviewing: <span className="text-primary font-bold">{rev.institution}</span>
                      </p>
                    </div>
                  </div>

                </div>
              ))}
            </div>
          )}

          {/* TAB CONTENT: Pending Audits */}
          {activeTab === "audits" && (
            <div className="grid gap-6 md:grid-cols-3">
              {[
                { id: "audit-1", name: "Mirzo Ulug'bek Municipal Kindergarten #14", type: "kindergarten", district: "Mirzo Ulug'bek", date: "Requested: 2 days ago" },
                { id: "audit-2", name: "Tashkent Science Prep Academy", type: "school", district: "Yunusobod", date: "Requested: 4 days ago" },
                { id: "audit-3", name: "Chilonzor Eco-Learning Garden", type: "kindergarten", district: "Chilonzor", date: "Requested: 1 week ago" }
              ].map((audit) => (
                <div key={audit.id} className="glass-panel p-5 rounded-2xl border border-white/30 dark:border-white/5 space-y-4 flex flex-col justify-between shadow-sm">
                  <div>
                    <span className="text-[9px] font-extrabold uppercase bg-warning/15 text-warning px-2.5 py-0.5 rounded-lg">
                      Pending Audit Verification
                    </span>
                    <h3 className="text-sm font-bold text-text-light dark:text-text-dark mt-3 leading-snug">
                      {audit.name}
                    </h3>
                    <p className="text-[11px] text-muted-light dark:text-muted-dark mt-1 flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-primary" /> {audit.district} District
                    </p>
                    <span className="text-[10px] text-muted-light mt-3 block font-semibold">{audit.date}</span>
                  </div>

                  <div className="border-t border-border-light dark:border-border-dark pt-4.5 mt-auto flex gap-3">
                    <button
                      onClick={() => {
                        const score = prompt("Enter verified Safety Score (1-100) to issue verified badge:");
                        if (score) {
                          const num = parseInt(score, 10);
                          if (num > 0 && num <= 100) {
                            // Seed to institution
                            const newInst = {
                              name: audit.name,
                              type: audit.type,
                              district: audit.district,
                              price: 2800000,
                              priceLabel: "2.8M UZS / mo",
                              languages: ["Uzbek", "Russian"],
                              ageMin: 3,
                              ageMax: 6,
                              ageLabel: "3 - 6 years",
                              rating: 5.0,
                              reviewCount: 0,
                              safetyScore: num,
                              features: ["Psychologist", "Music"],
                              image: "https://images.unsplash.com/photo-1576085898323-218337e3343c?auto=format&fit=crop&q=80&w=600",
                              description: "Verification compliance certificate issued. Newly audited kindergarten.",
                              address: "Tashkent, Uzbekistan",
                              verified: true,
                              safetyDetails: {
                                cameras: "Live HD CCTV Parent Portal configured",
                                security: "Checked double guard portals",
                                medical: "Pediatric clinic standard audit passed",
                                nutrition: "Organic nutrition checks complete"
                              }
                            };
                            db.saveInstitution(newInst);
                            setInstitutions(db.getInstitutions());
                            triggerAlert(`Audit Approved! ${audit.name} has been certified.`);
                          } else {
                            triggerAlert("Invalid safety score. Must be between 1 and 100.");
                          }
                        }
                      }}
                      className="w-full py-2.5 rounded-xl bg-accent text-white text-xs font-bold hover:bg-accent/95 transition-all text-center"
                    >
                      Issue Safety Score
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

        </main>

        {/* Edit / Add Modal Form Overlay */}
        {isFormOpen && (
          <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
            <div className="relative glass-panel dark:glass-panel bg-white dark:bg-card-dark rounded-3xl border border-white/30 dark:border-white/5 shadow-2xl max-w-2xl w-full max-h-[85vh] overflow-y-auto p-6 sm:p-8">
              
              <button 
                onClick={() => setIsFormOpen(false)}
                className="absolute top-6 right-6 p-2 rounded-xl bg-black/5 dark:bg-white/5 text-muted-light dark:text-muted-dark hover:text-text-light dark:hover:text-text-dark transition-colors"
              >
                <X className="w-5 h-5" />
              </button>

              <h2 className="text-xl font-extrabold tracking-tight mb-6">
                {editingInst ? `Edit: ${editingInst.name}` : "Add New Educational Institution"}
              </h2>

              <form onSubmit={handleFormSubmit} className="space-y-6">
                
                {/* Form row 1: Name and Type */}
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[10px] font-bold text-muted-light uppercase tracking-wider">Institution Name</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Tashkent Elite School"
                      value={formName}
                      onChange={(e) => setFormName(e.target.value)}
                      className="w-full px-4 py-3 rounded-xl bg-black/5 dark:bg-white/5 border border-transparent focus:border-primary/20 outline-none text-xs font-medium text-text-light dark:text-text-dark"
                    />
                  </div>
                  
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[10px] font-bold text-muted-light uppercase tracking-wider">Type</label>
                    <select
                      value={formType}
                      onChange={(e) => setFormType(e.target.value)}
                      className="w-full px-4 py-3 rounded-xl bg-black/5 dark:bg-white/5 border border-transparent outline-none text-xs font-semibold text-text-light dark:text-text-dark cursor-pointer"
                    >
                      <option value="kindergarten">Kindergarten</option>
                      <option value="school">School</option>
                    </select>
                  </div>
                </div>

                {/* Form row 2: District and Monthly Price */}
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[10px] font-bold text-muted-light uppercase tracking-wider">District</label>
                    <select
                      value={formDistrict}
                      onChange={(e) => setFormDistrict(e.target.value)}
                      className="w-full px-4 py-3 rounded-xl bg-black/5 dark:bg-white/5 border border-transparent outline-none text-xs font-semibold text-text-light dark:text-text-dark cursor-pointer"
                    >
                      {districts.map(d => (
                        <option key={d.name} value={d.name}>{d.name}</option>
                      ))}
                      <option value="Yakkasaroy">Yakkasaroy</option>
                      <option value="Sergeli">Sergeli</option>
                      <option value="Bektemir">Bektemir</option>
                      <option value="Yangihayot">Yangihayot</option>
                      <option value="Uchtepa">Uchtepa</option>
                    </select>
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="text-[10px] font-bold text-muted-light uppercase tracking-wider">Monthly Fee (UZS)</label>
                    <input
                      type="number"
                      required
                      placeholder="e.g. 3500000"
                      value={formPrice}
                      onChange={(e) => setFormPrice(e.target.value)}
                      className="w-full px-4 py-3 rounded-xl bg-black/5 dark:bg-white/5 border border-transparent focus:border-primary/20 outline-none text-xs font-medium text-text-light dark:text-text-dark"
                    />
                  </div>
                </div>

                {/* Form row 3: Languages Checkboxes */}
                <div className="flex flex-col gap-2">
                  <label className="text-[10px] font-bold text-muted-light uppercase tracking-wider">Instruction Languages</label>
                  <div className="flex flex-wrap gap-4 pt-1">
                    {["Uzbek", "Russian", "English"].map((lang) => (
                      <label key={lang} className="flex items-center gap-2 text-xs font-semibold cursor-pointer">
                        <input
                          type="checkbox"
                          checked={formLanguages.includes(lang)}
                          onChange={() => toggleLanguageCheckbox(lang)}
                          className="w-4.5 h-4.5 rounded border-border-light text-primary"
                        />
                        {lang}
                      </label>
                    ))}
                  </div>
                </div>

                {/* Form row 4: Ages and Safety Score */}
                <div className="grid gap-4 sm:grid-cols-3">
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[10px] font-bold text-muted-light uppercase tracking-wider">Age Min (Years)</label>
                    <input
                      type="number"
                      required
                      value={formAgeMin}
                      onChange={(e) => setFormAgeMin(e.target.value)}
                      className="w-full px-4 py-3 rounded-xl bg-black/5 dark:bg-white/5 border border-transparent focus:border-primary/20 outline-none text-xs font-medium text-text-light dark:text-text-dark"
                    />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[10px] font-bold text-muted-light uppercase tracking-wider">Age Max (Years)</label>
                    <input
                      type="number"
                      required
                      value={formAgeMax}
                      onChange={(e) => setFormAgeMax(e.target.value)}
                      className="w-full px-4 py-3 rounded-xl bg-black/5 dark:bg-white/5 border border-transparent focus:border-primary/20 outline-none text-xs font-medium text-text-light dark:text-text-dark"
                    />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[10px] font-bold text-muted-light uppercase tracking-wider">Safety Score (1-100)</label>
                    <input
                      type="number"
                      required
                      min="1"
                      max="100"
                      value={formSafetyScore}
                      onChange={(e) => setFormSafetyScore(e.target.value)}
                      className="w-full px-4 py-3 rounded-xl bg-black/5 dark:bg-white/5 border border-transparent focus:border-primary/20 outline-none text-xs font-medium text-text-light dark:text-text-dark"
                    />
                  </div>
                </div>

                {/* Form row 5: Features Checkboxes */}
                <div className="flex flex-col gap-2">
                  <label className="text-[10px] font-bold text-muted-light uppercase tracking-wider">Facility Amenities</label>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3.5 pt-1">
                    {["Psychologist", "Speech Therapist", "Robotics", "Sports", "Music", "Transportation"].map((feat) => (
                      <label key={feat} className="flex items-center gap-2 text-xs font-semibold cursor-pointer">
                        <input
                          type="checkbox"
                          checked={formFeatures.includes(feat)}
                          onChange={() => toggleFeatureCheckbox(feat)}
                          className="w-4.5 h-4.5 rounded border-border-light text-primary"
                        />
                        {feat}
                      </label>
                    ))}
                  </div>
                </div>

                {/* Form row 6: Photo URL and Address */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] font-bold text-muted-light uppercase tracking-wider">Campus Image URL (Optional)</label>
                  <input
                    type="url"
                    placeholder="https://images.unsplash.com/..."
                    value={formImage}
                    onChange={(e) => setFormImage(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl bg-black/5 dark:bg-white/5 border border-transparent focus:border-primary/20 outline-none text-xs font-medium text-text-light dark:text-text-dark"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] font-bold text-muted-light uppercase tracking-wider">Physical Address</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. 14 Shahriobod St, Tashkent"
                    value={formAddress}
                    onChange={(e) => setFormAddress(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl bg-black/5 dark:bg-white/5 border border-transparent focus:border-primary/20 outline-none text-xs font-medium text-text-light dark:text-text-dark"
                  />
                </div>

                {/* Form row 7: Description */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] font-bold text-muted-light uppercase tracking-wider">Listing Description</label>
                  <textarea
                    required
                    placeholder="Detailed introduction of school curriculum and campus standards..."
                    value={formDescription}
                    onChange={(e) => setFormDescription(e.target.value)}
                    rows={3}
                    className="w-full p-4 rounded-xl bg-black/5 dark:bg-white/5 border border-transparent focus:border-primary/20 outline-none text-xs font-medium text-text-light dark:text-text-dark resize-none"
                  />
                </div>

                {/* Verification parameters details expansion */}
                <div className="border-t border-border-light dark:border-border-dark pt-5 space-y-4">
                  <span className="text-[10px] font-extrabold text-primary uppercase tracking-wider block">
                    Verify Parameters Checklist Overrides
                  </span>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="flex flex-col gap-1.5">
                      <label className="text-[10px] font-bold text-muted-light">Cameras Security</label>
                      <input
                        type="text"
                        value={formCameras}
                        onChange={(e) => setFormCameras(e.target.value)}
                        className="w-full px-3 py-2.5 rounded-lg bg-black/5 dark:bg-white/5 text-[11px] text-text-light dark:text-text-dark border border-transparent"
                      />
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <label className="text-[10px] font-bold text-muted-light">Perimeter Patrol</label>
                      <input
                        type="text"
                        value={formSecurity}
                        onChange={(e) => setFormSecurity(e.target.value)}
                        className="w-full px-3 py-2.5 rounded-lg bg-black/5 dark:bg-white/5 text-[11px] text-text-light dark:text-text-dark border border-transparent"
                      />
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <label className="text-[10px] font-bold text-muted-light">Medical / Pediatric staff</label>
                      <input
                        type="text"
                        value={formMedical}
                        onChange={(e) => setFormMedical(e.target.value)}
                        className="w-full px-3 py-2.5 rounded-lg bg-black/5 dark:bg-white/5 text-[11px] text-text-light dark:text-text-dark border border-transparent"
                      />
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <label className="text-[10px] font-bold text-muted-light">Diet & Kitchen compliance</label>
                      <input
                        type="text"
                        value={formNutrition}
                        onChange={(e) => setFormNutrition(e.target.value)}
                        className="w-full px-3 py-2.5 rounded-lg bg-black/5 dark:bg-white/5 text-[11px] text-text-light dark:text-text-dark border border-transparent"
                      />
                    </div>
                  </div>
                </div>

                {/* Form Buttons */}
                <div className="flex gap-4 border-t border-border-light dark:border-border-dark pt-5">
                  <button
                    type="submit"
                    className="flex-grow py-3.5 rounded-xl bg-primary text-white font-bold text-sm tracking-wide text-center"
                  >
                    {editingInst ? "Apply Changes" : "Create Listing"}
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsFormOpen(false)}
                    className="px-6 py-3.5 rounded-xl border border-border-light dark:border-border-dark text-muted-light font-semibold hover:bg-black/5 dark:hover:bg-white/5 transition-all text-xs"
                  >
                    Cancel
                  </button>
                </div>

              </form>

            </div>
          </div>
        )}

      </div>
    </>
  );
}

// Inline fallback Star Icon
function StarIcon(props) {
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
      <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
    </svg>
  );
}
