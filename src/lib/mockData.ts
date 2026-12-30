// BACKEND INTEGRATION POINT: Replace all mock data with API calls to FastAPI backend
export interface Course {
  id: string;
  name: string;
  description: string;
  duration: string;
  mode: string;
  fee: number;
  gst: number;
  modules: number;
  category: string;
  highlights: string[];
  color: string;
}
export interface Module {
  id: string;
  courseId: string;
  number: number;
  name: string;
  description: string;
  duration: string;
  status: 'completed' | 'in-progress' | 'locked';
  materials: number;
  topics: string[];
}
export interface Material {
  id: string;
  courseId: string;
  moduleId: string;
  name: string;
  type: 'PDF' | 'PPT' | 'PPTX' | 'DOC' | 'DOCX' | 'ZIP';
  size: string;
  uploadedAt: string;
  description: string;
}
export interface Student {
  id: string;
  name: string;
  phone: string;
  email: string;
  courseId: string;
  registrationId: string;
  registrationDate: string;
  profilePhoto: string;
  progress: number;
  modulesCompleted: number;
  city: string;
  state: string;
}
export interface Payment {
  id: string;
  studentId: string;
  courseId: string;
  amount: number;
  gst: number;
  total: number;
  status: 'Successful' | 'Pending' | 'Failed';
  transactionId: string;
  date: string;
  method: string;
}
export interface PlacementOpportunity {
  id: string;
  company: string;
  role: string;
  eligibility: string;
  location: string;
  description: string;
  status: 'Open' | 'Closed' | 'Applied';
  ctc: string;
  deadline: string;
  logo: string;
}
export interface Slide {
  id: string;
  courseId: string;
  slideNumber: number;
  title: string;
  subtitle: string;
  content: string[];
  type: 'title' | 'content' | 'highlight' | 'summary';
  bgColor: string;
}
export const COURSES: Course[] = [
  {
    id: 'python-ai',
    name: 'Python & AI Professional',
    description: 'Master Python programming from fundamentals to advanced AI applications. Build real-world projects with machine learning, data analysis, and automation.',
    duration: '4 Months',
    mode: 'Hybrid',
    fee: 24999,
    gst: 4499,
    modules: 7,
    category: 'Artificial Intelligence',
    highlights: ['Python Fundamentals', 'Data Analysis', 'Machine Learning', 'AI Projects', 'Portfolio Building'],
    color: '#8c2c80',
  },
  {
    id: 'data-science-ai',
    name: 'Data Science & AI',
    description: 'Comprehensive data science program covering statistical analysis, visualization, predictive modeling, and AI-driven insights for business decision-making.',
    duration: '5 Months',
    mode: 'Online',
    fee: 29999,
    gst: 5399,
    modules: 8,
    category: 'Data Science',
    highlights: ['Statistics & Math', 'Data Visualization', 'Predictive Modeling', 'Business Intelligence', 'Capstone Project'],
    color: '#8c2c80',
  },
  {
    id: 'generative-ai',
    name: 'Generative AI',
    description: 'Explore the cutting edge of AI — learn to build, fine-tune, and deploy large language models, image generators, and multimodal AI systems.',
    duration: '3 Months',
    mode: 'Online',
    fee: 19999,
    gst: 3599,
    modules: 6,
    category: 'Generative AI',
    highlights: ['LLM Architecture', 'Prompt Engineering', 'Fine-tuning Models', 'RAG Systems', 'Production Deployment'],
    color: '#8c2c80',
  },
  {
    id: 'ai-ml',
    name: 'AI & Machine Learning',
    description: 'Deep dive into machine learning algorithms, neural networks, and practical AI implementation across industries with hands-on labs.',
    duration: '6 Months',
    mode: 'Hybrid',
    fee: 34999,
    gst: 6299,
    modules: 9,
    category: 'Machine Learning',
    highlights: ['ML Algorithms', 'Neural Networks', 'Deep Learning', 'Model Optimization', 'Industry Projects'],
    color: '#8c2c80',
  },
  {
    id: 'computer-vision',
    name: 'Computer Vision',
    description: 'Learn to build visual AI systems — from image classification and object detection to real-time video analysis and autonomous systems.',
    duration: '4 Months',
    mode: 'Hybrid',
    fee: 27999,
    gst: 5039,
    modules: 7,
    category: 'Computer Vision',
    highlights: ['OpenCV Mastery', 'Object Detection', 'Image Segmentation', 'Video Analytics', 'Edge Deployment'],
    color: '#8c2c80',
  },
  {
    id: 'robotics-embedded-ai',
    name: 'Robotics & Embedded AI',
    description: 'Hands-on robotics program combining embedded systems programming, sensor integration, and AI on edge devices for real-world automation.',
    duration: '6 Months',
    mode: 'Offline',
    fee: 39999,
    gst: 7199,
    modules: 10,
    category: 'Robotics',
    highlights: ['Embedded Systems', 'Sensor Integration', 'ROS Framework', 'Edge AI', 'Robot Build Project'],
    color: '#8c2c80',
  },
];
export const MODULES: Module[] = [
  // Python & AI Professional
  {
    id: 'mod-pa-01',
    courseId: 'python-ai',
    number: 1,
    name: 'Python Programming Fundamentals',
    description: 'Variables, data types, control flow, functions, OOP concepts, and Python best practices.',
    duration: '2 Weeks',
    status: 'completed',
    materials: 4,
    topics: ['Variables & Data Types', 'Control Flow', 'Functions', 'OOP in Python'],
  },
  {
    id: 'mod-pa-02',
    courseId: 'python-ai',
    number: 2,
    name: 'SQL & Databases',
    description: 'Relational databases, SQL queries, joins, aggregations, and Python-database integration.',
    duration: '2 Weeks',
    status: 'completed',
    materials: 3,
    topics: ['SQL Basics', 'Joins & Aggregations', 'Python DB Integration', 'Query Optimization'],
  },
  {
    id: 'mod-pa-03',
    courseId: 'python-ai',
    number: 3,
    name: 'Data Analytics with Pandas & NumPy',
    description: 'Data manipulation, cleaning, analysis, and visualization using pandas, NumPy, and Matplotlib.',
    duration: '2 Weeks',
    status: 'in-progress',
    materials: 5,
    topics: ['Pandas DataFrames', 'NumPy Arrays', 'Data Cleaning', 'Matplotlib & Seaborn'],
  },
  {
    id: 'mod-pa-04',
    courseId: 'python-ai',
    number: 4,
    name: 'Machine Learning Foundations',
    description: 'Supervised and unsupervised learning, scikit-learn, model evaluation, and feature engineering.',
    duration: '3 Weeks',
    status: 'locked',
    materials: 6,
    topics: ['Supervised Learning', 'Unsupervised Learning', 'Model Evaluation', 'Feature Engineering'],
  },
  {
    id: 'mod-pa-05',
    courseId: 'python-ai',
    number: 5,
    name: 'Deep Learning with TensorFlow',
    description: 'Neural networks, CNNs, RNNs, transfer learning, and model deployment with TensorFlow.',
    duration: '3 Weeks',
    status: 'locked',
    materials: 5,
    topics: ['Neural Networks', 'CNNs', 'RNNs & LSTMs', 'Transfer Learning'],
  },
  {
    id: 'mod-pa-06',
    courseId: 'python-ai',
    number: 6,
    name: 'Generative AI & LLMs',
    description: 'Introduction to large language models, prompt engineering, fine-tuning, and building AI applications.',
    duration: '2 Weeks',
    status: 'locked',
    materials: 4,
    topics: ['LLM Fundamentals', 'Prompt Engineering', 'LangChain Basics', 'API Integration'],
  },
  {
    id: 'mod-pa-07',
    courseId: 'python-ai',
    number: 7,
    name: 'Deployment & Production',
    description: 'FastAPI, Docker, cloud deployment, CI/CD pipelines, and building production-grade AI applications.',
    duration: '2 Weeks',
    status: 'locked',
    materials: 4,
    topics: ['FastAPI', 'Docker Containers', 'Cloud Deployment', 'CI/CD Pipelines'],
  },
];
export const MATERIALS: Material[] = [
  {
    id: 'mat-pa-01',
    courseId: 'python-ai',
    moduleId: 'mod-pa-01',
    name: 'Python Fundamentals — Complete Guide',
    type: 'PDF',
    size: '4.2 MB',
    uploadedAt: '2026-09-01',
    description: 'Comprehensive PDF covering all Python basics with examples and exercises.',
  },
  {
    id: 'mat-pa-02',
    courseId: 'python-ai',
    moduleId: 'mod-pa-01',
    name: 'Module 1 — Lecture Slides',
    type: 'PPTX',
    size: '8.7 MB',
    uploadedAt: '2026-09-01',
    description: 'Presentation slides used in the live sessions for Module 1.',
  },
  {
    id: 'mat-pa-03',
    courseId: 'python-ai',
    moduleId: 'mod-pa-02',
    name: 'SQL Mastery Workbook',
    type: 'PDF',
    size: '3.1 MB',
    uploadedAt: '2026-09-08',
    description: '50+ SQL exercises with solutions, covering all difficulty levels.',
  },
  {
    id: 'mat-pa-04',
    courseId: 'python-ai',
    moduleId: 'mod-pa-02',
    name: 'Database Schema Examples',
    type: 'ZIP',
    size: '1.4 MB',
    uploadedAt: '2026-09-08',
    description: 'Sample database schemas and practice datasets for SQL exercises.',
  },
  {
    id: 'mat-pa-05',
    courseId: 'python-ai',
    moduleId: 'mod-pa-03',
    name: 'Pandas & NumPy Cheat Sheet',
    type: 'PDF',
    size: '1.8 MB',
    uploadedAt: '2026-09-15',
    description: 'Quick reference guide for the most important Pandas and NumPy operations.',
  },
  {
    id: 'mat-pa-06',
    courseId: 'python-ai',
    moduleId: 'mod-pa-03',
    name: 'Data Analytics Project Files',
    type: 'ZIP',
    size: '12.3 MB',
    uploadedAt: '2026-09-15',
    description: 'Complete project files including datasets, notebooks, and visualizations.',
  },
];
export const MOCK_STUDENT: Student = {
  id: 'STU-2026-001',
  name: 'Arjun Mehta',
  phone: '9876543210',
  email: 'arjun.mehta@gmail.com',
  courseId: 'python-ai',
  registrationId: 'EVOLVE-2026-0001',
  registrationDate: '2026-09-01',
  profilePhoto: '',
  progress: 40,
  modulesCompleted: 2,
  city: 'Bengaluru',
  state: 'Karnataka',
};
export const MOCK_PAYMENTS: Payment[] = [
  {
    id: 'PAY-2026-001',
    studentId: 'STU-2026-001',
    courseId: 'python-ai',
    amount: 24999,
    gst: 4499,
    total: 29498,
    status: 'Successful',
    transactionId: 'TXN8472938471',
    date: '2026-09-01',
    method: 'UPI',
  },
];
export const PLACEMENT_OPPORTUNITIES: PlacementOpportunity[] = [
  {
    id: 'job-001',
    company: 'TechMahindra',
    role: 'Junior AI Engineer',
    eligibility: 'Python & AI Professional / AI & ML graduates',
    location: 'Bengaluru, KA',
    description: 'Work on enterprise AI solutions, NLP pipelines, and model deployment for Fortune 500 clients.',
    status: 'Open',
    ctc: '4.5 – 6 LPA',
    deadline: '2026-10-25',
    logo: 'TM',
  },
  {
    id: 'job-002',
    company: 'Infosys BPM',
    role: 'Data Analyst',
    eligibility: 'Data Science & AI / Python & AI Professional graduates',
    location: 'Hyderabad, TS',
    description: 'Analyze large datasets, build dashboards, and provide actionable insights for business units.',
    status: 'Open',
    ctc: '3.8 – 5 LPA',
    deadline: '2026-10-30',
    logo: 'IN',
  },
  {
    id: 'job-003',
    company: 'Bosch India',
    role: 'Embedded AI Intern',
    eligibility: 'Robotics & Embedded AI graduates',
    location: 'Coimbatore, TN',
    description: 'Develop AI models for edge devices, work with sensor data, and contribute to autonomous systems R&D.',
    status: 'Open',
    ctc: '2.4 – 3.6 LPA',
    deadline: '2026-11-05',
    logo: 'BO',
  },
  {
    id: 'job-004',
    company: 'Wipro AI Labs',
    role: 'ML Engineer Trainee',
    eligibility: 'AI & ML / Data Science graduates',
    location: 'Chennai, TN',
    description: 'Train and optimize ML models, participate in MLOps workflows, and contribute to client AI projects.',
    status: 'Applied',
    ctc: '5 – 7 LPA',
    deadline: '2026-10-15',
    logo: 'WI',
  },
];
export const COURSE_INTRO_SLIDES: Slide[] = [
  {
    id: 'slide-pa-01',
    courseId: 'python-ai',
    slideNumber: 1,
    title: 'Python & AI Professional',
    subtitle: 'Course Introduction',
    content: ['Welcome to Evolve Robotics', 'Your journey into AI begins here'],
    type: 'title',
    bgColor: '#1A1A2E',
  },
  {
    id: 'slide-pa-02',
    courseId: 'python-ai',
    slideNumber: 2,
    title: 'About This Course',
    subtitle: 'What you will learn',
    content: [
      '4-month intensive program',
      'Hybrid learning — live sessions + self-paced',
      '7 comprehensive modules',
      'Real-world project portfolio',
      'Placement assistance included',
    ],
    type: 'content',
    bgColor: '#2D1B69',
  },
  {
    id: 'slide-pa-03',
    courseId: 'python-ai',
    slideNumber: 3,
    title: 'Why Python for AI?',
    subtitle: 'Industry Standard',
    content: [
      '85% of AI engineers use Python daily',
      'Largest ML library ecosystem',
      'Readable, beginner-friendly syntax',
      'Dominant in data science & research',
      'Powers ChatGPT, TensorFlow, PyTorch',
    ],
    type: 'highlight',
    bgColor: '#1E1B4B',
  },
  {
    id: 'slide-pa-04',
    courseId: 'python-ai',
    slideNumber: 4,
    title: 'Module 1 — Python Fundamentals',
    subtitle: 'Weeks 1–2',
    content: [
      'Core Python syntax and data structures',
      'Object-oriented programming (OOP)',
      'File handling and error management',
      'Python libraries ecosystem overview',
    ],
    type: 'content',
    bgColor: '#312E81',
  },
  {
    id: 'slide-pa-05',
    courseId: 'python-ai',
    slideNumber: 5,
    title: 'Module 2 — SQL & Databases',
    subtitle: 'Weeks 3–4',
    content: [
      'Relational database design principles',
      'SQL from basics to advanced queries',
      'Python + PostgreSQL integration',
      'Real-world data modeling',
    ],
    type: 'content',
    bgColor: '#1A1A2E',
  },
  {
    id: 'slide-pa-06',
    courseId: 'python-ai',
    slideNumber: 6,
    title: 'Module 3 — Data Analytics',
    subtitle: 'Weeks 5–6',
    content: [
      'Pandas for data manipulation',
      'NumPy for numerical computing',
      'Matplotlib & Seaborn for visualization',
      'Exploratory data analysis (EDA)',
    ],
    type: 'content',
    bgColor: '#2D1B69',
  },
  {
    id: 'slide-pa-07',
    courseId: 'python-ai',
    slideNumber: 7,
    title: 'Module 4 — Machine Learning',
    subtitle: 'Weeks 7–9',
    content: [
      'Supervised & unsupervised algorithms',
      'scikit-learn complete workflow',
      'Model evaluation & hyperparameter tuning',
      'Feature engineering techniques',
    ],
    type: 'content',
    bgColor: '#1E1B4B',
  },
  {
    id: 'slide-pa-08',
    courseId: 'python-ai',
    slideNumber: 8,
    title: 'Module 5 — Deep Learning',
    subtitle: 'Weeks 10–12',
    content: [
      'Neural network architecture',
      'TensorFlow & Keras framework',
      'CNN for image recognition',
      'RNN & LSTM for sequences',
    ],
    type: 'content',
    bgColor: '#312E81',
  },
  {
    id: 'slide-pa-09',
    courseId: 'python-ai',
    slideNumber: 9,
    title: 'Module 6 — Generative AI',
    subtitle: 'Weeks 13–14',
    content: [
      'Large Language Model fundamentals',
      'Prompt engineering mastery',
      'LangChain for AI applications',
      'Building your own AI chatbot',
    ],
    type: 'highlight',
    bgColor: '#1A1A2E',
  },
  {
    id: 'slide-pa-10',
    courseId: 'python-ai',
    slideNumber: 10,
    title: 'Module 7 — Deployment',
    subtitle: 'Weeks 15–16',
    content: [
      'FastAPI for AI model serving',
      'Docker containerization',
      'Cloud deployment (AWS/GCP)',
      'Building production-grade AI apps',
    ],
    type: 'content',
    bgColor: '#2D1B69',
  },
  {
    id: 'slide-pa-11',
    courseId: 'python-ai',
    slideNumber: 11,
    title: 'Career Outcomes',
    subtitle: 'Where you will go',
    content: [
      'AI/ML Engineer — ₹5–12 LPA',
      'Data Scientist — ₹6–15 LPA',
      'Python Developer — ₹4–8 LPA',
      'Placement assistance for all graduates',
    ],
    type: 'highlight',
    bgColor: '#1E1B4B',
  },
  {
    id: 'slide-pa-12',
    courseId: 'python-ai',
    slideNumber: 12,
    title: 'Let\'s Begin!',
    subtitle: 'Your AI journey starts now',
    content: [
      'Attend all live sessions',
      'Complete weekly assignments',
      'Build your project portfolio',
      'Deeply Rooted in Excellence',
    ],
    type: 'summary',
    bgColor: '#312E81',
  },
];
export const INDIAN_STATES = [
  'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chhattisgarh',
  'Goa', 'Gujarat', 'Haryana', 'Himachal Pradesh', 'Jharkhand', 'Karnataka',
  'Kerala', 'Madhya Pradesh', 'Maharashtra', 'Manipur', 'Meghalaya', 'Mizoram',
  'Nagaland', 'Odisha', 'Punjab', 'Rajasthan', 'Sikkim', 'Tamil Nadu',
  'Telangana', 'Tripura', 'Uttar Pradesh', 'Uttarakhand', 'West Bengal',
  'Delhi', 'Jammu & Kashmir', 'Ladakh', 'Puducherry',
];
export const QUALIFICATIONS = [
  'Class 10 (SSC)', 'Class 12 (HSC)', 'Diploma', 'B.Tech / B.E.', 'B.Sc', 'B.Com',
  'B.A.', 'BCA', 'MCA', 'M.Tech / M.E.', 'M.Sc', 'MBA', 'PhD', 'Other',
];
