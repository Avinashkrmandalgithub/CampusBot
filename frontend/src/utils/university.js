export const UNIVERSITY_SECTIONS = [
  "General",
  "Admissions",
  "Academics",
  "Courses",
  "Fees",
  "Placements",
  "Scholarships",
  "Rankings",
  "Examinations",
  "Hostel",
  "Library",
  "Transport",
  "Infrastructure",
  "Departments",
  "Contact",
  "Student Services",
];

export const SECTION_STYLES = {
  General: "bg-slate-500/10 text-slate-300",
  Admissions: "bg-blue-500/10 text-blue-400",
  Academics: "bg-indigo-500/10 text-indigo-400",
  Courses: "bg-sky-500/10 text-sky-400",
  Fees: "bg-emerald-500/10 text-emerald-400",
  Placements: "bg-cyan-500/10 text-cyan-400",
  Scholarships: "bg-amber-500/10 text-amber-400",
  Rankings: "bg-violet-500/10 text-violet-400",
  Examinations: "bg-orange-500/10 text-orange-400",
  Hostel: "bg-pink-500/10 text-pink-400",
  Library: "bg-teal-500/10 text-teal-400",
  Transport: "bg-yellow-500/10 text-yellow-400",
  Infrastructure: "bg-purple-500/10 text-purple-400",
  Departments: "bg-blue-500/10 text-blue-400",
  Contact: "bg-rose-500/10 text-rose-400",
  "Student Services": "bg-cyan-500/10 text-cyan-400",
};

export const getSectionStyle = (section) => {
  return SECTION_STYLES[section] || SECTION_STYLES.General;
};

export const isValidSource = (value) => {
  if (!value?.trim()) return false;

  try {
    const url = new URL(value);

    return url.protocol === "https:" && !url.username && !url.password;
  } catch {
    return false;
  }
};

export const isUniversitySource = (value) => {
  if (!isValidSource(value)) return false;

  const hostname = new URL(value).hostname.toLowerCase();

  return (
    hostname === "brainwareuniversity.ac.in" ||
    hostname.endsWith(".brainwareuniversity.ac.in")
  );
};

export const formatUpdatedDate = (value) => {
  if (!value) return "Date unavailable";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Date unavailable";
  }

  return date.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Kolkata",
  });
};

export const countWords = (text = "") => {
  return text.trim().split(/\s+/).filter(Boolean).length;
};
