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

export const groupChaptersByCategory = <TChapter extends CatalogChapter>(
  chapters: TChapter[]
): ChapterGroup<TChapter>[] => {
  // Optimization: Pre-process category slugs into Sets for efficient O(1) lookups.
  const categorySlugsSets = new Map(
    CATALOG_CATEGORIES.map(category => [
      category.slug,
      new Set(category.chapterSlugs ?? [])
    ])
  );

  // Setup data structures to hold the grouped chapters.
  const groupsBySlug: Map<string, ChapterGroup<TChapter>> = new Map();
  for (const category of CATALOG_CATEGORIES) {
    groupsBySlug.set(category.slug, { category, chapters: [] });
  }
  const otherGroup: ChapterGroup<TChapter> = { category: OTHER_CATEGORY, chapters: [] };

  // For each chapter, find its category based on precedence. O(N * M)
  // This is more efficient than the previous O(M * N_rem) which had worse performance
  // due to repeatedly iterating a shrinking map.
  for (const chapter of chapters) {
    let assignedSlug: string | null = null;

    // Find the first category that claims this chapter, respecting array order.
    for (const category of CATALOG_CATEGORIES) {
      const claimsBySlug = categorySlugsSets.get(category.slug)!.has(chapter.slug);
      const claimsByTitle = matchesCategoryByTitle(category.slug, chapter.title);

      if (claimsBySlug || claimsByTitle) {
        assignedSlug = category.slug;
        break; // Assign to the first category and stop searching.
      }
    }

    if (assignedSlug) {
      groupsBySlug.get(assignedSlug)!.chapters.push(chapter);
    } else {
      otherGroup.chapters.push(chapter);
    }
  }

  // Assemble the result array, filtering out any empty categories.
  const result: ChapterGroup<TChapter>[] = [...groupsBySlug.values()].filter(
    group => group.chapters.length > 0
  );

  if (otherGroup.chapters.length > 0) {
    result.push(otherGroup);
  }

  return result;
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

