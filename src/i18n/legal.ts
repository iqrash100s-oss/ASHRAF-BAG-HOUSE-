/* ============================================================
 * Legal & help content (EN + AR). Served by /legal/[slug].
 * ============================================================ */

export interface LegalSection {
  h: string;
  p: string;
}

export interface LegalDoc {
  title: string;
  updated: string; // ISO date
  intro: string;
  sections: LegalSection[];
}

export const LEGAL_DOCS: Record<string, { en: LegalDoc; ar: LegalDoc }> = {
  about: {
    en: {
      title: "About Ashraf Bag House",
      updated: "2026-11-01",
      intro:
        "Ashraf Bag House (أشرف) is a premium bags & accessories destination — quality leather, honest prices and service you can trust.",
      sections: [
        {
          h: "Our Story",
          p: "Ashraf Bag House was built on one belief: a great bag should outlive trends. We curate bags for men, women, students and travellers — from boardroom briefcases to weekend duffels — held to the standard we would demand for ourselves.",
        },
        {
          h: "Our Craft",
          p: "Every piece starts with full-grain leather or technical fabrics chosen for how they age, not just how they look on day one. Hardware is tested for thousands of open-close cycles, and every seam is inspected before it earns our mark.",
        },
        {
          h: "Our Promise",
          p: "Free shipping on orders over SAR 300, 30-day no-questions returns, and a 2-year warranty on all leather goods. If something is not right, our care team makes it right.",
        },
      ],
    },
    ar: {
      title: "عن أشرف بيت الحقائب",
      updated: "2026-11-01",
      intro:
        "أشرف بيت الحقائب وجهة للحقائب والإكسسوارات الفاخرة — جلود عالية الجودة وأسعار صادقة وخدمة تستحق ثقتك.",
      sections: [
        {
          h: "قصتنا",
          p: "بُني أشرف بيت الحقائب على قناعة واحدة: الحقيبة الرائعة يجب أن تدوم أطول من الموضة. نختار حقائب للرجال والنساء والطلاب والمسافرين — من محفظات المكتب إلى حقائب نهاية الأسبوع — بالمعيار الذي نطلبه لأنفسنا.",
        },
        {
          h: "حرفتنا",
          p: "كل قطعة تبدأ بجلد طبيعي كامل أو أقمشة تقنية تُختار لطريقة تقادمها الجميلة. الإكسسوارات تُختبر لآلاف الدورات، وكل خياطة تُفحص قبل أن تحمل علامتنا.",
        },
        {
          h: "وعدنا",
          p: "شحن مجاني للطلبات فوق 300 ريال، إرجاع خلال 30 يومًا بدون أسئلة، وضمان سنتين على جميع المنتجات الجلدية. إذا لم يكن شيئًا صحيحًا، فريقنا يصلحه.",
        },
      ],
    },
  },

  shipping: {
    en: {
      title: "Shipping & Returns",
      updated: "2026-12-01",
      intro: "Everything you need to know about delivery, returns and exchanges at Ashraf Bag House.",
      sections: [
        {
          h: "Shipping",
          p: "Orders within Saudi Arabia are delivered in1–3 business days (Riyadh and Jeddah same/next day where possible). GCC delivery takes3–6 business days. International delivery takes5–12 business days. Orders over SAR 300 ship free; below that, a flat SAR 20 fee applies inside the Kingdom.",
        },
        {
          h: "Order Tracking",
          p: "As soon as your order ships you receive a tracking number by email and SMS. You can also follow status updates from your account’s My Orders page.",
        },
        {
          h: "Returns",
          p: "You have30 days from delivery to return any unused item in its original packaging with tags attached. Returns are free for defective items; a flat SAR 15 return fee applies to change-of-mind returns, refunded as store credit when your return is approved.",
        },
        {
          h: "Exchanges & Refunds",
          p: "Exchanges for a different colour or size are processed as soon as we receive your return. Refunds are issued to the original payment method within5–10 business days; Cash on Delivery refunds are issued as bank transfer or store credit.",
        },
      ],
    },
    ar: {
      title: "الشحن والإرجاع",
      updated: "2026-12-01",
      intro: "كل ما تحتاج معرفته عن التوصيل والإرجاع والاستبدال في أشرف.",
      sections: [
        {
          h: "الشحن",
          p: "تُسلَّم الطلبات داخل السعودية خلال1–3 أيام عمل (الرياض وجدة في نفس/اليوم التالي حيثما أمكن). دول الخليج3–6 أيام عمل، والدول الدولية5–12 يوم عمل. الطلبات فوق300 ريال شحن مجاني، وتحتها رسوم ثابتة20 ريالًا داخل المملكة.",
        },
        {
          h: "تتبع الطلب",
          p: "فور شحن طلبك يصلك رقم تتبع عبر البريد والرسائل النصية، ويمكنك متابعة الحالة من صفحة طلباتي في حسابك.",
        },
        {
          h: "الإرجاع",
          p: "لديك30 يومًا من الاستلام لإرجاع أي مستخدم غير مستخدم بتغليفه الأصلي وملصقاته. إرجاع المنتجات المعيبة مجاني، ورسوم إرجاع ثابتة15 ريالًا لتبديل الرأي تُعاد كرصيد متجر عند قبول الإرجاع.",
        },
        {
          h: "الاستبدال والاسترداد",
          p: "تُعالج الاستبدالات (لون أو مقاس) فور استلامنا لإرجاعك. يُعاد المبلغ إلى وسيلة الدفع الأصلية خلال5–10 أيام عمل؛ طلبات الدفع عند الاستلام تُعاد تحويلًا بنكيًا أو رصيدًا في المتجر.",
        },
      ],
    },
  },

  faq: {
    en: {
      title: "Frequently Asked Questions",
      updated: "2026-12-01",
      intro: "Quick answers about orders, payments, delivery and products.",
      sections: [
        {
          h: "How long does delivery take?",
          p: "1–3 business days inside Saudi Arabia,3–6 days across the GCC, and5–12 days internationally. You get a tracking number the moment your order ships.",
        },
        {
          h: "What payment methods do you accept?",
          p: "Cash on Delivery (Saudi Arabia), Visa, Mastercard, mada, Apple Pay and PayPal. Card payments are processed by a secure gateway — we never see or store your card details.",
        },
        {
          h: "Can I change or cancel my order?",
          p: "Yes — within one hour of placing it, contact care@ashrafbaghouse.com or WhatsApp support with your order number. After the order is shipped it follows the standard return process.",
        },
        {
          h: "How do I know which size to choose?",
          p: "Each product page lists exact dimensions and the devices or items it fits. Laptop bags include size options (13″,15″,16″). If you are still unsure, our care team replies within a few hours.",
        },
        {
          h: "What does the2-year warranty cover?",
          p: "Zippers, stitching, hardware and material defects under normal use. Accidental damage, misuse and normal wear-and-tear ageing are not covered, but we offer a paid repair service for them.",
        },
        {
          h: "Do you ship outside Saudi Arabia?",
          p: "Yes — we ship across the GCC and to most international destinations. Duties and taxes for international orders are the responsibility of the recipient where applicable.",
        },
      ],
    },
    ar: {
      title: "الأسئلة الشائعة",
      updated: "2026-12-01",
      intro: "إجابات سريعة عن الطلبات والمدفوعات والتوصيل والمنتجات.",
      sections: [
        {
          h: "كم يستغرق التوصيل؟",
          p: "1–3 أيام عمل داخل السعودية، و3–6 أيام لدول الخليج، و5–12 يومًا للدول الدولية. تصلك رقم تتبع فور شحن الطلب.",
        },
        {
          h: "ما وسائل الدفع المتاحة؟",
          p: "الدفع عند الاستلام (داخل السعودية)، فيزا، ماستركارد، مدى، آبل باي وباي بال. مدفوعات البطاقات تمر عبر بوابة آمنة — لا نرى بيانات بطاقتك ولا نخزنها أبدًا.",
        },
        {
          h: "هل يمكنني تعديل أو إلغاء طلبي؟",
          p: "نعم — خلال ساعة من الطلب، تواصل مع care@ashrafbaghouse.com أو دعم واتساب برقم طلبك. بعد الشحن يُعالج الطلب كإجراء إرجاع عادي.",
        },
        {
          h: "كيف أعرف المقاس المناسب؟",
          p: "كل صفحة منتج تعرض الأبعاد الدقيقة وما يناسبها من أجهزة. حقائب اللابتوب تتضمن خيارات مقاس (13″ و15″ و16″). إذا ظل لديك سؤال، فريقنا يرد خلال ساعات.",
        },
        {
          h: "ماذا يغطي الضمان السنتان؟",
          p: "السحابات والخياطة والإكسسوارات وعيوب المواد أثناء الاستخدام العادي. لا يشمل التلف العرضي أو سوء الاستخدام أو التقادم الطبيعي، لكننا نقدم خدمة إصلاح مدفوعة لها.",
        },
        {
          h: "هل تشحنون خارج السعودية؟",
          p: "نعم — نشحن إلى دول الخليج ومعظم الدول العالمية. الرسوم والضرائب على الطلبات الدولية على المستلم حيثما يُلزم.",
        },
      ],
    },
  },

  privacy: {
    en: {
      title: "Privacy Policy",
      updated: "2026-12-01",
      intro: "How Ashraf Bag House collects, uses and protects your personal information.",
      sections: [
        {
          h: "Information We Collect",
          p: "We collect the information you provide when placing an order or creating an account (name, email, phone, delivery address) plus technical data such as device type and pages visited, used to improve the store.",
        },
        {
          h: "How We Use It",
          p: "To process and deliver orders, provide order updates, prevent fraud, improve the shopping experience, and — only with your consent — send marketing you can unsubscribe from at any time.",
        },
        {
          h: "Sharing & Payments",
          p: "We share data only with the partners required to run the store: payment gateway, delivery carriers and email providers. Payment card data is handled entirely by our payment gateway and never stored on our servers.",
        },
        {
          h: "Cookies",
          p: "We use essential cookies for cart and session functions and, with consent, analytics cookies to understand traffic. You can clear or block cookies in your browser at any time.",
        },
        {
          h: "Your Rights",
          p: "You may request access to, correction of, or deletion of your personal data at any time by emailing care@ashrafbaghouse.com. We respond within30 days as required by applicable law.",
        },
      ],
    },
    ar: {
      title: "سياسة الخصوصية",
      updated: "2026-12-01",
      intro: "كيف تجمع أشرف بياناتك الشخصية وتستخدمها وتحميها.",
      sections: [
        {
          h: "المعلومات التي نجمعها",
          p: "نجمع المعلومات التي تقدمها عند الطلب أو إنشاء حساب (الاسم والبريد والهاتف وعنوان التوصيل) بالإضافة لبيانات تقنية مثل نوع الجهاز والصفحات التي تزورها لتحسين المتجر.",
        },
        {
          h: "كيف نستخدمها",
          p: "لتنفيذ الطلبات وتسليمها وتحديثاتها، ومنع الاحتيال، وتحسين تجربة التسوق، و—بموافقتك فقط— إرسال عروض يمكنك إلغاء اشتراكها في أي وقت.",
        },
        {
          h: "المشاركة والمدفوعات",
          p: "نشارك البيانات فقط مع الشركاء اللازمين لتشغيل المتجر: بوابة الدفع وشركات التوصيل وبريد الإشعار. بيانات البطاقة تُدار بالكامل عبر بوابة الدفع ولا تُخزن على خوادمنا أبدًا.",
        },
        {
          h: "ملفات الارتباط",
          p: "نستخدم ملفات ارتباط أساسية للسلة والجلسة و—بموافقتك— ملفات تحليل لفهم الزيارات. يمكنك مسحها أو حظرها من متصفحك في أي وقت.",
        },
        {
          h: "حقوقك",
          p: "يمكنك طلب الاطلاع على بياناتك أو تصحيحها أو حذفها في أي وقت عبر care@ashrafbaghouse.com. نرد خلال30 يومًا وفقًا للقانون المعمول به.",
        },
      ],
    },
  },

  terms: {
    en: {
      title: "Terms of Service",
      updated: "2026-12-01",
      intro: "The terms that apply when you shop with Ashraf Bag House.",
      sections: [
        {
          h: "The Store",
          p: "Ashraf Bag House operates this website for the sale of bags and accessories. By placing an order you confirm you are at least18 years old (or have guardian consent) and that the information you provided is accurate.",
        },
        {
          h: "Orders & Pricing",
          p: "All prices are shown in the selected currency and include VAT where applicable. An order is confirmed once payment is approved (or, for Cash on Delivery, once accepted). We may cancel and refund orders affected by pricing errors or stock issues.",
        },
        {
          h: "Product Images",
          p: "We photograph products as accurately as possible, but colours may vary slightly by screen. Minor variations in leather grain are natural and not defects.",
        },
        {
          h: "Intellectual Property",
          p: "The Ashraf Bag House name, monogram, photography and site content are owned by Ashraf Bag House and may not be reproduced without written permission.",
        },
        {
          h: "Liability & Governing Law",
          p: "To the extent permitted by law, our liability is limited to the value of the order that gave rise to the claim. These terms are governed by the laws of the Kingdom of Saudi Arabia.",
        },
      ],
    },
    ar: {
      title: "شروط الخدمة",
      updated: "2026-12-01",
      intro: "الشروط المطبقة عند التسوق من أشرف.",
      sections: [
        {
          h: "المتجر",
          p: "تشغّل أشرف هذا الموقع لبيع الحقائب والإكسسوارات. بطلبك تؤكد أنك فوق18 عامًا (أو لديك موافقة ولي الأمر) أن المعلومات التي قدمتها صحيحة.",
        },
        {
          h: "الطلبات والأسعار",
          p: "جميع الأسعار معروضة بالعملة المختارة وتشمل ضريبة القيمة المضافة حيث يلزم. يُعتمد الطلب بعد نجاح الدفع (أو قبول الدفع عند الاستلام). قد نُلغي الطلبات المتأثرة بأخطاء تسعير أو نقص مخزون ونعيد المبلغ.",
        },
        {
          h: "صور المنتجات",
          p: "نلتقط صور المنتجات بدقة قدر الإمكان، لكن الألوان قد تختلف قليلًا حسب الشاشة. اختلافات نسيج الجلد الطبيعية بسيطة وليست عيبًا.",
        },
        {
          h: "الملكية الفكرية",
          p: "اسم أشرف وشعارها وصورها ومحتواها ملك لشركة أشرف للتجارة ولا يجوز إعادة نشرها دون إذن كتابي.",
        },
        {
          h: "المسؤولية والقانون الواجب",
          p: "في حدود ما يسمح القانون، تُقتصر مسؤوليتنا على قيمة الطلب المسبب للادعاء. تخضع هذه الشروط لقوانين المملكة العربية السعودية.",
        },
      ],
    },
  },
};

export const LEGAL_SLUGS = Object.keys(LEGAL_DOCS);
