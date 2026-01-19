export type CatalogChapter = {
  slug: string;
  title: string;
};

export type CatalogCategory = {
  slug: string;
  title: string;
  description: string;
  chapterSlugs?: string[];
};

export const CATALOG_CATEGORIES: CatalogCategory[] = [
  {
    slug: "foundations",
    title: "Foundations",
    description: "The machine model: how code becomes computation.",
    chapterSlugs: ["computer-architecture", "memory-management", "operating-systems"],
  },
  {
    slug: "data",
    title: "Data",
    description: "How information is represented, organized, and transformed.",
    chapterSlugs: ["data-structures", "algorithms"],
  },
  {
    slug: "persistence",
    title: "Persistence",
    description: "Where data lives, why it’s fast, and what it costs.",
    chapterSlugs: ["databases", "databases-storage", "storage", "indexes"],
  },
  {
    slug: "networks",
    title: "Networks",
    description: "From packets to requests: the internet’s moving parts.",
    chapterSlugs: ["networking", "how-the-web-works", "web"],
  },
  {
    slug: "security",
    title: "Security",
    description: "Trust at scale: encryption, identity, and failure modes.",
    chapterSlugs: ["cryptography", "authentication", "authorization"],
  },
];

export type ChapterGroup<TChapter extends CatalogChapter> = {
  category: CatalogCategory;
  chapters: TChapter[];
};

const OTHER_CATEGORY: CatalogCategory = {
  slug: "other",
  title: "More",
  description: "Additional chapters not yet categorized.",
};

const matchesCategoryByTitle = (categorySlug: string, title: string) => {
  const t = title.toLowerCase();
  switch (categorySlug) {
    case "foundations":
      return /(cpu|memory|operating system|os|process|thread|runtime|compiler|architecture)/i.test(t);
    case "data":
      return /(data structure|algorithm|hash|tree|graph|sort|search)/i.test(t);
    case "persistence":
      return /(database|storage|index|b-?tree|cache|log|transaction)/i.test(t);
    case "networks":
      return /(network|packet|tcp|udp|http|dns|web|distributed)/i.test(t);
    case "security":
      return /(crypto|encryption|security|auth|tls|key|hashing)/i.test(t);
    default:
      return false;
  }
};

// Optimization: This function originally used a nested-loop approach (O(M*N)) which was
// inefficient, especially with the expensive regex matching in `matchesCategoryByTitle`.
// The new implementation is a single-pass (O(N)) algorithm that iterates through the
// chapters once and uses maps for efficient lookups. This significantly reduces the
// number of comparisons and improves performance.
export const groupChaptersByCategory = <TChapter extends CatalogChapter>(
  chapters: TChapter[]
): ChapterGroup<TChapter>[] => {
  const categoryMap = new Map<string, TChapter[]>();
  const slugToCategoryMap = new Map<string, CatalogCategory>();

  // Pre-populate the slugToCategoryMap for efficient lookups.
  for (const category of CATALOG_CATEGORIES) {
    for (const slug of category.chapterSlugs ?? []) {
      slugToCategoryMap.set(slug, category);
    }
  }

  // Find the correct category for each chapter in a single pass.
  for (const chapter of chapters) {
    let assignedCategory: CatalogCategory | undefined = slugToCategoryMap.get(chapter.slug);

    if (!assignedCategory) {
      for (const category of CATALOG_CATEGORIES) {
        if (matchesCategoryByTitle(category.slug, chapter.title)) {
          assignedCategory = category;
          break; // Found a match, no need to check other categories.
        }
      }
    }

    const categorySlug = assignedCategory ? assignedCategory.slug : OTHER_CATEGORY.slug;
    if (!categoryMap.has(categorySlug)) {
      categoryMap.set(categorySlug, []);
    }
    categoryMap.get(categorySlug)!.push(chapter);
  }

  // Format the output into the required ChapterGroup[] array structure.
  const groups: ChapterGroup<TChapter>[] = [];
  const categoryOrder = [...CATALOG_CATEGORIES, OTHER_CATEGORY];

  for (const category of categoryOrder) {
    const categoryChapters = categoryMap.get(category.slug);
    if (categoryChapters && categoryChapters.length > 0) {
      groups.push({ category, chapters: categoryChapters });
    }
  }

  return groups;
};

export const TOPIC_SECTION_TEMPLATE = [
  "## The Idea",
  "What it is, what problem it solves, and the mental model.",
  "",
  "## The Mechanics",
  "The internal steps; what’s stored; what changes over time.",
  "",
  "## Trade-offs",
  "Time/space costs, latency vs throughput, complexity vs simplicity.",
  "",
  "## Failure Modes",
  "What breaks in the real world and how to reason about it.",
  "",
  "## Where You’ll See It",
  "Systems and scenarios where this shows up (and how to recognize it).",
].join("\n");

