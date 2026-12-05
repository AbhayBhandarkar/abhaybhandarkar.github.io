/*
 * ALL SITE CONTENT LIVES HERE. Edit this file only; the page re-renders from it.
 *
 * Log news:   add an item to the right year in NEWS (newest first): { type, text } or { type, date: "Mon YYYY", text }.
 *             type is one of paper / award / role / grant (sets the coloured tag and the filters on news.html).
 * Add paper:  add an object to PAPERS.main or PAPERS.course.
 *             thumb: "images/papers/x.png" shows an image; otherwise `short` (or the venue) is shown as a label.
 *             award: shown in red, e.g. "Oral".  note: shown in brackets, e.g. "to appear".
 *             kind: coloured tag, one of conference / findings / journal / workshop / demo / book chapter / preprint.
 * Add post:   write blog/<slug>/index.qmd, run `quarto render blog`, then add an entry to BLOG (newest first).
 * Experience: dates are "Mon YYYY - Mon YYYY" (or "YYYY", or "present"); they also drive the timeline bar.
 *             logo: image path, or leave it out to show the `mark` initials. kind: research / industry.
 * Strings may contain simple HTML like <strong> and <a href>.
 */

const SITE = {
  name: "Abhay Bhandarkar",
  photo: "images/Abhay.jpeg",
  bio: [
    'I am currently a Research Intern at <a href="https://www.microsoft.com/en-us/research/lab/microsoft-research-india/">Microsoft Research India</a>, working with <a href="https://people.iith.ac.in/vineethnb/index.html">Vineeth N Balasubramanian</a> and <a href="https://sites.google.com/view/ji-li-homepage/">Ji Li</a> on visual decomposition, grounded verification and generative models.',
    'Previously, I was an ACM Summer Uplink Intern under Vineeth and a Samsung PRISM Elite Intern working on distributed LoRA.',
    'I am a final-year Computer Science undergraduate at <a href="https://www.msrit.edu/">Ramaiah Institute of Technology</a>, Bangalore, and I am looking for PhD opportunities in machine learning and computer vision.'
  ],
  contact: [
    { label: "email", href: "mailto:abhaybhandarkar@gmail.com" },
    { label: "cv", href: "pdf/Abhay_Bhandarkar_CV.pdf" },
    { label: "linkedin", href: "https://www.linkedin.com/in/abhaybhandarkar" },
    { label: "scholar", href: "https://scholar.google.com/citations?user=hFilxmsAAAAJ&hl=en" },
    { label: "github", href: "https://github.com/AbhayBhandarkar" }
  ],
  researchBlurb: "My research bridges perception and generation: multimodal AI, computer vision and generative modeling, with a focus on visual reasoning and representation learning for content creation.",
  topics: ["multimodal AI", "computer vision", "generative modeling"],
  mentors: [
    { name: "Vineeth N Balasubramanian", href: "https://people.iith.ac.in/vineethnb/index.html", note: "Microsoft Research India" },
    { name: "Ji Li", href: "https://sites.google.com/view/ji-li-homepage/", note: "Microsoft PowerPoint" },
    { name: "Jamuna S Murthy", href: "https://jamunasmurthy.github.io/", note: "undergraduate thesis advisor" },
    { name: "Vishwachetan D" }
  ]
};

const NEWS_RECENT = 6;

const NEWS = [
  {
    year: 2026,
    items: [
      { type: "paper", text: "<strong>LEGO</strong> accepted at <strong>WACV 2027</strong> (Applications Track). <a href=\"blog/lego/index.html\">Read the blog post</a>." },
      { type: "grant", text: "Received the <strong>ACM IKDD CVPR 2026 Travel Grant</strong> (INR 200,000)." },
      { type: "award", text: "<strong>Second Prize</strong> for my undergraduate thesis, <strong>ChitraKatha</strong>, at Ramaiah Institute of Technology." },
      { type: "award", text: "<strong>Helios</strong> nominated for the <strong>Best Student Paper Award</strong> at EvoStar Applications 2026." },
      { type: "role", date: "Jan 2026", text: "Joined <strong>Microsoft Research India</strong> as a Research Intern with Vineeth N Balasubramanian." },
      { type: "award", text: "Recognized as one of the <strong>EvoStar Outstanding Students of 2026</strong>." },
      { type: "paper", text: "<strong>Pixels to Layers</strong> accepted as an <strong>Oral</strong> at the AI4CC Workshop, CVPR 2026, and to the CVPR 2026 Demos track." },
      { type: "paper", text: "<strong>CAMMEL-ViT Net</strong> received an <strong>Oral Accept</strong> at MIUA 2026." },
      { type: "paper", text: "<strong>VOUCH</strong> accepted to <strong>Findings of AACL-IJCNLP 2026</strong>." },
      { type: "paper", text: "Journal paper <strong>PI-TFN</strong> published in <strong>Engineering Science and Technology, an International Journal</strong> (Elsevier, Q1)." },
      { type: "paper", text: "Journal paper <strong>The Anatomy of a Resilient Phishing Detector</strong> published in <strong>Frontiers in Computer Science</strong> (Q2)." }
    ]
  },
  {
    year: 2025,
    items: [
      { type: "role", date: "Jul 2025", text: "Selected as an <strong>ACM Summer Uplink Intern</strong>, one of 16 chosen from 600+ applicants across India." },
      { type: "grant", text: "Received <strong>$50,000</strong> in IBM compute resources for research in space sustainability." },
      { type: "award", text: "<strong>1st place</strong> (solo) at the CNS Hackathon with the MITRA AI-safety framework." }
    ]
  },
  {
    year: 2024,
    items: [
      { type: "award", text: "<strong>2nd prize</strong> at the ACM Hackathon for CAMMEL-ViT Net." },
      { type: "award", text: "<strong>2nd place</strong> among 800+ participants at Whackiest'24 (CodeRIT)." },
      { type: "award", text: "Regional qualifier at the Solving For India Hackathon (GFG x Google Cloud)." }
    ]
  }
];

// Home page shows the newest post as a card and the next ones as rows, up to this many in total.
const BLOG_ON_HOME = 3;

const BLOG = [
  {
    title: "LEGO: Learned Editable Graphic Outputs for Infographic Decomposition",
    subtitle: "Taking a finished infographic apart, one piece at a time.",
    url: "blog/lego/index.html",
    date: "Dec 2026",
    read: "12 min read",
    cover: "blog/lego/assets/cover.png",
    tags: ["WACV 2027", "paper explainer", "interactive"],
    blurb: "Why the real question in pulling an infographic apart is how many pieces you want, and how SAM's own embedding predicts the answer before cutting. Comes with live demos: drag, recolor and retype a real decomposed poster."
  }
];

const SCHOLAR = "https://scholar.google.com/citations?view_op=view_citation&hl=en&user=hFilxmsAAAAJ&citation_for_view=hFilxmsAAAAJ:";

const PAPERS = {
  main: [
    {
      title: "LEGO: Learned Editable Graphic Outputs for Infographic Decomposition",
      authors: ["Abhay Bhandarkar", "Raghav Kaushik", "Ji Li", "Vineeth N Balasubramanian"],
      venue: "WACV (Applications Track)", year: 2027, note: "to appear", kind: "conference", thumb: "images/papers/lego.jpg",
      links: [{ label: "blog post", href: "blog/lego/index.html" }],
      blurb: "LEGO makes infographic decomposition granularity controllable: from the SAM embedding it predicts how five coarse-to-fine configurations will behave, picks one from a count target, runtime budget or slider, and exports editable SVG and PowerPoint components."
    },
    {
      title: "Pixels to Layers: Turning Generated Infographics into Editable Assets",
      url: "https://ai-for-content-creation.github.io/#acceptedpapers",
      authors: ["Abhay Bhandarkar", "Raghav Kaushik", "Vineeth N Balasubramanian"],
      venue: "AI4CC Workshop, CVPR", year: 2026, award: "Oral", note: "non-archival", kind: ["workshop", "demo"], short: "CVPR AI4CC", thumb: "images/papers/pixels-to-layers.jpg",
      links: [
        { label: "workshop", href: "https://ai-for-content-creation.github.io/#acceptedpapers" },
        { label: "cvpr demo", href: "https://cvpr.thecvf.com/virtual/2026/demonstration/40401" }
      ],
      blurb: "We turn generated infographics into editable, layered assets, bridging generative modeling and content creation. Also accepted to the CVPR 2026 Demos track."
    },
    {
      title: "VOUCH: Counterfactual Contracts for Multi-Agent Coordination",
      url: "https://aclanthology.org/2026.findings-aacl.222/",
      authors: ["Abhay Bhandarkar", "Vedanth Nanesha"],
      venue: "Findings of AACL-IJCNLP", year: 2026, kind: "findings", thumb: "images/papers/vouch.jpg",
      links: [{ label: "paper", href: "https://aclanthology.org/2026.findings-aacl.222/" }],
      blurb: "A multi-agent LLM coordination protocol where every agent claim is a counterfactual contract the protocol tests itself; the dual-side construction cuts wrong-verified decisions by 46-85% across multimodal, code and math tasks without losing accuracy."
    },
    {
      title: "CAMMEL-ViT Net: Context-Aware Memory Modules with Efficient Lightweight Vision Transformers for Image Segmentation",
      url: "https://www.youtube.com/watch?v=C3dKuNWljBQ",
      authors: ["Abhay Bhandarkar", "Jamuna S Murthy", "Amogh Kalasapura"],
      venue: "MIUA", year: 2026, award: "Oral", note: "to appear", kind: "conference", thumb: "images/papers/cammel-vit.jpg",
      links: [{ label: "video", href: "https://www.youtube.com/watch?v=C3dKuNWljBQ" }],
      blurb: "Context-aware memory modules paired with efficient lightweight vision transformers for medical image segmentation."
    },
    {
      title: "Causal Quantification of the Sensitivity-Reliability Trade-Off in Semantic XAI: Comparing Object-Aware (SAM) and Texture-Aware (SLIC) Segmentation",
      url: SCHOLAR + "hqOjcs7Dif8C",
      authors: ["Abhay Bhandarkar", "et al."],
      venue: "AI4Science Workshop, AAAI", year: 2026, kind: "workshop", short: "AAAI AI4Science",
      links: [
        { label: "scholar", href: SCHOLAR + "hqOjcs7Dif8C" }
      ],
      blurb: "A causal framework quantifying how object-aware and texture-aware segmentation shape the sensitivity-reliability trade-off in semantic explainable AI."
    },
    {
      title: "PI-TFN: Enhancing Forecasting Robustness under Limited Historical Context via Physics-Informed Temporal Fusion",
      url: "https://www.sciencedirect.com/science/article/pii/S2215098626002090",
      authors: ["Abhay Bhandarkar", "S. Sridhar", "N. Kiran Kumar", "M. R.", "Rahul S.G.", "T.M. Amirthalakshmi"],
      venue: "Engineering Science and Technology, an International Journal (Elsevier)", year: 2026, note: "Q1", kind: "journal", thumb: "images/papers/pitfn.jpg",
      links: [
        { label: "paper", href: "https://www.sciencedirect.com/science/article/pii/S2215098626002090" },
        { label: "scholar", href: SCHOLAR + "3fE2CSJIrl8C" }
      ],
      blurb: "A physics-informed temporal fusion network that stays robust when historical context is scarce."
    },
    {
      title: "The Anatomy of a Resilient Phishing Detector: An In-Depth Analysis of a Transformer's Interpretability, Causality and Robustness",
      url: "https://www.frontiersin.org/journals/computer-science/articles/10.3389/fcomp.2026.1836418/full",
      authors: ["Vishwachetan D", "Geetha Dayalan", "Abhay Bhandarkar"],
      venue: "Frontiers in Computer Science", year: 2026, note: "Q2", kind: "journal", thumb: "images/papers/phishing-anatomy.jpg",
      links: [
        { label: "paper", href: "https://www.frontiersin.org/journals/computer-science/articles/10.3389/fcomp.2026.1836418/full" },
        { label: "scholar", href: SCHOLAR + "kNdYIx-mwKoC" }
      ],
      blurb: "An in-depth analysis of a transformer phishing detector's interpretability, causal behaviour and robustness."
    },
    {
      title: "Helios: A Co-Designed Landscape-Aware Optimization System Bridging Serial Intelligence and GPU Parallelism",
      url: "https://link.springer.com/chapter/10.1007/978-3-032-23607-4_30",
      authors: ["Nikhil YN", "Abhay Bhandarkar"],
      venue: "EvoStar Applications", year: 2026, short: "EvoStar", kind: "conference", award: "Best Student Paper Nomination",
      links: [
        { label: "springer", href: "https://link.springer.com/chapter/10.1007/978-3-032-23607-4_30" },
        { label: "scholar", href: SCHOLAR + "0EnyYjriUFMC" }
      ],
      blurb: "A co-designed, landscape-aware optimization system that bridges serial intelligence with GPU parallelism."
    },
    {
      title: "Topic Modelling with BERTopic: Understanding the Likings of Humans across Various LLMs via Thorough Analysis of the LMSYS Dataset",
      url: "https://arxiv.org/abs/2510.07557",
      authors: ["Abhay Bhandarkar", "Khushi", "Gaurav Mishra", "et al."],
      venue: "Preprint", year: 2025, kind: "preprint", thumb: "images/papers/bertopic.jpg",
      links: [
        { label: "arXiv", href: "https://arxiv.org/abs/2510.07557" },
        { label: "pdf", href: "https://arxiv.org/pdf/2510.07557" }
      ],
      blurb: "We apply BERTopic to LMSYS-Chat-1M to uncover thematic patterns in how users interact with and judge competing LLMs."
    }
  ],

  course: [
    {
      title: "Augmenting URL-BERT Based Phishing Detection with Favicon Metadata",
      url: SCHOLAR + "KlAtU1dfN6UC",
      authors: ["Abhay Bhandarkar", "Vishwachetan D", "Geetha B"],
      venue: "ICCTRDA", year: 2025, kind: "conference",
      links: [{ label: "scholar", href: SCHOLAR + "KlAtU1dfN6UC" }],
      blurb: "Favicon metadata as an extra signal for URL-BERT phishing detection."
    },
    {
      title: "SIMHA: Sustainable Integrated Microbial and Hydrogen Fuel Cell Architecture for BAS",
      url: "https://ieeexplore.ieee.org/abstract/document/11170862/",
      authors: ["SA Kumar", "Abhay Bhandarkar", "Nagaraju Kottam"],
      venue: "IEEE SPACE", year: 2025, kind: "conference",
      links: [{ label: "ieee", href: "https://ieeexplore.ieee.org/abstract/document/11170862/" }],
      blurb: "A sustainable energy architecture integrating microbial and hydrogen fuel cells."
    },
    {
      title: "CROSS-Sched: A Crossover-Aware ML Scheduler and its Benchmarking on Heterogeneous Systems",
      url: SCHOLAR + "5nxA0vEk-isC",
      authors: ["Abhay Bhandarkar", "M. Mallegowda"],
      venue: "ICAIDS", year: 2026, kind: "conference",
      links: [{ label: "scholar", href: SCHOLAR + "5nxA0vEk-isC" }],
      blurb: "A crossover-aware ML scheduler benchmarked on heterogeneous systems."
    },
    {
      title: "Nowcasting of Wind Energy with LSTM, BiLSTM, and Auto-Regressive Techniques",
      url: SCHOLAR + "ULOm3_A8WrAC",
      authors: ["S. Sridhar", "B. Mallikarjuna", "Abhay Bhandarkar"],
      venue: "Intl. Conference on Power, Control and Computing", year: 2026, short: "PCCC", kind: "conference",
      links: [{ label: "scholar", href: SCHOLAR + "ULOm3_A8WrAC" }],
      blurb: "Short-horizon wind-energy nowcasting with recurrent and auto-regressive models."
    },
    {
      title: "Minds and Materials in Flight: The Dynamic Duo of Smart Materials and Machine Learning in Aerospace Evolution",
      url: "https://www.taylorfrancis.com/chapters/edit/10.1201/9781003545941-2/minds-materials-flight-dynamic-duo-smart-materials-machine-learning-aerospace-evolution-abhay-bhandarkar-nagaraju-kottam-vishwachetan",
      authors: ["Abhay Bhandarkar", "Nagaraju Kottam", "Vishwachetan D"],
      venue: "Advanced Materials in Engineering Applications (Taylor & Francis)", year: 2024, short: "Taylor & Francis", kind: "book chapter",
      links: [{ label: "chapter", href: "https://www.taylorfrancis.com/chapters/edit/10.1201/9781003545941-2/minds-materials-flight-dynamic-duo-smart-materials-machine-learning-aerospace-evolution-abhay-bhandarkar-nagaraju-kottam-vishwachetan" }],
      blurb: "On the integration of smart materials and machine learning for aerospace engineering and design."
    },
    {
      title: "Advancements in Defense Surveillance: Integrating Deep Learning and Enhanced Materials in CubeSAT Systems",
      url: "https://ieeexplore.ieee.org/abstract/document/10667735",
      authors: ["Abhay Bhandarkar", "Riddhi Rai", "Sushma Bylaiah"],
      venue: "IEEE SPACE", year: 2024, kind: "conference",
      links: [{ label: "ieee", href: "https://ieeexplore.ieee.org/abstract/document/10667735" }],
      blurb: "Deep learning and advanced materials for CubeSAT-based defense surveillance."
    },
    {
      title: "Unmasking the AI Hand: A Machine Learning Approach to Deciphering Authorship",
      url: "https://ieeexplore.ieee.org/abstract/document/10512010",
      authors: ["Abhay Bhandarkar", "Vishwachetan D"],
      venue: "IEEE INOCON", year: 2024, kind: "conference",
      links: [{ label: "ieee", href: "https://ieeexplore.ieee.org/abstract/document/10512010" }],
      blurb: "Detecting AI-generated text and telling human from machine authorship."
    },
    {
      title: "TotCareBot: A Comprehensive Approach Towards Enhancing Early Childhood Education through Robotics",
      url: "https://ieeexplore.ieee.org/abstract/document/10748512",
      authors: ["MR Chougala", "B Sushma", "AS Bhayyar", "Abhay Bhandarkar", "PN Pavithra"],
      venue: "IEEE I4C", year: 2024, kind: "conference",
      links: [{ label: "ieee", href: "https://ieeexplore.ieee.org/abstract/document/10748512" }],
      blurb: "An interactive robot for early childhood education."
    }
  ]
};

const EXPERIENCE = [
  { role: "Research Intern", org: "Microsoft Research India", short: "MSR India", logo: "images/logos/microsoft.svg", kind: "research", dates: "Jan 2026 - present",
    links: [{ label: "LEGO blog post", href: "blog/lego/index.html" }],
    text: "With Vineeth N Balasubramanian and Ji Li. Led LEGO (WACV 2027) and the Pixels to Layers decomposition pipeline (CVPR 2026 AI4CC Oral + Demo); working on training-free verification for compositional generalization in image-text models and on evidence-grounded knowledge graphs for lecture slides." },
  { role: "ACM Summer Uplink Intern", org: "ACM India IKDD", short: "ACM Uplink", logo: "images/logos/ikdd.png", kind: "research", dates: "Jul 2025 - Dec 2025",
    text: "One of 16 interns selected from 600+ applicants; Business Guest at Microsoft Research India. Research on diffusion-generated visual content and image decomposition that formed the foundation of Pixels to Layers." },
  { role: "Samsung PRISM Elite Intern", org: "Samsung Research Institute Bengaluru", short: "Samsung PRISM", logo: "images/logos/samsung.png", kind: "industry", dates: "Sep 2025 - Apr 2026",
    text: "Distributed LoRA for parameter-efficient fine-tuning of large-scale models." },
  { role: "Data Science Intern", org: "Altqube", short: "Altqube", logo: "images/logos/altqube.png", kind: "industry", dates: "Sep 2024 - Nov 2024",
    text: "YOLOv8 detection of Lumpy Skin Disease in cattle (96% accuracy) and oriented-bounding-box grain-quality analysis." },
  { role: "Machine Learning Intern", org: "Crisant Technologies", short: "Crisant", logo: "images/logos/crisant.png", kind: "industry", dates: "2023 - 2024",
    text: "Fine-tuned mT5 for English-to-Kannada transliteration for a Karnataka Government project." },
  { role: "Research Intern", org: "ISRO LEOS", short: "ISRO LEOS", logo: "images/logos/isro.svg", kind: "research", dates: "Mar 2023 - Aug 2023",
    text: "LiDAR-based boundary estimation for spacecraft docking, including relative roll, pitch and yaw estimation." }
];

// Misc item: { text, sub (optional second line), meta (year/status on the right) }.
const MISC = [
  {
    tag: "academic service", key: "service",
    items: [
      { text: "Reviewer, <strong>CVPR 2026</strong>", sub: "AI for Content Creation (AI4CC) Workshop", meta: "2026" },
      { text: "Reviewer, <strong>ICML 2026</strong>", sub: "AI4Math, PhilML and AI4GOOD Workshops", meta: "2026" },
      { text: "Emergency Reviewer, <strong>CVIP 2026</strong>", sub: "Intl. Conference on Computer Vision &amp; Image Processing", meta: "2026" },
      { text: "Reviewer, <strong>IEEE CCIC</strong> and <strong>IEEE GSEACT</strong>", sub: "Contemporary Computing Innovations; Emerging and Communication Technologies", meta: "2026" }
    ]
  },
  {
    tag: "teaching &amp; mentoring", key: "mentoring",
    items: [
      { text: "Research Mentor, <strong>IEEE CS IamPro</strong>", sub: "Guiding 3 student teams on multimodal AI and applied computer vision", meta: "2026" },
      { text: "Teaching Assistant, <strong>Machine Learning</strong>", sub: "Ramaiah Institute of Technology", meta: "2025" },
      { text: "Conference Research Mentor, <strong>IEEE SPACE</strong>", sub: "Helping juniors take their work from idea to manuscript", meta: "2024 - 25" }
    ]
  },
  {
    tag: "patents", key: "patents",
    items: [
      { text: "<strong>Microsoft Research</strong> patent application", sub: "With Vineeth N Balasubramanian, Gongjie Qi and Bala Kumaravel", meta: "pending grant" },
      { text: "<strong>JAM</strong> Algorithm for Probabilistic String Search", sub: "App. No. 202541017132 A", meta: "filed" },
      { text: "<strong>SIMHA</strong>: Sustainable Integrated Microbial and Hydrogen Fuel Cell Architecture", sub: "App. No. 202541017133 A", meta: "filed" }
    ]
  },
  {
    tag: "leadership", key: "leadership",
    items: [
      { text: "Vice Chair and Chair, <strong>IEEE Computer Society, RIT</strong>", sub: "Led a 45+ member committee running workshops, hackathons and research initiatives", meta: "2022 - 25" },
      { text: "Founder, <strong>IEEE Student Team for Research &amp; Innovation</strong>", sub: "Student-led group for collaborative undergraduate research", meta: "2024 - 25" },
      { text: "Project Manager, <strong>S.T.A.R.D.U.ST, RIT</strong>", sub: "Flight computer for the Spaceport America Cup", meta: "2023" }
    ]
  }
];
