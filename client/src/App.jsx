import React, { useState, useEffect, useMemo } from "react";
import {
  Dumbbell,
  Flame,
  Clock,
  Calendar as CalendarIcon,
  Plus,
  Trash2,
  Edit3,
  LogOut,
  Search,
  User,
  Lock,
  Mail,
  CheckCircle2,
  X,
  TrendingUp,
  Settings,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
} from "lucide-react";

const USERS_STORAGE_KEY = "nexusgym_users_v1";
const SESSION_STORAGE_KEY = "nexusgym_session_v1";
const WORKOUTS_STORAGE_PREFIX = "nexusgym_workouts_v1_";
const SETTINGS_STORAGE_PREFIX = "nexusgym_settings_v1_";

const DEFAULT_SETTINGS = {
  unit: "lbs",
  weeklyGoal: 4,
  defaultCategory: "Strength",
  showNotes: true,
};

const todayStr = () => new Date().toISOString().split("T")[0];
const offsetDateStr = (days) =>
  new Date(Date.now() + days * 86400000).toISOString().split("T")[0];

const DEFAULT_WORKOUTS = [
  {
    id: "w-1",
    title: "Barbell Bench Press",
    category: "Strength",
    sets: 4,
    reps: 8,
    weightLbs: 155,
    durationMin: 45,
    date: todayStr(),
    notes: "paused 1s at bottom, felt solid",
  },
  {
    id: "w-2",
    title: "Back Squat",
    category: "Strength",
    sets: 4,
    reps: 6,
    weightLbs: 185,
    durationMin: 50,
    date: offsetDateStr(-1),
    notes: "focus on bracing and depth",
  },
  {
    id: "w-3",
    title: "Tempo Treadmill Run",
    category: "Cardio",
    sets: 1,
    reps: 1,
    weightLbs: 0,
    durationMin: 30,
    date: offsetDateStr(-2),
    notes: "3.5 miles steady pace",
  },
  {
    id: "w-4",
    title: "Weighted Pull-Ups & Rows",
    category: "Strength",
    sets: 3,
    reps: 10,
    weightLbs: 25,
    durationMin: 40,
    date: offsetDateStr(-4),
    notes: "full stretch at bottom",
  },
  {
    id: "w-5",
    title: "Full-Body Mobility & Core",
    category: "Mobility",
    sets: 2,
    reps: 12,
    weightLbs: 0,
    durationMin: 20,
    date: offsetDateStr(-6),
    notes: "hip flexors, thoracic spine, planks",
  },
];

const CATEGORIES = ["All", "Strength", "Cardio", "Mobility"];

const makeEmptyForm = (defaultCat = "Strength", date = todayStr()) => ({
  title: "",
  category: defaultCat,
  sets: 3,
  reps: 10,
  weight: 0,
  durationMin: 30,
  date,
  notes: "",
});

const formatWeight = (lbs, unit) => {
  const val = unit === "kg" ? Math.round(lbs * 0.453592) : Math.round(lbs);
  return `${val.toLocaleString()} ${unit}`;
};

const toLbs = (val, unit) => {
  const num = Math.max(0, Number(val) || 0);
  return unit === "kg" ? num / 0.453592 : num;
};

const fromLbsInput = (lbs, unit) => {
  if (!lbs) return 0;
  return unit === "kg" ? Math.round(lbs * 0.453592) : Math.round(lbs);
};

export default function App() {
  const [currentUser, setCurrentUser] = useState(null);
  const [activeTab, setActiveTab] = useState("workouts"); // "workouts" | "calendar" | "settings"
  const [authMode, setAuthMode] = useState("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [authError, setAuthError] = useState("");

  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  const [workouts, setWorkouts] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");

  const [viewMonth, setViewMonth] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });
  const [selectedDate, setSelectedDate] = useState(todayStr());

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState(makeEmptyForm());
  const [toast, setToast] = useState("");

  useEffect(() => {
    const savedSession = localStorage.getItem(SESSION_STORAGE_KEY);
    if (savedSession) {
      try {
        const parsed = JSON.parse(savedSession);
        if (parsed?.email) {
          setCurrentUser(parsed);
        }
      } catch {
        localStorage.removeItem(SESSION_STORAGE_KEY);
      }
    }
  }, []);

  useEffect(() => {
    if (!currentUser) {
      setWorkouts([]);
      setSettings(DEFAULT_SETTINGS);
      return;
    }

    const userKey = currentUser.email.toLowerCase();
    const workoutsKey = `${WORKOUTS_STORAGE_PREFIX}${userKey}`;
    const settingsKey = `${SETTINGS_STORAGE_PREFIX}${userKey}`;

    const savedSettings = localStorage.getItem(settingsKey);
    if (savedSettings) {
      try {
        setSettings({ ...DEFAULT_SETTINGS, ...JSON.parse(savedSettings) });
      } catch {
        setSettings(DEFAULT_SETTINGS);
      }
    } else {
      setSettings(DEFAULT_SETTINGS);
    }

    const savedWorkouts = localStorage.getItem(workoutsKey);
    if (savedWorkouts) {
      try {
        setWorkouts(JSON.parse(savedWorkouts));
      } catch {
        setWorkouts(DEFAULT_WORKOUTS);
      }
    } else {
      localStorage.setItem(workoutsKey, JSON.stringify(DEFAULT_WORKOUTS));
      setWorkouts(DEFAULT_WORKOUTS);
    }
  }, [currentUser]);

  useEffect(() => {
    if (!currentUser) return;
    const key = `${WORKOUTS_STORAGE_PREFIX}${currentUser.email.toLowerCase()}`;
    localStorage.setItem(key, JSON.stringify(workouts));
  }, [workouts, currentUser]);

  const updateSetting = (patch) => {
    setSettings((prev) => {
      const next = { ...prev, ...patch };
      if (currentUser) {
        const key = `${SETTINGS_STORAGE_PREFIX}${currentUser.email.toLowerCase()}`;
        localStorage.setItem(key, JSON.stringify(next));
      }
      return next;
    });
    showToast("settings saved");
  };

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(""), 2400);
  };

  const getUsers = () => {
    try {
      return JSON.parse(localStorage.getItem(USERS_STORAGE_KEY) || "[]");
    } catch {
      return [];
    }
  };

  const handleAuthSubmit = (e) => {
    e.preventDefault();
    setAuthError("");

    const cleanEmail = email.trim().toLowerCase();
    const cleanPassword = password.trim();

    if (!cleanEmail || !cleanPassword) {
      setAuthError("enter both email and password");
      return;
    }

    const users = getUsers();

    if (authMode === "register") {
      if (!name.trim()) {
        setAuthError("enter your name");
        return;
      }
      if (users.some((u) => u.email.trim().toLowerCase() === cleanEmail)) {
        setAuthError("account already exists, try logging in");
        return;
      }
      const newUser = {
        name: name.trim(),
        email: cleanEmail,
        password: cleanPassword,
      };
      localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify([...users, newUser]));
      const sessionUser = { name: newUser.name, email: newUser.email };
      localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(sessionUser));
      setCurrentUser(sessionUser);
      setActiveTab("workouts");
      setName("");
      setEmail("");
      setPassword("");
      showToast(`welcome, ${sessionUser.name}`);
    } else {
      const matched = users.find(
        (u) =>
          u.email.trim().toLowerCase() === cleanEmail &&
          u.password.trim() === cleanPassword
      );
      if (!matched) {
        setAuthError("wrong email or password, or hit demo login");
        return;
      }
      const sessionUser = { name: matched.name, email: matched.email };
      localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(sessionUser));
      setCurrentUser(sessionUser);
      setActiveTab("workouts");
      setEmail("");
      setPassword("");
      showToast(`welcome back, ${sessionUser.name}`);
    }
  };

  const handleDemoLogin = () => {
    setAuthError("");
    const demoUser = { name: "Demo Athlete", email: "demo@nexusgym.app" };
    localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(demoUser));
    setCurrentUser(demoUser);
    setActiveTab("workouts");
    showToast("signed in with demo account");
  };

  const handleLogout = () => {
    localStorage.removeItem(SESSION_STORAGE_KEY);
    setCurrentUser(null);
    setActiveTab("workouts");
    setSelectedCategory("All");
    setSearchQuery("");
  };

  const handleResetDemoWorkouts = () => {
    setWorkouts(DEFAULT_WORKOUTS);
    showToast("reset sample workouts");
  };

  const openAddModal = (presetDate = todayStr()) => {
    setEditingId(null);
    setFormData(makeEmptyForm(settings.defaultCategory, presetDate));
    setIsModalOpen(true);
  };

  const openEditModal = (workout) => {
    setEditingId(workout.id);
    setFormData({
      title: workout.title,
      category: workout.category,
      sets: workout.sets,
      reps: workout.reps,
      weight: fromLbsInput(workout.weightLbs, settings.unit),
      durationMin: workout.durationMin,
      date: workout.date,
      notes: workout.notes || "",
    });
    setIsModalOpen(true);
  };

  const handleSaveWorkout = (e) => {
    e.preventDefault();
    if (!formData.title.trim()) return;

    const normalized = {
      id: editingId || `w-${Date.now()}`,
      title: formData.title.trim(),
      category: formData.category,
      sets: Math.max(1, Number(formData.sets) || 1),
      reps: Math.max(1, Number(formData.reps) || 1),
      weightLbs: toLbs(formData.weight, settings.unit),
      durationMin: Math.max(1, Number(formData.durationMin) || 1),
      date: formData.date || todayStr(),
      notes: formData.notes.trim(),
    };

    if (editingId) {
      setWorkouts((prev) =>
        prev.map((item) => (item.id === editingId ? normalized : item))
      );
      showToast("workout updated");
    } else {
      setWorkouts((prev) => [normalized, ...prev]);
      showToast("workout logged");
    }

    setIsModalOpen(false);
    setEditingId(null);
  };

  const handleDeleteWorkout = (id) => {
    setWorkouts((prev) => prev.filter((item) => item.id !== id));
    showToast("workout deleted");
  };

  const filteredWorkouts = useMemo(() => {
    return workouts
      .filter((w) => {
        const matchesCat =
          selectedCategory === "All" || w.category === selectedCategory;
        const q = searchQuery.trim().toLowerCase();
        const matchesQuery =
          !q ||
          w.title.toLowerCase().includes(q) ||
          (w.notes && w.notes.toLowerCase().includes(q)) ||
          w.category.toLowerCase().includes(q);
        return matchesCat && matchesQuery;
      })
      .sort((a, b) => new Date(b.date) - new Date(a.date));
  }, [workouts, selectedCategory, searchQuery]);

  const stats = useMemo(() => {
    const totalWorkouts = workouts.length;
    const totalVolumeLbs = workouts.reduce(
      (sum, w) => sum + w.sets * w.reps * w.weightLbs,
      0
    );
    const totalMinutes = workouts.reduce((sum, w) => sum + w.durationMin, 0);

    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    const last7Days = workouts.filter(
      (w) => new Date(w.date + "T00:00:00") >= sevenDaysAgo
    ).length;

    return { totalWorkouts, totalVolumeLbs, totalMinutes, last7Days };
  }, [workouts]);

  const workoutsByDate = useMemo(() => {
    const map = {};
    for (const w of workouts) {
      if (!map[w.date]) map[w.date] = [];
      map[w.date].push(w);
    }
    return map;
  }, [workouts]);

  const calendarDays = useMemo(() => {
    const year = viewMonth.getFullYear();
    const month = viewMonth.getMonth();
    const firstWeekday = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    const cells = [];
    for (let i = 0; i < firstWeekday; i++) {
      cells.push(null);
    }
    for (let day = 1; day <= daysInMonth; day++) {
      const mm = String(month + 1).padStart(2, "0");
      const dd = String(day).padStart(2, "0");
      cells.push({
        day,
        dateStr: `${year}-${mm}-${dd}`,
      });
    }
    return cells;
  }, [viewMonth]);

  if (!currentUser) {
    return (
      <div className="min-h-screen bg-slate-950 text-slate-100 flex items-center justify-center p-4">
        <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-2xl p-8 shadow-2xl">
          <div className="flex items-center gap-3 mb-6">
            <div className="h-11 w-11 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
              <Dumbbell className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-2xl font-bold tracking-tight">nexus gym</h1>
              <p className="text-xs text-slate-400">workout & session tracker</p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-1 bg-slate-950 p-1 rounded-xl border border-slate-800 mb-6">
            <button
              type="button"
              onClick={() => {
                setAuthMode("login");
                setAuthError("");
              }}
              className={`py-2 text-sm font-medium rounded-lg transition cursor-pointer ${
                authMode === "login"
                  ? "bg-emerald-500 text-slate-950"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              log in
            </button>
            <button
              type="button"
              onClick={() => {
                setAuthMode("register");
                setAuthError("");
              }}
              className={`py-2 text-sm font-medium rounded-lg transition cursor-pointer ${
                authMode === "register"
                  ? "bg-emerald-500 text-slate-950"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              sign up
            </button>
          </div>

          <form onSubmit={handleAuthSubmit} className="space-y-4">
            {authMode === "register" && (
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  name
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="your name"
                    className="w-full bg-slate-950 border border-slate-800 focus:border-emerald-500 rounded-xl pl-10 pr-4 py-2.5 text-sm outline-none"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">
                email
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full bg-slate-950 border border-slate-800 focus:border-emerald-500 rounded-xl pl-10 pr-4 py-2.5 text-sm outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">
                password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full bg-slate-950 border border-slate-800 focus:border-emerald-500 rounded-xl pl-10 pr-4 py-2.5 text-sm outline-none"
                />
              </div>
            </div>

            {authError && (
              <p className="text-xs text-rose-400 bg-rose-500/10 border border-rose-500/20 rounded-lg px-3 py-2">
                {authError}
              </p>
            )}

            <button
              type="submit"
              className="w-full bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold py-2.5 rounded-xl text-sm transition cursor-pointer"
            >
              {authMode === "login" ? "sign in" : "create account"}
            </button>
          </form>

          <div className="mt-5 pt-5 border-t border-slate-800">
            <button
              type="button"
              onClick={handleDemoLogin}
              className="w-full bg-slate-800 hover:bg-slate-700 text-slate-200 font-medium py-2.5 rounded-xl text-sm transition cursor-pointer"
            >
              one-click demo login
            </button>
          </div>
        </div>
      </div>
    );
  }

  const selectedDayWorkouts = workoutsByDate[selectedDate] || [];

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 flex items-center gap-2 bg-slate-900 border border-emerald-500/40 text-emerald-300 px-4 py-2.5 rounded-xl shadow-lg text-sm">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{toast}</span>
        </div>
      )}

      <header className="border-b border-slate-800/90 bg-slate-900/70 backdrop-blur sticky top-0 z-20">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-5">
            <button
              type="button"
              onClick={() => setActiveTab("workouts")}
              className="flex items-center gap-2.5 cursor-pointer"
            >
              <div className="h-9 w-9 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
                <Dumbbell className="w-5 h-5" />
              </div>
              <span className="font-bold text-lg tracking-tight">nexus gym</span>
            </button>

            <nav className="flex items-center gap-1 bg-slate-950 p-1 rounded-xl border border-slate-800">
              <button
                type="button"
                onClick={() => setActiveTab("workouts")}
                className={`px-3 py-1.5 rounded-lg text-xs sm:text-sm font-medium transition cursor-pointer ${
                  activeTab === "workouts"
                    ? "bg-emerald-500 text-slate-950"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                workouts
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("calendar")}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs sm:text-sm font-medium transition cursor-pointer ${
                  activeTab === "calendar"
                    ? "bg-emerald-500 text-slate-950"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                <CalendarIcon className="w-3.5 h-3.5" />
                <span>calendar</span>
              </button>
            </nav>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() =>
                openAddModal(activeTab === "calendar" ? selectedDate : todayStr())
              }
              className="inline-flex items-center gap-1.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold px-3.5 py-2 rounded-xl text-sm transition cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span className="hidden sm:inline">log workout</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab("settings")}
              aria-label="settings"
              title="settings"
              className={`p-2.5 rounded-xl border transition cursor-pointer ${
                activeTab === "settings"
                  ? "bg-emerald-500 text-slate-950 border-emerald-500"
                  : "bg-slate-800/90 hover:bg-slate-700 text-slate-200 border-slate-700"
              }`}
            >
              <Settings className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-8">
        {activeTab === "workouts" && (
          <>
            <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
                <div className="flex items-center justify-between text-slate-400 text-xs font-medium mb-2">
                  <span>total workouts</span>
                  <Dumbbell className="w-4 h-4 text-emerald-400" />
                </div>
                <p className="text-2xl font-bold">{stats.totalWorkouts}</p>
              </div>

              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
                <div className="flex items-center justify-between text-slate-400 text-xs font-medium mb-2">
                  <span>total volume</span>
                  <TrendingUp className="w-4 h-4 text-sky-400" />
                </div>
                <p className="text-2xl font-bold">
                  {formatWeight(stats.totalVolumeLbs, settings.unit)}
                </p>
              </div>

              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
                <div className="flex items-center justify-between text-slate-400 text-xs font-medium mb-2">
                  <span>active time</span>
                  <Clock className="w-4 h-4 text-amber-400" />
                </div>
                <p className="text-2xl font-bold">
                  {stats.totalMinutes}{" "}
                  <span className="text-sm font-normal text-slate-400">min</span>
                </p>
              </div>

              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
                <div className="flex items-center justify-between text-slate-400 text-xs font-medium mb-2">
                  <span>last 7 days (goal {settings.weeklyGoal})</span>
                  <Flame className="w-4 h-4 text-rose-400" />
                </div>
                <p className="text-2xl font-bold">
                  {stats.last7Days}{" "}
                  <span className="text-sm font-normal text-slate-400">
                    / {settings.weeklyGoal}
                  </span>
                </p>
              </div>
            </section>

            <section className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="flex flex-wrap gap-2">
                {CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setSelectedCategory(cat)}
                    className={`px-3.5 py-1.5 rounded-xl text-sm font-medium transition cursor-pointer ${
                      selectedCategory === cat
                        ? "bg-emerald-500 text-slate-950"
                        : "bg-slate-900 text-slate-300 border border-slate-800 hover:border-slate-700"
                    }`}
                  >
                    {cat.toLowerCase()}
                  </button>
                ))}
              </div>

              <div className="relative w-full md:w-72">
                <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="search workouts or notes..."
                  className="w-full bg-slate-900 border border-slate-800 focus:border-emerald-500 rounded-xl pl-10 pr-4 py-2 text-sm outline-none"
                />
              </div>
            </section>

            <section className="space-y-3">
              {filteredWorkouts.length === 0 ? (
                <div className="bg-slate-900 border border-slate-800 rounded-2xl p-10 text-center">
                  <p className="text-slate-300 font-medium mb-1">
                    no workouts match this filter
                  </p>
                  <p className="text-sm text-slate-500 mb-4">
                    try another category or log a new session
                  </p>
                  <button
                    type="button"
                    onClick={() => openAddModal()}
                    className="inline-flex items-center gap-1.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold px-4 py-2 rounded-xl text-sm transition cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    <span>add workout</span>
                  </button>
                </div>
              ) : (
                filteredWorkouts.map((workout) => (
                  <div
                    key={workout.id}
                    className="bg-slate-900 border border-slate-800 hover:border-slate-700 rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition"
                  >
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <h3 className="font-semibold text-base text-white">
                          {workout.title}
                        </h3>
                        <span className="text-xs font-medium px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/25">
                          {workout.category.toLowerCase()}
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedDate(workout.date);
                            setActiveTab("calendar");
                          }}
                          className="inline-flex items-center gap-1 text-xs text-slate-400 hover:text-emerald-300 cursor-pointer"
                        >
                          <CalendarIcon className="w-3.5 h-3.5" />
                          <span>{workout.date}</span>
                        </button>
                      </div>

                      <div className="flex flex-wrap gap-4 text-xs sm:text-sm text-slate-300">
                        <span>
                          {workout.sets} sets × {workout.reps} reps
                        </span>
                        {workout.weightLbs > 0 && (
                          <span>{formatWeight(workout.weightLbs, settings.unit)}</span>
                        )}
                        <span>{workout.durationMin} min</span>
                      </div>

                      {settings.showNotes && workout.notes && (
                        <p className="text-xs text-slate-400">{workout.notes}</p>
                      )}
                    </div>

                    <div className="flex items-center gap-2 self-end sm:self-center">
                      <button
                        type="button"
                        onClick={() => openEditModal(workout)}
                        className="inline-flex items-center gap-1 bg-slate-800 hover:bg-slate-700 text-slate-200 px-3 py-2 rounded-xl text-xs font-medium transition cursor-pointer"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                        <span>edit</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteWorkout(workout.id)}
                        className="inline-flex items-center gap-1 bg-rose-500/10 hover:bg-rose-500/20 text-rose-300 border border-rose-500/20 px-3 py-2 rounded-xl text-xs font-medium transition cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>delete</span>
                      </button>
                    </div>
                  </div>
                ))
              )}
            </section>
          </>
        )}

        {activeTab === "calendar" && (
          <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-2xl p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-lg font-bold">
                  {viewMonth
                    .toLocaleDateString("en-US", {
                      month: "long",
                      year: "numeric",
                    })
                    .toLowerCase()}
                </h2>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      setViewMonth(
                        new Date(
                          viewMonth.getFullYear(),
                          viewMonth.getMonth() - 1,
                          1
                        )
                      )
                    }
                    className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const now = new Date();
                      setViewMonth(new Date(now.getFullYear(), now.getMonth(), 1));
                      setSelectedDate(todayStr());
                    }}
                    className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-medium text-slate-200 cursor-pointer"
                  >
                    today
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setViewMonth(
                        new Date(
                          viewMonth.getFullYear(),
                          viewMonth.getMonth() + 1,
                          1
                        )
                      )
                    }
                    className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 cursor-pointer"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-7 gap-1.5 text-center text-xs text-slate-400 mb-2">
                {["sun", "mon", "tue", "wed", "thu", "fri", "sat"].map((d) => (
                  <div key={d} className="py-1">
                    {d}
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-7 gap-1.5">
                {calendarDays.map((cell, idx) => {
                  if (!cell) {
                    return <div key={`empty-${idx}`} className="h-16 rounded-xl" />;
                  }
                  const dayWorkouts = workoutsByDate[cell.dateStr] || [];
                  const isSelected = selectedDate === cell.dateStr;
                  const isToday = cell.dateStr === todayStr();

                  return (
                    <button
                      key={cell.dateStr}
                      type="button"
                      onClick={() => setSelectedDate(cell.dateStr)}
                      className={`h-16 rounded-xl p-2 border flex flex-col justify-between items-start transition cursor-pointer ${
                        isSelected
                          ? "bg-emerald-500/15 border-emerald-500 text-white"
                          : "bg-slate-950/70 border-slate-800/90 hover:border-slate-700 text-slate-300"
                      }`}
                    >
                      <span
                        className={`text-xs font-medium ${
                          isToday ? "text-emerald-400 font-bold" : ""
                        }`}
                      >
                        {cell.day}
                      </span>

                      {dayWorkouts.length > 0 && (
                        <div className="flex items-center gap-1">
                          <span className="h-2 w-2 rounded-full bg-emerald-400" />
                          <span className="text-[10px] text-emerald-300">
                            {dayWorkouts.length}
                          </span>
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 flex flex-col justify-between gap-6">
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <p className="text-xs text-slate-400">selected date</p>
                    <h3 className="text-base font-bold">{selectedDate}</h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => openAddModal(selectedDate)}
                    className="inline-flex items-center gap-1 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold px-3 py-1.5 rounded-xl text-xs transition cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>add</span>
                  </button>
                </div>

                {selectedDayWorkouts.length === 0 ? (
                  <p className="text-sm text-slate-500 py-6">
                    no workouts logged on this day.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {selectedDayWorkouts.map((w) => (
                      <div
                        key={w.id}
                        className="bg-slate-950 border border-slate-800 rounded-xl p-3.5 space-y-1.5"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <p className="font-medium text-sm text-white">
                            {w.title}
                          </p>
                          <span className="text-[11px] px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300">
                            {w.category.toLowerCase()}
                          </span>
                        </div>
                        <p className="text-xs text-slate-400">
                          {w.sets}×{w.reps}
                          {w.weightLbs > 0
                            ? ` · ${formatWeight(w.weightLbs, settings.unit)}`
                            : ""}{" "}
                          · {w.durationMin} min
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </section>
        )}

        {activeTab === "settings" && (
          <section className="max-w-2xl space-y-6">
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-5">
              <div>
                <h2 className="text-lg font-bold">settings</h2>
                <p className="text-xs text-slate-400">
                  signed in as {currentUser.name} ({currentUser.email})
                </p>
              </div>

              <div className="flex items-center justify-between gap-4 pt-2 border-t border-slate-800">
                <div>
                  <p className="text-sm font-medium">weight unit</p>
                  <p className="text-xs text-slate-400">
                    switch between pounds and kilograms
                  </p>
                </div>
                <div className="flex bg-slate-950 p-1 rounded-xl border border-slate-800">
                  {["lbs", "kg"].map((u) => (
                    <button
                      key={u}
                      type="button"
                      onClick={() => updateSetting({ unit: u })}
                      className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                        settings.unit === u
                          ? "bg-emerald-500 text-slate-950"
                          : "text-slate-400 hover:text-white"
                      }`}
                    >
                      {u}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-between gap-4 pt-4 border-t border-slate-800">
                <div>
                  <p className="text-sm font-medium">weekly workout goal</p>
                  <p className="text-xs text-slate-400">
                    target sessions per 7 days
                  </p>
                </div>
                <select
                  value={settings.weeklyGoal}
                  onChange={(e) =>
                    updateSetting({ weeklyGoal: Number(e.target.value) })
                  }
                  className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm outline-none"
                >
                  {[2, 3, 4, 5, 6, 7].map((n) => (
                    <option key={n} value={n}>
                      {n} sessions / wk
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex items-center justify-between gap-4 pt-4 border-t border-slate-800">
                <div>
                  <p className="text-sm font-medium">default category</p>
                  <p className="text-xs text-slate-400">
                    preselected when logging a new workout
                  </p>
                </div>
                <select
                  value={settings.defaultCategory}
                  onChange={(e) =>
                    updateSetting({ defaultCategory: e.target.value })
                  }
                  className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm outline-none"
                >
                  {CATEGORIES.filter((c) => c !== "All").map((cat) => (
                    <option key={cat} value={cat}>
                      {cat.toLowerCase()}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex items-center justify-between gap-4 pt-4 border-t border-slate-800">
                <div>
                  <p className="text-sm font-medium">show workout notes</p>
                  <p className="text-xs text-slate-400">
                    display session notes on workout cards
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => updateSetting({ showNotes: !settings.showNotes })}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition cursor-pointer ${
                    settings.showNotes
                      ? "bg-emerald-500 text-slate-950"
                      : "bg-slate-800 text-slate-300"
                  }`}
                >
                  {settings.showNotes ? "on" : "off"}
                </button>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-5 border-t border-slate-800">
                <button
                  type="button"
                  onClick={handleResetDemoWorkouts}
                  className="inline-flex items-center gap-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-medium transition cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>reset sample workouts</span>
                </button>

                <button
                  type="button"
                  onClick={handleLogout}
                  className="inline-flex items-center gap-1.5 bg-rose-500/15 hover:bg-rose-500/25 text-rose-300 border border-rose-500/30 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition cursor-pointer"
                >
                  <LogOut className="w-4 h-4" />
                  <span>log out</span>
                </button>
              </div>
            </div>
          </section>
        )}
      </main>

      {isModalOpen && (
        <div className="fixed inset-0 z-40 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-lg bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-2xl">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-lg font-bold">
                {editingId ? "edit workout" : "log new workout"}
              </h2>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="text-slate-400 hover:text-white p-1 rounded-lg cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveWorkout} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">
                  exercise / workout
                </label>
                <input
                  type="text"
                  required
                  value={formData.title}
                  onChange={(e) =>
                    setFormData({ ...formData, title: e.target.value })
                  }
                  placeholder="incline dumbbell press"
                  className="w-full bg-slate-950 border border-slate-800 focus:border-emerald-500 rounded-xl px-3.5 py-2 text-sm outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">
                    category
                  </label>
                  <select
                    value={formData.category}
                    onChange={(e) =>
                      setFormData({ ...formData, category: e.target.value })
                    }
                    className="w-full bg-slate-950 border border-slate-800 focus:border-emerald-500 rounded-xl px-3.5 py-2 text-sm outline-none"
                  >
                    {CATEGORIES.filter((c) => c !== "All").map((cat) => (
                      <option key={cat} value={cat}>
                        {cat.toLowerCase()}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">
                    date
                  </label>
                  <input
                    type="date"
                    value={formData.date}
                    onChange={(e) =>
                      setFormData({ ...formData, date: e.target.value })
                    }
                    className="w-full bg-slate-950 border border-slate-800 focus:border-emerald-500 rounded-xl px-3.5 py-2 text-sm outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">
                    sets
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={formData.sets}
                    onChange={(e) =>
                      setFormData({ ...formData, sets: e.target.value })
                    }
                    className="w-full bg-slate-950 border border-slate-800 focus:border-emerald-500 rounded-xl px-3 py-2 text-sm outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">
                    reps
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={formData.reps}
                    onChange={(e) =>
                      setFormData({ ...formData, reps: e.target.value })
                    }
                    className="w-full bg-slate-950 border border-slate-800 focus:border-emerald-500 rounded-xl px-3 py-2 text-sm outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">
                    weight ({settings.unit})
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={formData.weight}
                    onChange={(e) =>
                      setFormData({ ...formData, weight: e.target.value })
                    }
                    className="w-full bg-slate-950 border border-slate-800 focus:border-emerald-500 rounded-xl px-3 py-2 text-sm outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">
                    time (min)
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={formData.durationMin}
                    onChange={(e) =>
                      setFormData({ ...formData, durationMin: e.target.value })
                    }
                    className="w-full bg-slate-950 border border-slate-800 focus:border-emerald-500 rounded-xl px-3 py-2 text-sm outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">
                  notes (optional)
                </label>
                <textarea
                  rows="2"
                  value={formData.notes}
                  onChange={(e) =>
                    setFormData({ ...formData, notes: e.target.value })
                  }
                  placeholder="how did it feel?"
                  className="w-full bg-slate-950 border border-slate-800 focus:border-emerald-500 rounded-xl px-3.5 py-2 text-sm outline-none resize-none"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-sm bg-slate-800 hover:bg-slate-700 text-slate-300 transition cursor-pointer"
                >
                  cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl text-sm bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold transition cursor-pointer"
                >
                  {editingId ? "save changes" : "save workout"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}