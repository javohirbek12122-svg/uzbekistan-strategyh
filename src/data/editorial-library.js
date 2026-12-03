// The library is a curated resource catalogue, not the article feed or media archive.
export const libraryCategories = [
  { id: "frontend", label: "Frontend" },
  { id: "3d", label: "3D va grafik" },
  { id: "backend", label: "Backend" },
  { id: "learning", label: "O‘rganish" }
];

export const libraryItems = [
  {
    id: "react-learn",
    title: "Learn React",
    publisher: "React",
    category: "frontend",
    resourceType: "Rasmiy hujjat",
    language: "EN",
    level: "Boshlang‘ich",
    description: "React komponentlari, holat boshqaruvi va interfeys yaratish asoslari.",
    url: "https://react.dev/learn",
    access: "Ochiq"
  },
  {
    id: "mdn-react",
    title: "Getting started with React",
    publisher: "MDN Web Docs",
    category: "learning",
    resourceType: "O‘quv qo‘llanma",
    language: "EN",
    level: "Boshlang‘ich",
    description: "React bilan tanishish, dastlabki muhitni sozlash va birinchi ilovani yaratish.",
    url: "https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Frameworks_libraries/React_getting_started",
    access: "Ochiq"
  },
  {
    id: "three-installation",
    title: "Three.js — Installation",
    publisher: "Three.js",
    category: "3d",
    resourceType: "Rasmiy hujjat",
    language: "EN",
    level: "O‘rta",
    description: "Three.js loyihasi tuzilmasi, o‘rnatish va build vositalari bilan ishlash.",
    url: "https://threejs.org/manual/pages/installation.html",
    access: "Ochiq"
  },
  {
    id: "supabase-react",
    title: "Use Supabase with React",
    publisher: "Supabase",
    category: "backend",
    resourceType: "Rasmiy qo‘llanma",
    language: "EN",
    level: "O‘rta",
    description: "React ilovasini Supabase loyihasi, ma’lumotlar bazasi va xavfsiz API bilan ulash.",
    url: "https://supabase.com/docs/guides/getting-started/quickstarts/reactjs",
    access: "Ochiq"
  },
  {
    id: "vite-guide",
    title: "Getting Started",
    publisher: "Vite",
    category: "frontend",
    resourceType: "Rasmiy hujjat",
    language: "EN",
    level: "Boshlang‘ich",
    description: "Vite yordamida frontend loyihasini ishga tushirish, ishlab chiqish va build qilish.",
    url: "https://vite.dev/guide/",
    access: "Ochiq"
  }
];
