import { institutions as mockInsts, reviews as mockRevs, defaultUsers } from "./mockData";

// Helper to check if window is available (client-side)
const isClient = () => typeof window !== "undefined";

export const db = {
  // Initialize standard records if not present
  init: () => {
    if (!isClient()) return;
    
    if (!localStorage.getItem("edusafe_institutions")) {
      localStorage.setItem("edusafe_institutions", JSON.stringify(mockInsts));
    }
    if (!localStorage.getItem("edusafe_reviews")) {
      localStorage.setItem("edusafe_reviews", JSON.stringify(mockRevs));
    }
    if (!localStorage.getItem("edusafe_users")) {
      localStorage.setItem("edusafe_users", JSON.stringify(defaultUsers));
    }
  },

  // Institutions CRUD
  getInstitutions: () => {
    if (!isClient()) return mockInsts;
    db.init();
    try {
      return JSON.parse(localStorage.getItem("edusafe_institutions")) || mockInsts;
    } catch (e) {
      return mockInsts;
    }
  },

  saveInstitution: (inst) => {
    if (!isClient()) return;
    db.init();
    const insts = db.getInstitutions();
    
    if (inst.id) {
      // Edit mode
      const idx = insts.findIndex((i) => i.id === inst.id);
      if (idx !== -1) {
        insts[idx] = { ...insts[idx], ...inst };
      }
    } else {
      // Create mode
      const newId = "inst-" + Math.floor(Math.random() * 1000000);
      const newInst = {
        ...inst,
        id: newId,
        verified: inst.verified ?? false,
        rating: inst.rating || 5.0,
        reviewCount: inst.reviewCount || 0,
        safetyDetails: inst.safetyDetails || {
          cameras: "Surveillance standards pending inspection",
          security: "Perimeter controls evaluation pending",
          medical: "First aid kits and on-call response configured",
          nutrition: "Food standards compliance under review"
        }
      };
      insts.push(newInst);
    }
    localStorage.setItem("edusafe_institutions", JSON.stringify(insts));
  },

  deleteInstitution: (id) => {
    if (!isClient()) return;
    db.init();
    const insts = db.getInstitutions().filter((i) => i.id !== id);
    localStorage.setItem("edusafe_institutions", JSON.stringify(insts));
  },

  // Reviews Moderation
  getReviews: () => {
    if (!isClient()) return mockRevs;
    db.init();
    try {
      return JSON.parse(localStorage.getItem("edusafe_reviews")) || mockRevs;
    } catch (e) {
      return mockRevs;
    }
  },

  addReview: (review) => {
    if (!isClient()) return;
    db.init();
    const revs = db.getReviews();
    const newRev = {
      id: "rev-" + Math.floor(Math.random() * 1000000),
      avatar: `https://images.unsplash.com/photo-${[
        "1534528741775-53994a69daeb",
        "1507003211169-0a1dd7228f2d",
        "1494790108377-be9c29b29330",
        "1500648767791-00dcc994a43e"
      ][Math.floor(Math.random() * 4)]}?auto=format&fit=crop&q=80&w=150`,
      ...review
    };
    revs.unshift(newRev);
    localStorage.setItem("edusafe_reviews", JSON.stringify(revs));
    
    // Update institution review count
    const insts = db.getInstitutions();
    const idx = insts.findIndex((i) => i.name === review.institution);
    if (idx !== -1) {
      insts[idx].reviewCount += 1;
      localStorage.setItem("edusafe_institutions", JSON.stringify(insts));
    }
  },

  deleteReview: (id) => {
    if (!isClient()) return;
    db.init();
    const revs = db.getReviews().filter((r) => r.id !== id);
    localStorage.setItem("edusafe_reviews", JSON.stringify(revs));
  },

  // User Management
  getUsers: () => {
    if (!isClient()) return defaultUsers;
    db.init();
    try {
      return JSON.parse(localStorage.getItem("edusafe_users")) || defaultUsers;
    } catch (e) {
      return defaultUsers;
    }
  },

  registerUser: (name, email, password, role = "parent") => {
    if (!isClient()) return { success: false, message: "Server error" };
    db.init();
    const users = db.getUsers();
    
    if (users.some((u) => u.email === email)) {
      return { success: false, message: "Email is already registered." };
    }

    const newUser = {
      id: "user-" + Math.floor(Math.random() * 1000000),
      name,
      email,
      password,
      role
    };

    users.push(newUser);
    localStorage.setItem("edusafe_users", JSON.stringify(users));
    return { success: true, user: newUser };
  },

  authenticateUser: (email, password) => {
    if (!isClient()) return { success: false, message: "Server error" };
    db.init();
    const users = db.getUsers();
    const found = users.find((u) => u.email === email && u.password === password);
    
    if (found) {
      localStorage.setItem("edusafe_current_user", JSON.stringify(found));
      return { success: true, user: found };
    }
    return { success: false, message: "Invalid email or password." };
  },

  getCurrentUser: () => {
    if (!isClient()) return null;
    try {
      const user = localStorage.getItem("edusafe_current_user");
      return user ? JSON.parse(user) : null;
    } catch (e) {
      return null;
    }
  },

  logout: () => {
    if (!isClient()) return;
    localStorage.removeItem("edusafe_current_user");
  }
};
