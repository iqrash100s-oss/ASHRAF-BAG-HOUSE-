/* ============================================================
 * Store-wide constants: categories, collections, reviews.
 * ============================================================ */
import type { Category, Review } from "@/types";

export const CATEGORIES: Category[] = [
  { slug: "womens-handbags", name: "Women's Handbags", nameAr: "حقائب يد نسائية", image: "/images/products/heritage-tote.jpg" },
  { slug: "mens-bags", name: "Men's Bags", nameAr: "حقائب رجالية", image: "/images/products/saffar-messenger.jpg" },
  { slug: "backpacks", name: "Backpacks", nameAr: "حقائب ظهر", image: "/images/products/trek-backpack.jpg" },
  { slug: "school-bags", name: "School Bags", nameAr: "حقائب مدرسية", image: "/images/products/campus-backpack.jpg" },
  { slug: "laptop-bags", name: "Laptop Bags", nameAr: "حقائب لابتوب", image: "/images/products/exec-briefcase.jpg" },
  { slug: "travel-bags", name: "Travel Bags", nameAr: "حقائب سفر", image: "/images/products/wayfarer-duffel.jpg" },
  { slug: "shoulder-bags", name: "Shoulder Bags", nameAr: "حقائب كتف", image: "/images/products/halo-shoulder.jpg" },
  { slug: "crossbody-bags", name: "Crossbody Bags", nameAr: "حقائب عبر الجسم", image: "/images/products/nomad-crossbody.jpg" },
  { slug: "wallets", name: "Wallets", nameAr: "محافظ", image: "/images/products/ridge-wallet.jpg" },
  { slug: "luxury-bags", name: "Luxury Bags", nameAr: "حقائب فاخرة", image: "/images/products/quilted-shoulder.jpg" },
  { slug: "sports-bags", name: "Sports Bags", nameAr: "حقائب رياضية", image: "/images/products/apex-gym.jpg" },
  { slug: "accessories", name: "Accessories", nameAr: "إكسسوارات", image: "/images/products/orbit-belt-bag.jpg" },
];

/** Featured collections shown on the homepage. Each maps to a category filter. */
export const COLLECTIONS = [
  {
    slug: "travel-capsule",
    name: "The Travel Capsule",
    nameAr: "مجموعة المسافر",
    description: "Duffels, weekender holds and cabin-ready carry.",
    descriptionAr: "حقائب سفر وحقائب نهاية الأسبوع الجاهزة للصعود.",
    image: "/images/hero-2.jpg",
    category: "travel-bags",
  },
  {
    slug: "office-essentials",
    name: "Office Essentials",
    nameAr: "أساسيات المكتب",
    description: "Briefcases and sleeves for the modern professional.",
    descriptionAr: "محفظات أوراق وحقائب للمحترفين العصريين.",
    image: "/images/products/exec-briefcase.jpg",
    category: "laptop-bags",
  },
  {
    slug: "evening-luxe",
    name: "Evening Luxe",
    nameAr: "فخامة المساء",
    description: "Quilted chains and sculptural silhouettes.",
    descriptionAr: "حقائب سلاسل مجدولة وتصاميم نحتية.",
    image: "/images/products/quilted-shoulder.jpg",
    category: "luxury-bags",
  },
] as const;

/** Homepage customer reviews (Phase 7 moves these into PostgreSQL). */
export const REVIEWS: Review[] = [
  {
    id: "r1",
    name: "Layla Al-Harbi",
    nameAr: "ليلى الحربي",
    role: "Riyadh · Verified Buyer",
    roleAr: "الرياض · مشتري موثق",
    rating: 5,
    text: "The Heritage Tote is even more beautiful in person. The leather smells incredible and the stitching is flawless. I get compliments every single day.",
    textAr: "حقيبة التوت الوراثية أجمل مما تتصورين. الجلسة رائحة مذهلة والخياطة مثالية. أحصل على إطراءات كل يوم.",
    productSlug: "heritage-tote",
  },
  {
    id: "r2",
    name: "Omar Khalid",
    nameAr: "عمر خالد",
    role: "Jeddah · Verified Buyer",
    roleAr: "جدة · مشتري موثق",
    rating: 5,
    text: "Carried the Saffar Messenger across three countries this month. Zero wear, everything stays organized. Worth every riyal.",
    textAr: "حملت حقيبة سافر عبر ثلاثة دول هذا الشهر. لا تلف إطلاقًا وكل شيء منظم. تستحق كل ريال.",
    productSlug: "saffar-messenger",
  },
  {
    id: "r3",
    name: "Sarah Mitchell",
    nameAr: "سارة ميتشل",
    role: "Dubai · Verified Buyer",
    roleAr: "دبي · مشتري موثق",
    rating: 5,
    text: "Arrived in two days with beautiful packaging. The Noor quilted bag is my new everyday luxury — the gold chain feels solid, not cheap.",
    textAr: "وصل خلال يومين بتغليف أنيق. حقيبة نور المجدولة هي فخامة يومي الجديدة — السلسلة الذهبية ثقيلة وليست رخيصة.",
    productSlug: "noor-quilted-shoulder",
  },
  {
    id: "r4",
    name: "Fahad Al-Qahtani",
    nameAr: "فهد القحطاني",
    role: "Dammam · Verified Buyer",
    roleAr: "الدمام · مشتري موثق",
    rating: 4,
    text: "The Executive Briefcase holds my 16-inch laptop, charger and documents with room to spare. Clean, professional, quietly premium.",
    textAr: "محفظة التنفيذ تتسع للابتوب16 بوصة والشاحن والأوراق مع مساحة زائدة. أنيقة ومهنية وفاخرة بهدوء.",
    productSlug: "exec-briefcase",
  },
  {
    id: "r5",
    name: "Aisha Tariq",
    nameAr: "عائشة طارق",
    role: "Lahore · Verified Buyer",
    roleAr: "لاهور · مشتري موثق",
    rating: 5,
    text: "Ordered the Campus Backpack for my son and the quality blows every brand in the mall away. Sturdy straps, smart pockets, beautiful olive canvas.",
    textAr: "طلبت حقيبة الحرم الجلدي لابني والجودة تتفوق على كل ماركة في المجمع. أشرطة قوية وجيب ذكية وقماش زيتوني جميل.",
    productSlug: "campus-canvas-backpack",
  },
  {
    id: "r6",
    name: "James Porter",
    nameAr: "جيمس بورتر",
    role: "London · Verified Buyer",
    roleAr: "لندن · مشتري موثق",
    rating: 5,
    text: "Bought the Wayfarer Duffel as a gift. The tobacco leather is stunning and it came with a dust bag. Ashraf Bag House has a customer for life.",
    textAr: "اشتريت حقيبة وايفارر كهدية. الجلسة التباينية رائعة وتأتي مع كيس الغبار. أشرف لديه عميل مدى الحياة.",
    productSlug: "wayfarer-duffel",
  },
];
