import type { CVContent, Language } from '@/lib/schema';

export const SEED_CV: Record<Language, CVContent> = {
  id: {
    profile: {
      name: 'ANDEAN PRADANA',
      title: 'Backend, Data Engineering & IT Systems Leader',
      email: 'pradanaandean@gmail.com',
      phone: '0857-7000-5015',
      location: 'Indonesia',
      summaries: [
        {
          label: 'Hybrid Background',
          text: 'Profesional IT dengan kombinasi keahlian Teknik Fisika dan Sistem Informasi yang berpengalaman menjembatani data operasional lapangan dengan pendekatan IT berbasis korporasi.',
        },
        {
          label: 'End-to-End Solutions',
          text: 'Mantan Kepala Departemen IT yang mahir mendesain dan mengimplementasikan sistem end-to-end untuk ketelusuran produk (traceability), kontrol kualitas (QA/QC), serta standardisasi proses industri.',
        },
        {
          label: 'Data-Driven Strategy',
          text: 'Berpengalaman dalam analisis sistem, arsitektur database, dan pemantauan real-time berfokus membangun dashboard terintegrasi yang menyajikan analisis data akurat bagi keputusan strategis C-Level demi meningkatkan produktivitas.',
        },
      ],
    },
    experiences: [
      {
        company: 'Andalan Walet Ekspor',
        role: 'Kepala Departemen IT',
        period: 'Mei 2026 - September 2026',
        location: 'Pasuruan, Indonesia',
        bullets: [
          'Kepemimpinan & Tata Kelola IT: Memimpin kebijakan teknologi perusahaan dan mengawasi seluruh siklus proyek (SDLC) dari inisiasi hingga deployment bersama tim engineer dan data.',
          'Implementasi Portal Monitoring: Membangun Portal Monitoring Terpusat (Enterprise Dashboard) berbasis data real-time untuk menyederhanakan pemantauan arus produksi dan barang bagi manajemen dalam satu pintu.',
          'Optimasi Pipeline & Visibilitas Data: Mengintegrasikan pipeline data yang efisien untuk meningkatkan transparansi operasional serta mempercepat pelaporan manajemen secara signifikan.',
        ],
      },
      {
        company: 'ELITECH TECHNOVISION',
        role: 'SPV QAQC',
        period: 'Juli 2023 - Maret 2024',
        location: 'Surabaya, Indonesia',
        bullets: [
          'Mengembangkan dan mengelola parameter data standar untuk penjaminan kualitas produk serta memastikan akurasi data 100% dalam setiap laporan kepatuhan.',
          'Berkolaborasi dengan tim produksi maupun tim terkait untuk menganalisis data operasional dan menerapkan langkah-langkah perbaikan berbasis data.',
          'Mengelola dan mengaudit dokumentasi kontrol kualitas untuk memastikan seluruh data produksi tercatat dengan akurat dan dapat diakses untuk tinjauan manajemen.',
        ],
      },
      {
        company: 'LAB 1231 FASILKOM UI',
        role: 'Research Assistant',
        period: 'Maret 2022 - Oktober 2022',
        location: 'Depok, Indonesia',
        bullets: [
          'Mengelola akuisisi dan penyimpanan data riset untuk proyek yang didanai hibah, memastikan organisasi data yang terstruktur untuk pelaporan akademik.',
        ],
      },
      {
        company: 'STMIK AMIK BANDUNG',
        role: 'Informatics Engineering Lecturer',
        period: 'Februari 2021 - September 2021',
        location: 'Bandung, Indonesia',
        bullets: [
          'Mengembangkan dan menyampaikan kurikulum teknologi mutakhir, termasuk Artificial Intelligence (AI), Data Science, dan Internet of Things (IoT) dengan fokus pada implementasi praktis di industri.',
          'Membimbing mahasiswa dalam riset dan penyusunan tugas akhir, yang mengasah kemampuan manajemen proyek, kepemimpinan tim, serta validasi metodologi data.',
        ],
      },
      {
        company: 'SENSYNC TECHNOLOGY',
        role: 'Chief Engineer',
        period: 'Januari 2018 - Juni 2019',
        location: 'Bandung, Indonesia',
        bullets: [
          'Memimpin proyek teknis dari awal hingga akhir, termasuk perhitungan biaya, analisis data material, dan kontrol kualitas sistem secara menyeluruh.',
          'Merancang dan mengimplementasikan skema database untuk menyimpan data lingkungan secara real-time dari berbagai sensor IoT.',
        ],
      },
    ],
    educations: [
      {
        institution: 'Institut Teknologi Bandung',
        period: '2016 - 2019',
        degree: 'Magister Teknik Fisika (M.T.)',
        focus: 'SCADA, IoT, dan Prototyping Sensor.',
      },
      {
        institution: 'Universitas Jember',
        period: '2009 - 2015',
        degree: 'Sarjana Komputer (S.Kom)',
        focus: 'Algoritma, Analisis Sistem, dan Pemrograman Database.',
      },
    ],
    publications: [
      {
        publisher: 'ISSAT - Eddas Paper (Conference)',
        year: '2021',
        title: 'Smart Campus Connectivity',
        description:
          'Menerapkan teknologi LoRa di STMIK AMIK Bandung untuk memfasilitasi transmisi data jarak jauh yang efisien bagi aplikasi IoT.',
      },
      {
        publisher: 'ITB - Badan Inteligen Negara (BIN)',
        year: '2018 - 2019',
        title: 'Sistem Deteksi Dini Gas Beracun (Kerja sama ITB-BIN)',
        description:
          'Mengimplementasikan peringatan berbasis data berdasarkan input sensor real-time.',
      },
      {
        publisher: 'LPPM Bandung Institute Of Technology',
        year: '2018',
        title: 'Monitoring Lingkungan Real-Time (DAS Citarum)',
        description:
          'Mengembangkan platform komprehensif untuk pemantauan kualitas air dengan fokus pada akuisisi data sensor yang andal.',
      },
      {
        publisher: 'LPIK Bandung Institute Of Technology',
        year: '2018',
        title: 'Sistem Monitoring Kualitas Udara',
        description:
          'Membangun infrastruktur data untuk pelacakan parameter lingkungan secara real-time.',
      },
    ],
    competencies: [
      {
        title: 'Manajemen Data & Ketertelusuran',
        description:
          'Mahir merancang arsitektur dan alur data yang akurat dari hulu ke hilir untuk memastikan setiap tahapan proses produksi serta pergerakan barang terdokumentasi dengan baik guna mendukung audit internal maupun pemantauan manajemen.',
      },
      {
        title: 'Integrasi Teknologi Industri',
        description:
          'Memahami penerapan teknologi sensor (IoT/SCADA) dan otomatisasi untuk akuisisi data lapangan secara real-time guna mendukung transparansi operasional.',
      },
      {
        title: 'Analisis & Optimasi Sistem',
        description:
          'Terbiasa menganalisis logika sistem, proses bisnis, dan algoritma untuk mengoptimalkan efisiensi kerja skala perusahaan dengan fokus pada keandalan operasional (high availability / zero downtime).',
      },
      {
        title: 'Kontrol Kualitas & Integritas Data',
        description:
          'Ahli dalam mengelola standar kualitas, tata kelola data, dan dokumentasi teknis untuk menjaga integritas laporan produksi dan inventaris bagi keputusan strategis C-Level.',
      },
    ],
  },
  en: {
    profile: {
      name: 'ANDEAN PRADANA',
      title: 'Backend, Data Engineering & IT Systems Leader',
      email: 'pradanaandean@gmail.com',
      phone: '0857-7000-5015',
      location: 'Indonesia',
      summaries: [
        {
          label: 'Hybrid Background',
          text: 'IT professional combining Engineering Physics and Information Systems expertise, experienced in bridging field operational data with enterprise-grade IT architecture.',
        },
        {
          label: 'End-to-End Solutions',
          text: 'Former Head of IT Department skilled in designing and implementing end-to-end systems for product traceability, quality assurance (QA/QC), and industrial process standardization.',
        },
        {
          label: 'Data-Driven Strategy',
          text: 'Experienced in systems analysis, database architecture, and real-time monitoring, focused on building integrated dashboards that deliver accurate data insights for C-Level strategic decisions.',
        },
      ],
    },
    experiences: [
      {
        company: 'Andalan Walet Ekspor',
        role: 'Head of IT Department',
        period: 'May 2026 - September 2026',
        location: 'Pasuruan, Indonesia',
        bullets: [
          'IT Leadership & Governance: Directed corporate technology policy and oversaw the full project lifecycle (SDLC) from initiation to deployment alongside engineering and data teams.',
          'Monitoring Portal Implementation: Built a Centralized Enterprise Monitoring Portal powered by real-time data to unify production and inventory tracking for management.',
          'Pipeline Optimization & Data Visibility: Integrated efficient data pipelines to increase operational transparency and significantly accelerate management reporting.',
        ],
      },
      {
        company: 'ELITECH TECHNOVISION',
        role: 'QA/QC Supervisor',
        period: 'July 2023 - March 2024',
        location: 'Surabaya, Indonesia',
        bullets: [
          'Developed and managed standardized data parameters for product quality assurance, ensuring 100% data accuracy across compliance reports.',
          'Collaborated with production and cross-functional teams to analyze operational data and implement data-driven process improvements.',
          'Managed and audited quality control documentation so all production data remained accurately recorded and accessible for management review.',
        ],
      },
      {
        company: 'LAB 1231 FASILKOM UI',
        role: 'Research Assistant',
        period: 'March 2022 - October 2022',
        location: 'Depok, Indonesia',
        bullets: [
          'Managed research data acquisition and storage for grant-funded projects, ensuring structured data organization for academic reporting.',
        ],
      },
      {
        company: 'STMIK AMIK BANDUNG',
        role: 'Informatics Engineering Lecturer',
        period: 'February 2021 - September 2021',
        location: 'Bandung, Indonesia',
        bullets: [
          'Developed and taught modern technology curricula including Artificial Intelligence (AI), Data Science, and Internet of Things (IoT) with practical industrial focus.',
          'Supervised undergraduate research and final theses, strengthening project management, team leadership, and data methodology validation.',
        ],
      },
      {
        company: 'SENSYNC TECHNOLOGY',
        role: 'Chief Engineer',
        period: 'January 2018 - June 2019',
        location: 'Bandung, Indonesia',
        bullets: [
          'Led end-to-end technical projects including cost estimation, material data analysis, and comprehensive system quality control.',
          'Designed and implemented database schemas to store real-time environmental telemetry from diverse IoT sensors.',
        ],
      },
    ],
    educations: [
      {
        institution: 'Institut Teknologi Bandung',
        period: '2016 - 2019',
        degree: 'Master of Engineering Physics (M.T.)',
        focus: 'SCADA, IoT, and Sensor Prototyping.',
      },
      {
        institution: 'Universitas Jember',
        period: '2009 - 2015',
        degree: 'Bachelor of Computer Science (S.Kom)',
        focus: 'Algorithms, Systems Analysis, and Database Programming.',
      },
    ],
    publications: [
      {
        publisher: 'ISSAT - Eddas Paper (Conference)',
        year: '2021',
        title: 'Smart Campus Connectivity',
        description:
          'Deployed LoRa technology at STMIK AMIK Bandung to enable efficient long-range data transmission for IoT applications.',
      },
      {
        publisher: 'ITB - State Intelligence Agency (BIN)',
        year: '2018 - 2019',
        title: 'Toxic Gas Early Warning System (ITB-BIN Collaboration)',
        description:
          'Implemented data-driven alerting powered by real-time sensor ingestion.',
      },
      {
        publisher: 'LPPM Bandung Institute of Technology',
        year: '2018',
        title: 'Real-Time Environmental Monitoring (Citarum Watershed)',
        description:
          'Developed a comprehensive water-quality monitoring platform focused on reliable sensor data acquisition.',
      },
      {
        publisher: 'LPIK Bandung Institute of Technology',
        year: '2018',
        title: 'Air Quality Monitoring System',
        description:
          'Built real-time data infrastructure for tracking environmental parameters.',
      },
    ],
    competencies: [
      {
        title: 'Data Management & Traceability',
        description:
          'Skilled in designing accurate end-to-end data architectures and flows to document every production stage and inventory movement for internal audits and executive oversight.',
      },
      {
        title: 'Industrial Technology Integration',
        description:
          'Experienced in applying sensor technologies (IoT/SCADA) and automation for real-time field data acquisition to drive operational transparency.',
      },
      {
        title: 'Systems Analysis & Optimization',
        description:
          'Experienced in analyzing system logic, business processes, and algorithms to optimize enterprise efficiency with a focus on high availability and zero downtime.',
      },
      {
        title: 'Quality Control & Data Integrity',
        description:
          'Proficient in quality standards, data governance, and technical documentation to safeguard production and inventory reporting integrity for C-Level decision-making.',
      },
    ],
  },
};
