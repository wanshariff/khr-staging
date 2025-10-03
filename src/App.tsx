import React, { useEffect, useMemo, useRef, useState } from "react";

// KHR Revamp — Interactive Prototype (single-file React, TSX)
// Purpose: Validate IA, flows, and CTAs while preserving existing KHR copy (re-structured only).
// Partners page updated with enhanced IA, role-based groupings, and richer profile overlays.

// ---------------- Types ----------------
export type Person = {
  name: string;
  role: string;
  email?: string;
  bio?: string[];
};
export type ServiceItem = {
  key: string;
  title: string;
  excerpt?: string;
  details: React.ReactNode;
};
export type PageName =
  | "Home"
  | "About"
  | "People"
  | "Services"
  | "Clients"
  | "Insights"
  | "Career"
  | "Contact";

// Extended structures for team content
type PartnerProfile = {
  name: string;
  title: string;
  office: string;
  summary: string;
  email: string;
  phone?: string;
  years: string;
  memberships: string[];
  focus: string[];
  expertise: string[];
  highlights: string[];
  credentials: string[];
  degrees: string[];
  serviceTags: string[];
  industryTags: string[];
  certifications: string[];
  verbatimBio: string[];
  vcard?: string;
};

type TeamLeader = {
  name: string;
  role: string;
  office: string;
  focus: string;
  email: string;
  phone?: string;
  bio?: string[];
  practice: string;
  serviceTags?: string[];
  industryTags?: string[];
  certifications?: string[];
};

type DirectoryEntry = {
  name: string;
  displayRole: string;
  roleCategory: "Partner" | "MD" | "Manager" | "Consultant";
  practice: string;
  office: string;
  email: string;
  phone?: string;
  serviceTags: string[];
  industryTags: string[];
  certifications: string[];
};

type TaxLeader = {
  name: string;
  role: string;
  summary: string;
  email: string;
  office: string;
  serviceTags: string[];
  industryTags: string[];
  certifications: string[];
};

// ---------------- Utilities ----------------
const classNames = (...classes: Array<string | boolean | null | undefined>) =>
  classes.filter(Boolean).join(" ");

const copyToClipboard = async (value: string) => {
  if (navigator?.clipboard?.writeText) {
    await navigator.clipboard.writeText(value);
    return;
  }

  const textarea = document.createElement("textarea");
  textarea.value = value;
  textarea.setAttribute("readonly", "");
  textarea.style.position = "absolute";
  textarea.style.left = "-9999px";
  document.body.appendChild(textarea);
  textarea.select();
  document.execCommand("copy");
  document.body.removeChild(textarea);
};

// ---------------- UI Helpers ----------------
function Section({
  id,
  title,
  subtitle,
  children,
}: {
  id?: string;
  title?: string;
  subtitle?: string;
  children?: React.ReactNode;
}) {
  return (
    <section id={id} className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      {title && (
        <h2 className="text-2xl md:text-3xl font-semibold tracking-tight mb-2 text-gray-900">
          {title}
        </h2>
      )}
      {subtitle && (
        <p className="text-sm md:text-base text-gray-600 mb-6 max-w-3xl">
          {subtitle}
        </p>
      )}
      {children}
    </section>
  );
}

const InfoBadge = ({ label }: { label: string }) => (
  <span className="px-2.5 py-1 rounded-full bg-gray-100 text-gray-700 text-xs font-medium inline-flex items-center gap-1">
    <span className="text-gray-400">●</span>
    {label}
  </span>
);

function Chip({ label }: { label: string }) {
  return (
    <span className="px-2 py-1 rounded-md bg-gray-100 text-gray-700 text-xs mr-2 mb-2 inline-block">
      {label}
    </span>
  );
}

function Disclosure({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);
  return (
    <div className="border border-gray-200 rounded-2xl p-5 bg-white shadow-sm">
      <button
        className="w-full flex justify-between items-center text-left"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
      >
        <span className="font-medium text-gray-900">{title}</span>
        <span className="text-sm text-gray-500">{open ? "Hide" : "Read"}</span>
      </button>
      {open && (
        <div className="mt-4 text-gray-700 text-sm leading-relaxed space-y-3">
          {children}
        </div>
      )}
    </div>
  );
}

// Unused component - kept for potential future use
// function ServicesPanel({ items }: { items: ServiceItem[] }) {
//   const [active, setActive] = useState<string | null>(null);
//   return (
//     <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
//       {items.map((item) => (
//         <div
//           key={item.key}
//           className={classNames(
//             "rounded-2xl border bg-white p-5 shadow-sm",
//             active === item.key ? "border-gray-900" : "border-gray-200"
//           )}
//         >
//           <div className="flex items-start justify-between gap-3">
//             <h4 className="font-semibold text-gray-900">{item.title}</h4>
//             <button
//               onClick={() =>
//                 setActive((current) => (current === item.key ? null : item.key))
//               }
//               className="text-xs rounded-full px-3 py-1 ring-1 ring-gray-300 hover:bg-gray-50"
//             >
//               {active === item.key ? "Hide" : "Details"}
//             </button>
//           </div>
//           {item.excerpt && (
//             <p className="text-sm text-gray-600 mt-2">{item.excerpt}</p>
//           )}
//           {active === item.key && (
//             <div className="mt-4 text-sm text-gray-700 space-y-3">
//               {item.details}
//             </div>
//           )}
//         </div>
//       ))}
//     </div>
//   );
// }

function Header({
  current,
  onNavigate,
}: {
  current: PageName;
  onNavigate: (page: PageName) => void;
}) {
  const navItems: Array<{ page: PageName; label: string }> = [
    { page: "Home", label: "Home" },
    { page: "About", label: "About Us" },
    { page: "People", label: "Our People" },
    { page: "Services", label: "Services" },
    { page: "Insights", label: "News & Insights" },
    { page: "Contact", label: "Contact" },
  ];
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    document.body.classList.toggle("overflow-hidden", mobileOpen);
    return () => document.body.classList.remove("overflow-hidden");
  }, [mobileOpen]);

  const handleNavigate = (page: PageName) => {
    onNavigate(page);
    setMobileOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 bg-white/85 backdrop-blur border-b border-gray-200">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
        <a
          className="font-semibold text-lg text-gray-900"
          href="#"
          onClick={(event) => {
            event.preventDefault();
            handleNavigate("Home");
          }}
        >
          KHR
        </a>
        <nav className="hidden md:flex md:flex-1 items-center justify-center gap-6">
          {navItems.map((item) => (
            <button
              key={item.page}
              onClick={() => handleNavigate(item.page)}
              className={classNames(
                "text-sm transition-colors",
                current === item.page
                  ? "text-gray-900 font-medium"
                  : "text-gray-600 hover:text-gray-900"
              )}
            >
              {item.label}
            </button>
          ))}
        </nav>
        <div className="flex items-center gap-3">
          <a
            href="#contact"
            onClick={(event) => {
              event.preventDefault();
              handleNavigate("Contact");
            }}
            className="hidden sm:inline-flex rounded-xl px-4 py-2 bg-gray-900 text-white text-sm font-medium shadow-sm hover:bg-gray-800"
          >
            Get in touch
          </a>
          <button
            className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-full border border-gray-300 text-gray-700"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label="Toggle navigation"
          >
            <span className="sr-only">Toggle navigation</span>
            <svg
              className="w-5 h-5"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
            >
              {mobileOpen ? (
                <path d="M6 18L18 6M6 6l12 12" />
              ) : (
                <path d="M4 7h16M4 12h16M4 17h16" />
              )}
            </svg>
          </button>
        </div>
      </div>
      <div
        className={classNames(
          "md:hidden fixed inset-0 z-30 transition-opacity duration-200",
          mobileOpen
            ? "pointer-events-auto opacity-100"
            : "pointer-events-none opacity-0"
        )}
      >
        <div
          className="absolute inset-0 bg-gray-900/60"
          onClick={() => setMobileOpen(false)}
        />
        <div className="absolute top-0 right-0 bottom-0 w-72 max-w-[80vw] bg-white shadow-xl p-6 flex flex-col gap-4">
          <nav className="flex flex-col gap-3">
            {navItems.map((item) => (
              <button
                key={item.page}
                onClick={() => handleNavigate(item.page)}
                className={classNames(
                  "text-base text-left",
                  current === item.page
                    ? "text-gray-900 font-semibold"
                    : "text-gray-600"
                )}
              >
                {item.label}
              </button>
            ))}
          </nav>
          <button
            onClick={() => handleNavigate("Contact")}
            className="mt-auto rounded-xl px-4 py-2 bg-gray-900 text-white text-sm font-medium shadow-sm hover:bg-gray-800"
          >
            Speak with us
          </button>
        </div>
      </div>
    </header>
  );
}

function Footer({ onNavigate }: { onNavigate: (page: PageName) => void }) {
  const quickLinks: { label: string; target: PageName }[] = [
    { label: "About Us", target: "About" },
    { label: "Our People", target: "People" },
    { label: "Our Services", target: "Services" },
    { label: "Career", target: "Career" },
    { label: "Speak to an Advisor", target: "Contact" },
  ];

  return (
    <footer className="mt-16 border-t border-gray-200 bg-white">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 flex flex-col gap-4 text-center">
        <p className="text-sm font-medium text-gray-900">
          KHR — Business Advisors in Strategy, Assurance &amp; Taxation
        </p>
        <div className="flex justify-center flex-wrap gap-4 text-sm text-gray-600">
          {quickLinks.map((item) => (
            <button
              key={item.label}
              onClick={() => onNavigate(item.target)}
              className="hover:text-gray-900"
            >
              {item.label}
            </button>
          ))}
        </div>
        <p className="text-xs text-gray-500">
          &copy; {new Date().getFullYear()} KHR — Prototype for UX review
        </p>
      </div>
    </footer>
  );
}

// ---------------- Content Data ----------------
const assurance: ServiceItem[] = [
  {
    key: "fsa",
    title: "Financial Statements Audit",
    excerpt:
      "Our objective in an audit engagement is to express our opinion on the financial statements, in accordance with applicable standards.",
    details: (
      <div className="space-y-4 text-sm leading-relaxed">
        <p>
          Our objective in an audit engagement is to express our opinion on the
          financial statements. In pursuing an audit engagement we adhere
          strictly to applicable auditing standards and procedures both in
          Malaysia and those adopted by the Malaysian Institute of Accountants
          (MIA) from the International Standards on Auditing.
        </p>
        <p>
          Our approach to each audit engagement involves specific risk
          assessment procedures to obtain an understanding of the business, the
          industry and the control environment within which our clients operate.
          The results from the risk assessment procedures would be the basis for
          our audit planning to focus on areas that are significant to the
          financial statements. We would also consider other inherent and
          control risk factors and, where assessed necessary, perform other
          related procedures on our clients’ systems and controls. The field
          work phase would involve further assessment of the systems and
          controls in support of the audit work on the financial statements
          accounts.
        </p>
        <p>
          During the finalisation stage we access the results of the tests
          performed on the internal controls on the financial statement balances
          or classes of transactions and other evidence obtained to evaluate
          whether the financial statements are presented fairly in all material
          aspects in accordance with the applicable financial reporting
          framework. We would also brief our clients on areas where weaknesses
          in control have been identified as well as recommendations to improve
          the weaknesses.
        </p>
        <p>
          Our firm supports International Standards of Auditing in respect to
          quality control and other relevant professional standards in terms of
          ensuring that audits are performed properly. Our staff are provided
          with the necessary resources and have the appropriate capabilities,
          competence and commitment to ethical principles. We have established
          policies and procedures designed to provide reasonability assurance
          that audits performed by us are in compliance with professional
          standards applicable to an audit engagement.
        </p>
      </div>
    ),
  },
  {
    key: "fdd",
    title: "Financial Due Diligence",
    excerpt:
      "Independent, reliable replications of a target’s financial reports and disclosures to inform decision-making.",
    details: (
      <div className="space-y-4 text-sm leading-relaxed">
        <p>
          The purpose of due diligence is to provide an independent, reliable
          and forensic replication of the management of the target company’s
          financial reports as well as disclosures of its operational aspects
          incorporated in a feasibility study. The results of the exercise would
          be useful in the decision‐making process.
        </p>
        <p>
          The process of the due diligence review would encompass the target
          company’s (i) financial performance and position, (ii) the quality of
          its earning as well as (iii) controls in place in generating financial
          information. This exercise would also consider the inherent risk
          factors, the current viability of the target business as well as the
          sustainability of future revenue and earnings. The results of the
          review would also indicate the issues and risks as well as our
          recommended mitigations that should be considered by our clients.
        </p>
        <p>
          The analysis and conclusions would be made based on financial and
          non-financial information provided by the target company’s management,
          market information and our experience in reviewing companies within
          the same industry. This would involve analysis of historical financial
          performance; understanding the earnings drivers and its
          sustainability; as well as identification of assets, liabilities and
          off-balance sheet exposures to enable a review of the financial
          strength of the target company.
        </p>
        <p>
          The outcome of the review would be summarised in a report which should
          be considered with other information and analysis undertaken by our
          clients.
        </p>
      </div>
    ),
  },
  {
    key: "fi",
    title: "Financial Investigations",
    excerpt:
      "Objective, independent reviews where irregularities are suspected—ranging from transaction testing to process reviews.",
    details: (
      <div className="space-y-4 text-sm leading-relaxed">
        <p>
          In the case of suspicion or awareness of irregularities in our
          clients’ operations and reporting processes, we would conduct an
          objective and independent review which would include tests of
          transactions and processes to ascertain the nature and extent of
          irregularities and weaknesses in controls.
        </p>
        <p>
          We use a rigorous review framework, comprising the identification of
          the issues and parties involved as well as comprehensive test
          procedures to ascertain the nature and extent of irregularities.
          Following the review, we would prepare a report to our clients, their
          legal advisers and/or the authorities for further actions and
          follow-up investigation.
        </p>
      </div>
    ),
  },
  {
    key: "spa",
    title: "Other Special Purpose Assurance & Investigative Assignments",
    excerpt:
      "Targeted reviews to provide assurance for specific purposes—including agreed-upon procedures and controls testing.",
    details: (
      <div className="space-y-4 text-sm leading-relaxed">
        <p>
          We provide independent reviews whereby our methodology is customised
          to meet our clients’ specific requirements. The objective is to
          provide sufficient evidence to enable us to conclude on the subject
          matter in accordance with the applicable reporting frameworks. This
          may include agreed-upon procedures and other engagements designed for
          specific purposes.
        </p>
      </div>
    ),
  },
  {
    key: "it",
    title: "IT Audit & Related Technology Services",
    excerpt:
      "Risk-based IT audits and advisory—from governance and security to business continuity and data analytics.",
    details: (
      <div className="space-y-6 text-sm leading-relaxed">
        <div>
          <h4 className="font-semibold mb-1 text-gray-900">
            IT Audit & Advisory Services
          </h4>
          <ul className="list-disc ml-5 space-y-1 text-gray-700">
            <li>Risk-based information systems audits</li>
            <li>Control assurance of computerised systems</li>
            <li>Information technology governance assessment</li>
            <li>Information security assessment</li>
            <li>Business continuity and disaster recovery planning</li>
            <li>Data analytics for audit and assurance</li>
            <li>IT project reviews</li>
          </ul>
        </div>
        <div>
          <h4 className="font-semibold mb-1 text-gray-900">
            Internal Audit Related
          </h4>
          <ul className="list-disc ml-5 space-y-1 text-gray-700">
            <li>Information security policy review</li>
            <li>Information governance framework assessment</li>
            <li>Business continuity planning reviews</li>
            <li>General and application controls reviews</li>
            <li>IT procurement effectiveness reviews</li>
            <li>IT audit analytics and data analysis</li>
          </ul>
        </div>
        <div>
          <h4 className="font-semibold mb-1 text-gray-900">
            IT Governance, Risk &amp; Compliance
          </h4>
          <ul className="list-disc ml-5 space-y-1 text-gray-700">
            <li>Board and senior management engagement on IT risks</li>
            <li>IT risk management policy and framework</li>
            <li>IT governance framework review and advisory</li>
            <li>IT value and performance assessment</li>
          </ul>
        </div>
        <div>
          <h4 className="font-semibold mb-1 text-gray-900">
            Information Security Advisory
          </h4>
          <ul className="list-disc ml-5 space-y-1 text-gray-700">
            <li>Information security management framework</li>
            <li>Security policy and standards</li>
            <li>Business continuity and disaster recovery plan</li>
            <li>Network and infrastructure security</li>
            <li>Application security and secure development practices</li>
            <li>Security awareness programmes</li>
            <li>
              Vulnerability assessment &amp; penetration testing (VAPT)
              facilitation
            </li>
          </ul>
        </div>
        <div>
          <h4 className="font-semibold mb-1 text-gray-900">
            Digitalisation &amp; Transformation
          </h4>
          <ul className="list-disc ml-5 space-y-1 text-gray-700">
            <li>IT strategy development</li>
            <li>Digital transformation roadmap</li>
            <li>Data governance and analytics</li>
            <li>Technology enablement</li>
          </ul>
        </div>
      </div>
    ),
  },
];

const taxation: ServiceItem[] = [
  {
    key: "advisory",
    title: "Tax Advisory",
    details: (
      <div className="space-y-4 text-sm leading-relaxed">
        <p>
          The complexities of fiscal changes and complications arising from
          taxation matters pose challenges for individual and corporate
          taxpayers in adhering to their increased regulatory obligations. While
          this can be burdensome to many, we believe that these challenges can
          be overcome through in-depth understanding of the specific tax issues
          and requirements, careful and strategic planning as well as innovative
          approaches to solutions in mitigating your tax risks.
        </p>
        <p>
          Our Tax Advisory services comprise Individual and Corporate Tax
          Planning, Cross-Border Taxation Strategy, Tax Risk Management, and
          Incentive planning. We deliver tailored solutions to address your tax
          needs in our aim to optimise your tax position and reduce the impact
          of tax liabilities.
        </p>
      </div>
    ),
  },
  {
    key: "management",
    title: "Tax Management",
    details: (
      <div className="space-y-4 text-sm leading-relaxed">
        <p>
          Compliance is integral within the core of all our taxation activities.
          KHR’s Tax Management services—comprising Income Tax, Withholding Tax
          and Real Property Gains Tax (RPGT)—concentrate on increasing the
          effectiveness of your business processes by ensuring adherence to
          regulatory requirements and timelines set by the authorities.
        </p>
        <p>
          Encompassing all aspects of compliance, our services range from
          preparing and coordinating the submission of tax returns to managing
          liaison with the Inland Revenue Board of Malaysia. We leverage our
          knowledge and experience to your advantage by providing strategic
          advice on identifying and securing tax savings as well as managing
          risks, thus enabling you to benefit from a more organised and
          effective tax procedure.
        </p>
      </div>
    ),
  },
  {
    key: "indirect",
    title: "Indirect Tax",
    details: (
      <div className="space-y-4 text-sm leading-relaxed">
        <p>
          Indirect taxes such as sales tax and service tax are often overlooked
          yet can significantly impact businesses. Due to the expanding global
          marketplace, fiscal changes including indirect taxes can result in
          major cost burdens and regulatory compliance issues.
        </p>
        <p>
          Our Indirect Tax services—encompassing Sales Tax, Service Tax and
          Stamp Duties—assist you in managing and controlling indirect tax risks
          and compliance at both the local and international levels. We work
          proactively with you, understand your industry, and facilitate
          planning efforts, seeking opportunities for incentive schemes,
          identifying problem areas for rectification, and helping you reduce
          liabilities while maximising tax savings.
        </p>
      </div>
    ),
  },
  {
    key: "trscan",
    title: "Tax Planning — TR Scan",
    details: (
      <div className="space-y-4 text-sm leading-relaxed">
        <p>
          TR Scan is our own product created to review and analyse your tax
          position for both personal and other entities including corporations
          and foundations. TR Scan provides a preliminary diagnostic of issues
          requiring attention and we then assist you to address them. TR Scan
          works on a risk-based approach.
        </p>
      </div>
    ),
  },
];

const otherServices: ServiceItem[] = [
  {
    key: "erm",
    title: "Enterprise Risk Management",
    details: (
      <div className="space-y-4 text-sm leading-relaxed">
        <p>
          Our risk management framework focuses on enterprise-wide risk
          identification, assessment and control measures that improve your
          organisation’s risk management approach to achieve corporate
          objectives. We also provide recommendations for improving processes by
          encouraging risk awareness among team members and enhancing the
          sharing of risk-related information, ultimately enhancing enterprise
          and shareholder value through improved performance.
        </p>
      </div>
    ),
  },
  {
    key: "ia",
    title: "Internal Audit",
    details: (
      <div className="space-y-4 text-sm leading-relaxed">
        <p>
          We adopt a strategic, risk-based approach to internal audit to help
          improve performance and operating efficiency, while maintaining risks
          at a tolerable level. Our approaches include:
        </p>
        <ul className="list-disc ml-5 space-y-1 text-gray-700">
          <li>Setting up the Internal Audit function</li>
          <li>Total outsourcing of Internal Audit</li>
          <li>
            Co-sourcing specific functions in the Internal Audit Department
          </li>
          <li>
            Independent assessment and quality review of the existing Internal
            Audit Department
          </li>
        </ul>
        <p>
          Combining our knowledge, technology and experience yields greater
          assurance and deeper insight into improving corporate governance and
          control processes.
        </p>
      </div>
    ),
  },
  {
    key: "esg",
    title: "Environmental, Social &amp; Governance (ESG)",
    details: (
      <div className="text-sm leading-relaxed">
        <p>Overview available upon request.</p>
      </div>
    ),
  },
  {
    key: "id",
    title: "Integrated Development",
    details: (
      <div className="text-sm leading-relaxed">
        <p>Overview available upon request.</p>
      </div>
    ),
  },
];

// ---------------- Services (New IA) ----------------
type ServiceCategory = "Assurance" | "Taxation" | "Others";
type FAQItem = { q: string; a: string };
type InsightLink = { title: string; href: string };
type LeadRef = { name: string; office: string };
type SubService = {
  id: string; // anchor id
  key: string;
  name: string;
  category: ServiceCategory;
  outcomeLine: string;
  glance: string[]; // 2-3 bullets
  audiences: string[]; // tags
  outcomes: string[]; // 3 bullets
  deliverables: string[];
  steps: string[]; // 4 steps
  insights: InsightLink[];
  original?: React.ReactNode; // verbatim content
  faqs: FAQItem[];
  lead?: LeadRef;
  timeEstimate?: string; // e.g., "2-minute read"
  needs?: string[]; // Compliance/Controls/Growth
};

const globalFAQs: FAQItem[] = [
  {
    q: "What documents do we prepare?",
    a: "We’ll confirm a tailored checklist during scoping. Typical items include prior financials, trial balances, relevant contracts and policies.",
  },
  {
    q: "How long will it take?",
    a: "Most engagements span 2–8 weeks depending on scope and readiness. We’ll share a timeline and weekly updates.",
  },
  {
    q: "How do you communicate?",
    a: "A partner and manager will be your points of contact. Expect planned check-ins, an issues log, and prompt escalations when needed.",
  },
  {
    q: "How are fees structured?",
    a: "Fixed fees for defined scopes; time-and-materials where appropriate. We provide a written proposal before work begins.",
  },
];

// Utility: pick a default lead for a service
const defaultLeadByCategory: Record<ServiceCategory, LeadRef> = {
  Assurance: { name: "Ahmad Shahrul Hj Mohamed", office: "Kuala Lumpur" },
  Taxation: { name: "Mohamad Rosdi Ibrahim", office: "Kuala Lumpur" },
  Others: { name: "Wan Muhammad Al Amin Wan Ismail", office: "Kuala Lumpur" },
};

const subServices: SubService[] = [
  {
    id: "audit-assurance",
    key: "audit",
    name: "Audit & Assurance",
    category: "Assurance",
    outcomeLine: "Reliable financial statements that stand up to scrutiny.",
    glance: [
      "Partner-led planning with fewer surprises",
      "Risk-based execution aligned to standards",
      "On-time close with clear issues log",
    ],
    audiences: ["SME", "Enterprise", "GLC", "Public Sector"],
    outcomes: [
      "Reliable reporting that passes scrutiny",
      "Early issue surfacing and remediation",
      "Transparent governance disclosures",
    ],
    deliverables: [
      "Audit planning memo",
      "Weekly fieldwork updates",
      "Issues log with recommendations",
      "Final report & management letter",
    ],
    steps: ["Discover", "Plan", "Fieldwork", "Report"],
    insights: [
      { title: "Budget 2025 – Highlights", href: "#" },
      { title: "MIA Conference – 2024", href: "#" },
    ],
    original: assurance[0]?.details,
    faqs: [
      { q: "What documents do we prepare?", a: globalFAQs[0].a },
      { q: "How long will it take?", a: globalFAQs[1].a },
      { q: "How do you communicate?", a: globalFAQs[2].a },
      { q: "How are fees structured?", a: globalFAQs[3].a },
    ],
    lead: defaultLeadByCategory.Assurance,
    timeEstimate: "2-minute read",
    needs: ["Compliance", "Controls"],
  },
  {
    id: "internal-audit",
    key: "ia",
    name: "Internal Audit",
    category: "Assurance",
    outcomeLine: "Stronger controls and governance with risk-based IA.",
    glance: [
      "Set up or co-source your IA function",
      "Risk-based plans with practical remediation",
      "Clear reporting and tracking",
    ],
    audiences: ["SME", "Enterprise", "GLC", "Public Sector"],
    outcomes: [
      "Risk coverage aligned to your objectives",
      "Actionable recommendations",
      "Improved control environment",
    ],
    deliverables: [
      "Annual IA plan",
      "Fieldwork reports",
      "Management action plans",
      "Follow-up reviews",
    ],
    steps: ["Discover", "Plan", "Fieldwork", "Report"],
    insights: [
      { title: "Internal Controls Checklist", href: "#" },
      { title: "Audit Committee Brief", href: "#" },
    ],
    original: otherServices.find((s) => s.key === "ia")?.details,
    faqs: globalFAQs,
    lead: defaultLeadByCategory.Assurance,
    timeEstimate: "2-minute read",
    needs: ["Controls", "Growth"],
  },
  {
    id: "erm",
    key: "erm",
    name: "Enterprise Risk Management",
    category: "Assurance",
    outcomeLine: "Enterprise-wide risk visibility and response.",
    glance: [
      "Identify and prioritise key risks",
      "Define controls and owners",
      "Embed risk awareness",
    ],
    audiences: ["Enterprise", "GLC", "Public Sector"],
    outcomes: [
      "Aligned risk register and appetite",
      "Clear mitigation plans",
      "Better reporting to boards",
    ],
    deliverables: [
      "Risk register & heatmap",
      "Risk policy & framework",
      "Mitigation plans",
      "Reporting templates",
    ],
    steps: ["Discover", "Plan", "Implement", "Report"],
    insights: [
      { title: "ERM in Practice", href: "#" },
      { title: "Board Oversight Essentials", href: "#" },
    ],
    original: otherServices.find((s) => s.key === "erm")?.details,
    faqs: globalFAQs,
    lead: defaultLeadByCategory.Assurance,
    timeEstimate: "2-minute read",
    needs: ["Controls", "Growth"],
  },
  {
    id: "esg",
    key: "esg",
    name: "ESG Advisory",
    category: "Assurance",
    outcomeLine: "Pragmatic ESG metrics and disclosures.",
    glance: ["Material topics", "Baseline & targets", "Reporting ready"],
    audiences: ["Enterprise", "GLC", "Public Sector"],
    outcomes: [
      "Prioritised ESG topics",
      "Measurable KPIs",
      "Clear reporting cadence",
    ],
    deliverables: [
      "Materiality map",
      "KPI library",
      "Disclosures pack",
      "Roadmap",
    ],
    steps: ["Discover", "Plan", "Enable", "Report"],
    insights: [
      { title: "ESG Metrics 101", href: "#" },
      { title: "Reporting Pitfalls", href: "#" },
    ],
    original: otherServices.find((s) => s.key === "esg")?.details,
    faqs: globalFAQs,
    lead: defaultLeadByCategory.Assurance,
    timeEstimate: "2-minute read",
    needs: ["Growth", "Compliance"],
  },
  {
    id: "tax-advisory",
    key: "tax",
    name: "Tax Advisory",
    category: "Taxation",
    outcomeLine: "Optimised position with managed compliance and risk.",
    glance: ["Planning & strategy", "Compliance cadence", "Risk visibility"],
    audiences: ["SME", "Enterprise", "GLC", "Public Sector"],
    outcomes: [
      "Optimised tax position",
      "On-time compliance",
      "Reduced dispute risk",
    ],
    deliverables: [
      "Tax planning memo",
      "Compliance calendar",
      "Liaison with authorities",
      "Advisory on incentives",
      "Includes: Tax Management / Indirect / TR Scan",
    ],
    steps: ["Discover", "Plan", "Execute", "Review"],
    insights: [
      { title: "Budget 2025 – Highlights", href: "#" },
      { title: "Indirect Tax Watch", href: "#" },
    ],
    original: taxation.find((s) => s.key === "advisory")?.details,
    faqs: globalFAQs,
    lead: defaultLeadByCategory.Taxation,
    timeEstimate: "2-minute read",
    needs: ["Compliance", "Growth"],
  },
  {
    id: "it-audit-tech",
    key: "it-audit",
    name: "IT Audit & Technology Assurance",
    category: "Others",
    outcomeLine: "ITGC, security and continuity that satisfy auditors.",
    glance: ["Governance & risk", "Security & continuity", "Analytics"],
    audiences: ["Enterprise", "GLC", "Public Sector", "SME"],
    outcomes: [
      "Clear ITGC coverage",
      "Reduced audit findings",
      "Resilience & uptime",
    ],
    deliverables: [
      "ITGC review",
      "Security assessment",
      "BCP/DRP review",
      "Audit analytics",
    ],
    steps: ["Discover", "Plan", "Fieldwork", "Report"],
    insights: [
      { title: "ITGC: What Auditors Look For", href: "#" },
      { title: "DRP Readiness", href: "#" },
    ],
    original: assurance.find((s) => s.key === "it")?.details,
    faqs: globalFAQs,
    lead: defaultLeadByCategory.Others,
    timeEstimate: "2-minute read",
    needs: ["Controls", "Compliance"],
  },
  {
    id: "integrated-development",
    key: "id",
    name: "Integrated Development",
    category: "Others",
    outcomeLine: "Strategy and enablement for complex change.",
    glance: ["Roadmaps", "Enablement", "Delivery oversight"],
    audiences: ["Enterprise", "GLC", "Public Sector"],
    outcomes: ["Aligned roadmap", "Business enablement", "Governed delivery"],
    deliverables: [
      "Strategy deck",
      "Operating model",
      "Delivery governance",
      "Change artefacts",
    ],
    steps: ["Discover", "Design", "Enable", "Review"],
    insights: [
      { title: "Operating Models", href: "#" },
      { title: "Change that Sticks", href: "#" },
    ],
    original: otherServices.find((s) => s.key === "id")?.details,
    faqs: globalFAQs,
    lead: defaultLeadByCategory.Others,
    timeEstimate: "2-minute read",
    needs: ["Growth"],
  },
];

const serviceCategories: ServiceCategory[] = [
  "Assurance",
  "Taxation",
  "Others",
];

function track(event: string, payload?: Record<string, unknown>) {
  // Basic analytics stub
  // eslint-disable-next-line no-console
  console.log("analytics", { event, ...(payload || {}) });
}

// ---------------- Our People Content ----------------
const aboutHero = {
  title: "About KHR",
  tldr: "Since 1992, KHR has grown into a partner-led Malaysian firm delivering integrated Assurance, Taxation, and Technology Assurance across multiple regions.",
  tooltip:
    "Clear intro and founding date anchor credibility; concise TL;DR improves scanning.",
};

const aboutWorkModel = [
  "Partner-led scoping and sign-off",
  "Manager-run delivery & timelines",
  "Specialist-supported depth (SST/RPGT, ITGC/ERP, ESG, investigations)",
];

const visionMission = {
  vision:
    "To be the preferred business advisor in enterprise value enhancement.",
  mission:
    "Provide advice and assurance on strategic, operational and compliance areas to help clients enhance enterprise value.",
};

const aboutOriginalParagraphs = [
  "Since our inception in 1992, KHR has established its presence in the corporate community and emerged as one of Malaysia’s leading business professional firms. Our team comprises highly skilled, dedicated professionals with offices in the northern, central and southern regions of Peninsular Malaysia. We provide integrated business advice and services in Strategy, Assurance and Taxation to enhance enterprise value.",
];

const peopleHero = {
  title: "Our People",
  blurb:
    "Meet the team behind your engagement—Partners and senior leaders supported by Managers and Consultants across Malaysia.",
  ctaLabel: "Speak to an Advisor",
  tooltip: "Clear intro and access promise reduce pre-sales uncertainty.",
};

const partnerProfiles: PartnerProfile[] = [
  {
    name: "Ahmad Khairuddin Mat Salleh",
    title: "Executive Director",
    office: "Kuala Lumpur",
    summary:
      "Accountancy graduate from UKM. Member of MIA and CPA Australia with 36+ years experience serving government agencies, GLCs and sectors including property, construction and non-profits.",
    email: "khairuddin@khr.com.my",
    phone: "+603 2710 7717",
    years: "36+ years",
    memberships: ["MIA", "CPA Australia"],
    focus: [
      "Government agencies",
      "GLCs",
      "Property & construction",
      "Non-profit",
    ],
    expertise: [
      "Audit & Assurance",
      "Internal Audit",
      "Enterprise Risk Management",
    ],
    highlights: [
      "Leads assurance engagements for national government-linked companies and statutory bodies.",
      "Guided enterprise governance reviews improving oversight for public institutions.",
      "Champions talent development programmes that elevate KHR's service delivery.",
    ],
    credentials: [
      "Member, Malaysian Institute of Accountants (MIA)",
      "Member, CPA Australia",
    ],
    degrees: ["B.Accountancy, Universiti Kebangsaan Malaysia (UKM)"],
    serviceTags: ["Assurance", "Internal Audit & ERM"],
    industryTags: ["Public sector/GLCs", "Property/construction", "Non-profit"],
    certifications: ["MIA", "CPA Australia"],
    verbatimBio: [
      "Ahmad Khairuddin is an accountancy graduate from the University Kebangsaan Malaysia. Presently he is a member of the Malaysian Institute of Accountants (MIA) and CPA Australia.",
      "He has over 36 years of experience. Over the years, Ahmad Khairuddin has obtained and developed vast assurance and compliance skills and experience to provide the core services of the firm to a wide range of clients, focusing on government agencies and government-linked companies. His other clients are involved in property development, construction, services, co-operative societies, associations, and non-profit organisations. He is also involved in the professional development activities of KHR.",
    ],
    vcard: "#",
  },
  {
    name: "Ahmad Razi Mohd Nor",
    title: "Executive Director",
    office: "Alor Setar",
    summary:
      "Member of MIA and CPA Australia. Leads Alor Setar practice with 34+ years experience across audit, tax and advisory including restructuring, due diligence and internal control reviews.",
    email: "razi@khr.com.my",
    phone: "+604 733 9782",
    years: "34+ years",
    memberships: ["MIA", "CPA Australia"],
    focus: [
      "Restructuring",
      "Due diligence",
      "Internal controls",
      "SME advisory",
    ],
    expertise: ["Audit & Assurance", "Tax Advisory", "Internal Audit"],
    highlights: [
      "Directed financial due diligence for large-scale acquisitions across manufacturing and services.",
      "Structured remediation programmes that strengthened control environments for regional clients.",
      "Built KHR's northern-region practice with sustained client growth and retention.",
    ],
    credentials: [
      "Member, Malaysian Institute of Accountants (MIA)",
      "Member, CPA Australia",
    ],
    degrees: ["Professional training in Audit & Taxation"],
    serviceTags: ["Assurance", "Tax Management", "Internal Audit & ERM"],
    industryTags: ["Manufacturing", "Trading", "Public sector/GLCs"],
    certifications: ["MIA", "CPA Australia"],
    verbatimBio: [
      "Ahmad Razi is a member of the Malaysia Institute of Accountants (MIA), CPA Australia and he is responsible for the operation and development of the firm’s practice in Alor Setar.",
      "He has over 34 years of experience in auditing, taxation and business advisory. Before being a partner of KHR, he founded his firm based in Alor Setar for about 6 years.",
      "His experience includes auditing and tax consulting for clients involved in various sectors such as manufacturing, trading, property development and construction. He is also involved in various restructuring, due diligence, internal control reviews and investigative audit assignments. He is currently a committee of the MIA Kedah/Perlis branch.",
    ],
    vcard: "#",
  },
  {
    name: "Ahmad Shahrul Hj Mohamed",
    title: "Executive Director",
    office: "Kuala Lumpur",
    summary:
      "Member of MICPA, MIA, CISA and CAANZ with 30+ years experience including financial institutions, airlines, insurance, logistics, property and manufacturing; involved in IPOs and investigative audits.",
    email: "shahrul@khr.com.my",
    phone: "+603 2710 7717",
    years: "30+ years",
    memberships: ["MICPA", "MIA", "CISA", "CAANZ"],
    focus: [
      "Financial institutions",
      "Capital markets",
      "Transportation & logistics",
      "Manufacturing",
    ],
    expertise: [
      "Audit & Assurance",
      "Investigative Audit",
      "IT Audit & Tech Assurance",
      "ERM",
    ],
    highlights: [
      "Led IPO readiness and audit engagements for listed entities in aviation and logistics.",
      "Delivered investigative audits uncovering control breaches for regulated clients.",
      "Advises boards on integrated risk oversight for high-growth sectors.",
    ],
    credentials: [
      "Member, Malaysian Institute of Certified Public Accountants (MICPA)",
      "Member, Malaysian Institute of Accountants (MIA)",
      "Certified Information Systems Auditor (CISA)",
      "Chartered Accountant, CAANZ",
    ],
    degrees: ["B.Accounting, Universiti Utara Malaysia"],
    serviceTags: [
      "Assurance",
      "IT Audit & Tech Assurance",
      "Internal Audit & ERM",
    ],
    industryTags: [
      "Financial institutions",
      "Airlines/logistics",
      "Insurance",
      "Manufacturing",
    ],
    certifications: ["MICPA", "MIA", "CISA", "CAANZ"],
    verbatimBio: [
      "A graduate of Universiti Utara Malaysia with a degree in Accounting, he is a member of the MICPA, MIA, CISA and CAANZ.",
      "With over 30 years of experience, his audit experience includes banking and financial institutions, airlines, insurance, stockbroking, transportation and logistics, property and trading, and manufacturing; he was involved in several proposed IPO exercises and investigative audit assignments. He currently serves as a board member of Sepang International Circuit Sdn. Bhd. (SIC), where he chairs its Audit and Risk Committee. He previously served on MIA AASB, MASB, MICPA Public Practice Committee, and PR1MA (chairing its Board Audit and Risks Committee).",
    ],
    vcard: "#",
  },
  {
    name: "Datuk Haji Mohd Arif Haji Yusa",
    title: "Partner",
    office: "Melaka",
    summary:
      "Member of MIA and CPA Australia with 31+ years experience. Manages Melaka office and specialises in public sector accounting management and audits for government bodies and corporates.",
    email: "arif_melaka@khr.com.my",
    phone: "+606 231 6617",
    years: "31+ years",
    memberships: ["MIA", "CPA Australia"],
    focus: [
      "Public sector",
      "Higher education",
      "Government agencies",
      "Corporate governance",
    ],
    expertise: [
      "Audit & Assurance",
      "Public Sector Accounting",
      "Internal Audit",
    ],
    highlights: [
      "Led statewide financial audits for statutory bodies and public universities.",
      "Advised on financial management transformation for government-linked entities.",
      "Strengthened compliance frameworks for regional corporates expanding overseas.",
    ],
    credentials: [
      "Member, Malaysian Institute of Accountants (MIA)",
      "Member, CPA Australia",
    ],
    degrees: ["Advanced Diploma in Accountancy, ITM"],
    serviceTags: ["Assurance", "Public Sector Accounting"],
    industryTags: ["Public sector/GLCs", "Education", "Corporate governance"],
    certifications: ["MIA", "CPA Australia"],
    verbatimBio: [
      "Datuk Haji Mohd Arif is responsible for managing our Melaka office operations and has experience in public practice since 1987. He holds an Advanced Diploma in Accountancy from ITM and is a member of the Malaysian Institute of Accountants (MIA) and CPA Australia. He has more than 31 years of experience.",
      "He specialises in Public Sector Accounting Management and has vast experience in financial audit assignments for government organisations and agencies, higher learning institutions as well as private corporations. He is also involved in assignments such as business evaluations and internal control reviews.",
    ],
    vcard: "#",
  },
  {
    name: "Tengku Shahrizanny Tengku Abdullah",
    title: "Partner",
    office: "Kota Bharu",
    summary:
      "Manages Kota Bharu office. UKM Accountancy and UiTM MBA. Member of MIA and CPA Australia with 29+ years experience.",
    email: "kusya_kb@khr.com.my",
    phone: "+609 748 8778",
    years: "29+ years",
    memberships: ["MIA", "CPA Australia"],
    focus: [
      "Regional growth",
      "SME advisory",
      "Public sector",
      "Audit quality",
    ],
    expertise: ["Audit & Assurance", "Internal Audit", "Business Advisory"],
    highlights: [
      "Established and scaled KHR’s Kota Bharu practice serving public and private clients.",
      "Guided SMEs through governance enhancements and financial reporting upgrades.",
      "Mentors cross-office teams on risk-focused audit delivery.",
    ],
    credentials: [
      "Member, Malaysian Institute of Accountants (MIA)",
      "Member, CPA Australia",
    ],
    degrees: [
      "B.Accountancy, Universiti Kebangsaan Malaysia",
      "MBA, UiTM Shah Alam",
    ],
    serviceTags: ["Assurance", "Internal Audit & ERM"],
    industryTags: ["Public sector/GLCs", "Trading", "Regional SMEs"],
    certifications: ["MIA", "CPA Australia"],
    verbatimBio: [
      "Tengku Shahrizanny is responsible for managing KHR office in Kota Bharu. He holds a Bachelor’s in Accountancy from UKM and a Master’s in Business Administration from UiTM Shah Alam. He has over 29 years of experience.",
      "He joined KHR upon graduation in 1994 and was attached to the Kuala Lumpur office where he rose through the ranks to the position of Audit Senior. In 1997 he was entrusted to manage the then newly established Kota Bharu office. He is a member of the Malaysian Institute of Accountants (MIA) and CPA Australia.",
    ],
    vcard: "#",
  },
];

const managingDirectors: TeamLeader[] = [
  {
    name: "Wan Muhammad Al Amin Wan Ismail",
    role: "Managing Director, Audit & Assurance (Kuala Lumpur)",
    office: "Kuala Lumpur",
    focus:
      "16+ years leading statutory audit and advisory engagements across construction, manufacturing, technology and plantation sectors.",
    email: "wan.amin@khr.com.my",
    phone: "+603 2710 7717",
    bio: [
      "Heads the Audit & Assurance Department in Kuala Lumpur with a portfolio spanning construction, manufacturing, plantation and technology sectors.",
      "Member of ACCA (UK), MICPA and MIA; leads the Firm’s Training & Research and IT Audit Committee.",
    ],
    practice: "Assurance",
    serviceTags: ["Assurance", "Internal Audit & ERM"],
    industryTags: ["Property/construction", "Manufacturing", "Technology"],
    certifications: ["ACCA", "MICPA", "MIA"],
  },
  {
    name: "Ahmad Khaidir Ahmad Khairuddin",
    role: "Managing Director, Audit Quality (Kuala Lumpur)",
    office: "Kuala Lumpur",
    focus:
      "14+ years guiding audit quality reviews and complex reporting mandates for private and public entities.",
    email: "ahmad.khaidir@khr.com.my",
    phone: "+603 2710 7717",
    bio: [
      "Former Ernst & Young practitioner with experience across regulated and listed entities.",
      "Chairs KHR’s Audit Quality Review Committee, embedding risk-based methodologies across teams.",
    ],
    practice: "Assurance",
    serviceTags: ["Assurance", "Internal Audit & ERM"],
    industryTags: ["Public sector/GLCs", "Financial institutions"],
    certifications: ["ACCA", "MIA"],
  },
  {
    name: "Hafizah Ahmad Khairuddin",
    role: "Managing Director, Advisory & Special Engagements",
    office: "Kuala Lumpur",
    focus:
      "12+ years leading statutory and advisory audits, internal control reviews and special assignments across trading, services and manufacturing.",
    email: "hafizah@khr.com.my",
    phone: "+603 2710 7717",
    bio: [
      "Leads advisory audits and special assignments including internal control and risk assessments.",
      "Member of ACCA and MIA; active on KHR’s Training and Technical Committee.",
    ],
    practice: "Assurance",
    serviceTags: [
      "Assurance",
      "Internal Audit & ERM",
      "Integrated Development",
    ],
    industryTags: ["Trading", "Services", "Manufacturing"],
    certifications: ["ACCA", "MIA"],
  },
];

const managers: TeamLeader[] = [
  {
    name: "Nur Nadia Mohd Joni",
    role: "Manager, Audit & Assurance",
    office: "Kuala Lumpur",
    focus:
      "Day-to-day lead for statutory audits, due diligence and agreed-upon procedures across growth companies.",
    email: "nadia@khr.com.my",
    phone: "+603 2710 7717",
    bio: [
      "Over 8 years’ experience covering statutory audit, due diligence and advisory assignments.",
      "Member of ACCA and MIA; part of KHR’s Training and Technical Committee.",
    ],
    practice: "Assurance",
    serviceTags: ["Assurance"],
    industryTags: ["Trading", "Services"],
    certifications: ["ACCA", "MIA"],
  },
  {
    name: "Norazlina Mohd Nor",
    role: "Head, Internal Business Services",
    office: "Kuala Lumpur",
    focus:
      "Manages talent programmes, professional articleship and sponsorship initiatives across the Firm.",
    email: "lina@khr.com.my",
    phone: "+603 2710 7717",
    bio: [
      "More than 25 years’ experience leading KHR talent management and professional pathways.",
      "Member of MIHRM and the Firm’s HR Committee.",
    ],
    practice: "Internal Business Services",
    serviceTags: ["Integrated Development"],
    industryTags: ["Internal operations"],
    certifications: ["MIHRM"],
  },
  {
    name: "Mohd Shakir Shahimi",
    role: "Manager, Audit & Assurance",
    office: "Alor Setar",
    focus:
      "Coordinates audit delivery for private and GLC clients across construction, hospitality and manufacturing.",
    email: "shakir.shahimi.as@khr.com.my",
    phone: "+604 733 9782",
    bio: [
      "27 years’ experience including previous tenure with Arthur Andersen & Co.",
      "Oversees review and supervision for clients spanning construction, hospitality, services and trading.",
    ],
    practice: "Assurance",
    serviceTags: ["Assurance"],
    industryTags: ["Property/construction", "Hospitality", "Manufacturing"],
    certifications: ["MIA"],
  },
  {
    name: "Noraini Yaakub",
    role: "Manager, Audit & Assurance",
    office: "Kota Bharu",
    focus:
      "Leads audit planning and reporting for property, construction, education and manufacturing portfolios.",
    email: "norainiyaakub_kb@khr.com.my",
    phone: "+609 748 8778",
    bio: [
      "14+ years in statutory audit and advisory across diverse sectors.",
      "UiTM graduate and MIA member supporting East Coast engagements.",
    ],
    practice: "Assurance",
    serviceTags: ["Assurance"],
    industryTags: ["Property/construction", "Education", "Manufacturing"],
    certifications: ["MIA"],
  },
  {
    name: "Mohd Faishal Kassim",
    role: "Assistant Manager, Audit & Assurance",
    office: "Alor Setar",
    focus:
      "Supervises audits for private companies and GLCs with emphasis on construction and housing development.",
    email: "mohdfaishalkassim_as@khr.com.my",
    phone: "+604 733 9782",
    bio: [
      "26 years’ experience in audit and financial consulting for construction and services sectors.",
      "Graduate of UUM; Member of MIA.",
    ],
    practice: "Assurance",
    serviceTags: ["Assurance"],
    industryTags: ["Property/construction", "Services"],
    certifications: ["MIA"],
  },
  {
    name: "Muhamad Nursyafiq Aiman Mohd Arif",
    role: "Manager, Audit & Assurance",
    office: "Melaka",
    focus:
      "Manages engagements across medicine, hospitality, non-profit and local authorities with data-driven insights.",
    email: "nursyafiq_m@khr.com.my",
    phone: "+606 231 6617",
    bio: [
      "6 years’ experience across private and public companies including ESG-focused organisations.",
      "Member of MIA and ASEAN CPA; Board member of Koperasi Hang Tuah Jaya Melaka Berhad.",
    ],
    practice: "Assurance",
    serviceTags: ["Assurance", "ESG"],
    industryTags: ["Healthcare", "Hospitality", "Public sector/GLCs"],
    certifications: ["MIA", "ASEAN CPA"],
  },
];

const consultantsTeam: TeamLeader[] = [
  {
    name: "Azimi Mohamad",
    role: "Consultant, Assurance & Transactions",
    office: "Kuala Lumpur",
    focus:
      "Supports IPO, special reviews and investigations across real estate, manufacturing and trading.",
    email: "azimi@khr.com.my",
    phone: "+603 2710 7717",
    bio: [
      "Member of MICPA and MIA with experience at Arthur Andersen Malaysia and Malaysia Airports Holdings Berhad.",
      "Provides transaction support, due diligence and investigative reviews across sectors.",
    ],
    practice: "Consulting",
    serviceTags: ["Assurance", "Integrated Development"],
    industryTags: ["Real estate", "Manufacturing", "Trading"],
    certifications: ["MICPA", "MIA"],
  },
];

const taxLeaders: TaxLeader[] = [
  {
    name: "Mohamad Rosdi Ibrahim",
    role: "Executive Director, Tax Advisory",
    summary:
      "Executive Director for KHR Tax Advisory in Kuala Lumpur with more than 27 years of experience in company secretary and taxation. Member of MIA and CPA Australia.",
    email: "headTaxExec@khr.com.my",
    office: "Kuala Lumpur",
    serviceTags: ["Tax Management", "Indirect Tax", "TR Scan"],
    industryTags: ["Public sector/GLCs", "Compliance-intensive"],
    certifications: ["MIA", "CPA Australia"],
  },
  {
    name: "Salwa Sabidin",
    role: "Chief Operating Officer (COO), Tax Advisory",
    summary:
      "COO for Tax Advisory at Kuala Lumpur with more than 21 years’ experience in Direct and Indirect taxation. Member of MATA and MIA.",
    email: "salwa@khr.com.my",
    office: "Kuala Lumpur",
    serviceTags: ["Tax Management", "Indirect Tax"],
    industryTags: ["Public sector/GLCs", "Compliance-intensive"],
    certifications: ["MATA", "MIA"],
  },
];

// Build directory dataset
const directoryEntries: DirectoryEntry[] = [
  ...partnerProfiles.map((partner) => ({
    name: partner.name,
    displayRole: `${partner.title}`,
    roleCategory: "Partner" as const,
    practice: "Assurance",
    office: partner.office,
    email: partner.email,
    phone: partner.phone,
    serviceTags: partner.serviceTags,
    industryTags: partner.industryTags,
    certifications: Array.from(
      new Set([...partner.certifications, ...partner.memberships])
    ),
  })),
  ...managingDirectors.map((leader) => ({
    name: leader.name,
    displayRole: leader.role,
    roleCategory: "MD" as const,
    practice: leader.practice,
    office: leader.office,
    email: leader.email,
    phone: leader.phone,
    serviceTags: leader.serviceTags ?? [leader.practice],
    industryTags: leader.industryTags ?? [],
    certifications: leader.certifications ?? [],
  })),
  ...managers.map((leader) => ({
    name: leader.name,
    displayRole: leader.role,
    roleCategory: "Manager" as const,
    practice: leader.practice,
    office: leader.office,
    email: leader.email,
    phone: leader.phone,
    serviceTags: leader.serviceTags ?? [leader.practice],
    industryTags: leader.industryTags ?? [],
    certifications: leader.certifications ?? [],
  })),
  ...consultantsTeam.map((leader) => ({
    name: leader.name,
    displayRole: leader.role,
    roleCategory: "Consultant" as const,
    practice: leader.practice,
    office: leader.office,
    email: leader.email,
    phone: leader.phone,
    serviceTags: leader.serviceTags ?? [leader.practice],
    industryTags: leader.industryTags ?? [],
    certifications: leader.certifications ?? [],
  })),
  ...taxLeaders.map((leader) => ({
    name: leader.name,
    displayRole: leader.role,
    roleCategory: "MD" as const,
    practice: "Taxation",
    office: "Kuala Lumpur",
    email: leader.email,
    phone: undefined,
    serviceTags: ["Tax Management", "Indirect Tax", "TR Scan"],
    industryTags: ["Public sector/GLCs", "Compliance-intensive"],
    certifications:
      leader.name === "Salwa Sabidin"
        ? ["MATA", "MIA"]
        : ["MIA", "CPA Australia"],
  })),
];

// ---------------- Page Components ----------------
function HomePage({ onNavigate }: { onNavigate: (page: PageName) => void }) {
  return (
    <main>
      <section className="relative overflow-hidden bg-gradient-to-b from-gray-50 to-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-24">
          <div className="max-w-3xl space-y-6">
            <h1 className="text-3xl md:text-5xl font-semibold tracking-tight text-gray-900">
              Trusted assurance and tax advisors for Malaysian enterprises and
              public sector
            </h1>
            <p className="text-gray-700 text-base md:text-lg max-w-2xl">
              We combine audit quality, practical tax advice and
              technology-aware controls so your organisation can move with
              confidence.
            </p>
            <div className="flex flex-wrap gap-3">
              <button
                onClick={() => {
                  const params = new URLSearchParams(window.location.search);
                  params.set("subject", "Request: Speak to an Advisor");
                  const query = params.toString();
                  window.history.replaceState(
                    {},
                    "",
                    `${window.location.pathname}?${query}`
                  );
                  onNavigate("Contact");
                }}
                className="rounded-2xl px-5 py-3 bg-gray-900 text-white text-sm font-medium shadow-sm hover:opacity-90"
              >
                Speak to an Advisor
              </button>
              <button
                onClick={() => onNavigate("Services")}
                className="rounded-2xl px-5 py-3 bg-white text-gray-900 ring-1 ring-gray-300 text-sm font-medium shadow-sm hover:bg-gray-50"
              >
                See services
              </button>
            </div>
            <div className="flex flex-wrap gap-2 text-xs font-medium text-gray-600">
              {[
                "MIA",
                "MICPA",
                "CPA Australia",
                "CAANZ",
                "Approved training employer",
                "Partner-led teams",
              ].map((cue) => (
                <span
                  key={cue}
                  className="uppercase tracking-wide px-3 py-1 rounded-full bg-gray-100 text-gray-700"
                >
                  {cue}
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      <Section
        title="What we do"
        subtitle="Khairuddin Hasyudeen & Razi (KHR) is a professional firm offering Strategy, Assurance and Taxation services. We enhance enterprise value by linking strategic business solutions with value-added offerings spanning financial statements audit, financial due diligence, investigations, IT audit, tax advisory & compliance, indirect tax, enterprise risk management and more."
      >
        <div className="grid md:grid-cols-4 gap-5">
          <div className="rounded-2xl border border-gray-200 p-5 bg-white shadow-sm">
            <h4 className="font-semibold text-gray-900">Assurance</h4>
            <p className="text-sm text-gray-600 mt-2">
              Financial statements audit, due diligence, investigations, special
              purpose assurance, IT audit.
            </p>
            <div className="mt-4">
              <button
                onClick={() => onNavigate("Services")}
                className="text-sm text-gray-900 underline"
              >
                Explore Assurance
              </button>
            </div>
          </div>
          <div className="rounded-2xl border border-gray-200 p-5 bg-white shadow-sm">
            <h4 className="font-semibold text-gray-900">
              IT Audit &amp; Related Technology Services
            </h4>
            <p className="text-sm text-gray-600 mt-2">
              IT audit &amp; advisory, governance and security, continuity and
              DRP, data analytics, transformation.
            </p>
            <div className="mt-4">
              <button
                onClick={() => onNavigate("Services")}
                className="text-sm text-gray-900 underline"
              >
                Explore IT Audit
              </button>
            </div>
          </div>
          <div className="rounded-2xl border border-gray-200 p-5 bg-white shadow-sm">
            <h4 className="font-semibold text-gray-900">Taxation</h4>
            <p className="text-sm text-gray-600 mt-2">
              Tax advisory, management &amp; compliance, indirect taxes, tax
              planning (TR Scan).
            </p>
            <div className="mt-4">
              <button
                onClick={() => onNavigate("Services")}
                className="text-sm text-gray-900 underline"
              >
                Explore Taxation
              </button>
            </div>
          </div>
          <div className="rounded-2xl border border-gray-200 p-5 bg-white shadow-sm">
            <h4 className="font-semibold text-gray-900">Other Services</h4>
            <p className="text-sm text-gray-600 mt-2">
              Enterprise risk management, internal audit, ESG and integrated
              development.
            </p>
            <div className="mt-4">
              <button
                onClick={() => onNavigate("Services")}
                className="text-sm text-gray-900 underline"
              >
                Explore Other Services
              </button>
            </div>
          </div>
        </div>
      </Section>

      <Section title="An MIA case study on digital transformation">
        <div className="rounded-2xl border border-gray-200 p-5 bg-white shadow-sm flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="w-full md:w-1/2">
            <div className="aspect-video rounded-xl bg-gray-100 flex items-center justify-center text-gray-400 text-sm">
              Video Media
            </div>
          </div>
          <div className="md:w-1/2 space-y-3">
            <p className="text-sm text-gray-700">
              MIA feature on KHR’s digital transformation.
            </p>
            <a
              href="#"
              className="inline-flex rounded-2xl px-5 py-3 bg-gray-900 text-white text-sm font-medium shadow-sm hover:opacity-90"
            >
              Watch video
            </a>
          </div>
        </div>
      </Section>

      <Section>
        <div className="rounded-2xl border border-gray-200 p-5 bg-white shadow-sm flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="space-y-2 text-sm text-gray-700">
            <p className="font-semibold text-gray-900">
              Approved Training Employer
            </p>
            <ul className="list-disc ml-5 space-y-1">
              <li>ACCA: Professional Development</li>
              <li>ACCA: Trainee Development — Platinum</li>
              <li>ICAEW: Authorised Training Employer</li>
              <li>CPA Australia</li>
              <li>MICPA Malaysia</li>
            </ul>
          </div>
          <button
            onClick={() => onNavigate("Career")}
            className="self-start md:self-auto rounded-2xl px-5 py-3 bg-white text-gray-900 ring-1 ring-gray-300 text-sm font-medium shadow-sm hover:bg-gray-50"
          >
            Explore careers
          </button>
        </div>
      </Section>
    </main>
  );
}

// ---------------- Partners Page ----------------
const anchorNavigation = [
  {
    id: "executive-partners",
    label: "Partners (Executive / Equity Partners)",
    tooltip: "Card + modal pattern enables fast skim, deep dive on demand.",
  },
  {
    id: "managing-directors",
    label: "Managing Directors",
    tooltip: "Role grouping mirrors client procurement and governance models.",
  },
  {
    id: "directors-managers",
    label: "Directors & Managers",
    tooltip: "Managers are day-to-day contacts; listing improves confidence.",
  },
  {
    id: "consultants-specialists",
    label: "Consultants & Specialists",
    tooltip: "Surfacing specialties helps clients match expertise quickly.",
  },
  {
    id: "tax-leadership",
    label: "Tax Leadership",
    tooltip:
      "Explicit tax leadership reduces friction for compliance-driven enquiries.",
  },
  {
    id: "directory",
    label: "All Teams (Directory)",
    tooltip: "Faceted directory reduces time to the right contact.",
  },
];

const TeamAvatar = ({ name }: { name: string }) => {
  const initials = name
    .split(" ")
    .filter(Boolean)
    .map((part) => part[0] || "")
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="w-16 h-16 rounded-2xl bg-gray-200 text-gray-600 flex items-center justify-center text-sm font-semibold">
      {initials || "—"}
    </div>
  );
};

function PartnerPreviewCard({
  partner,
  onView,
}: {
  partner: PartnerProfile;
  onView: () => void;
}) {
  return (
    <div className="border border-gray-200 rounded-2xl p-6 bg-white shadow-sm flex flex-col gap-4">
      <div className="flex items-center gap-4">
        <TeamAvatar name={partner.name} />
        <div className="space-y-1">
          <h3 className="text-lg font-semibold text-gray-900">
            {partner.name}
          </h3>
          <p className="text-sm text-gray-600">
            {partner.title} · {partner.office}
          </p>
        </div>
      </div>
      <p className="text-sm text-gray-700 leading-relaxed">{partner.summary}</p>
      <div className="flex flex-wrap gap-1.5 text-xs text-gray-600">
        <InfoBadge label={partner.years} />
        {partner.memberships.map((item) => (
          <InfoBadge key={item} label={item} />
        ))}
        {partner.focus.slice(0, 2).map((item) => (
          <InfoBadge key={item} label={item} />
        ))}
      </div>
      <div className="text-sm text-gray-600">
        <span className="font-medium text-gray-900">Email:</span>{" "}
        <a href={`mailto:${partner.email}`} className="underline">
          {partner.email}
        </a>
      </div>
      <button
        onClick={onView}
        className="self-start rounded-full px-4 py-2 bg-gray-900 text-white text-xs font-medium hover:bg-gray-800"
      >
        View profile
      </button>
    </div>
  );
}

function TeamSummaryCard({
  name,
  role,
  office,
  summary,
  tags,
  detail,
  onCopy,
}: {
  name: string;
  role: string;
  office: string;
  summary: string;
  tags?: string[];
  detail?: (copy: (value: string, label: string) => void) => React.ReactNode;
  onCopy: (value: string, label: string) => void;
}) {
  const [open, setOpen] = useState(false);

  return (
    <div className="border border-gray-200 rounded-2xl p-6 bg-white shadow-sm flex flex-col gap-4">
      <div className="flex items-center gap-4">
        <TeamAvatar name={name} />
        <div className="space-y-1">
          <h3 className="text-lg font-semibold text-gray-900">{name}</h3>
          <p className="text-sm text-gray-600">
            {role} · {office}
          </p>
        </div>
      </div>
      <p className="text-sm text-gray-700 leading-relaxed">{summary}</p>
      {tags && tags.length > 0 && (
        <div className="flex flex-wrap gap-1.5 text-xs text-gray-600">
          {tags.map((tag) => (
            <InfoBadge key={tag} label={tag} />
          ))}
        </div>
      )}
      {detail && (
        <button
          onClick={() => setOpen((prev) => !prev)}
          className="self-start rounded-full px-4 py-2 bg-gray-900 text-white text-xs font-medium hover:bg-gray-800"
        >
          {open ? "Hide profile" : "View profile"}
        </button>
      )}
      {open && detail && (
        <div className="border-t border-gray-200 pt-4 text-sm text-gray-700 space-y-3">
          {detail(onCopy)}
        </div>
      )}
    </div>
  );
}

function InitialAvatar({ name }: { name: string }) {
  const initials = name
    .split(" ")
    .filter(Boolean)
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
  return (
    <div className="w-14 h-14 rounded-full bg-gray-900 text-white flex items-center justify-center text-lg font-semibold">
      {initials}
    </div>
  );
}

function PartnerModal({
  partner,
  onClose,
  onCopy,
  onNavigate,
}: {
  partner: PartnerProfile;
  onClose: () => void;
  onCopy: (value: string, label: string) => void;
  onNavigate: (page: PageName) => void;
}) {
  const dialogRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) {
      return;
    }

    const focusableSelectors =
      'a[href], button:not([disabled]), textarea, input, select, [tabindex]:not([tabindex="-1"])';
    const focusable = Array.from(
      dialog.querySelectorAll<HTMLElement>(focusableSelectors)
    );
    focusable[0]?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
        return;
      }

      if (event.key !== "Tab" || focusable.length === 0) {
        return;
      }

      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center px-4 py-8">
      <div
        className="absolute inset-0 bg-gray-900/60 backdrop-blur-sm"
        onClick={onClose}
      />
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-label={`${partner.name} profile`}
        className="relative bg-white rounded-3xl max-w-3xl w-full max-h-[90vh] overflow-y-auto shadow-2xl p-6 md:p-10 space-y-6"
      >
        <button
          onClick={onClose}
          className="absolute top-4 right-4 w-9 h-9 rounded-full border border-gray-200 text-gray-500 hover:text-gray-900"
          aria-label="Close profile"
        >
          ×
        </button>
        <div className="flex items-start gap-4">
          <InitialAvatar name={partner.name} />
          <div>
            <h3 className="text-2xl font-semibold text-gray-900">
              {partner.name}
            </h3>
            <p className="text-sm text-gray-600">
              {partner.title} · {partner.office}
            </p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2 text-xs">
          <InfoBadge label={partner.years} />
          {partner.memberships.map((item) => (
            <InfoBadge key={item} label={item} />
          ))}
          {partner.focus.slice(0, 3).map((item) => (
            <InfoBadge key={item} label={item} />
          ))}
        </div>
        <p className="text-sm text-gray-700 leading-relaxed">
          {partner.summary}
        </p>
        <div className="space-y-4">
          <div>
            <h4 className="text-sm font-semibold text-gray-900 mb-2">
              Expertise &amp; services
            </h4>
            <ul className="flex flex-wrap gap-2 text-xs text-gray-700">
              {partner.expertise.map((item) => (
                <InfoBadge key={item} label={item} />
              ))}
            </ul>
          </div>
          <div>
            <h4 className="text-sm font-semibold text-gray-900 mb-2">
              Selected highlights
            </h4>
            <ul className="list-disc ml-5 space-y-2 text-sm text-gray-700">
              {partner.highlights.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
          <div>
            <h4 className="text-sm font-semibold text-gray-900 mb-2">
              Credentials &amp; memberships
            </h4>
            <ul className="list-disc ml-5 space-y-1 text-sm text-gray-700">
              {[...partner.credentials, ...partner.degrees].map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
          {partner.verbatimBio.length > 0 && (
            <div>
              <h4 className="text-sm font-semibold text-gray-900 mb-2">
                Original (verbatim)
              </h4>
              <div className="space-y-2 text-sm text-gray-700 leading-relaxed">
                {partner.verbatimBio.map((paragraph) => (
                  <p key={paragraph}>{paragraph}</p>
                ))}
              </div>
            </div>
          )}
        </div>
        <div className="border-t border-gray-200 pt-4 space-y-3 text-sm text-gray-700">
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => onCopy(partner.email, "Email")}
              className="rounded-full px-4 py-2 bg-gray-900 text-white text-xs font-medium hover:bg-gray-800"
            >
              Copy email
            </button>
            {partner.phone && (
              <button
                onClick={() => onCopy(partner.phone ?? "", "Phone")}
                className="rounded-full px-4 py-2 ring-1 ring-gray-300 text-xs font-medium hover:bg-gray-50"
              >
                Copy phone
              </button>
            )}
            {partner.vcard ? (
              <a
                href={partner.vcard}
                className="rounded-full px-4 py-2 ring-1 ring-gray-300 text-xs font-medium hover:bg-gray-50"
              >
                Download vCard
              </a>
            ) : (
              <button
                className="rounded-full px-4 py-2 ring-1 ring-gray-200 text-xs text-gray-400"
                aria-disabled
              >
                Download vCard
              </button>
            )}
            <button
              onClick={() => {
                const params = new URLSearchParams(window.location.search);
                params.set("subject", `Request: Speak with ${partner.name}`);
                const query = params.toString();
                window.history.replaceState(
                  {},
                  "",
                  `${window.location.pathname}?${query}`
                );
                onNavigate("Contact");
              }}
              className="rounded-full px-4 py-2 ring-1 ring-gray-900 text-xs font-medium hover:bg-gray-900 hover:text-white"
            >
              Speak to an Advisor
            </button>
          </div>
          <div className="space-y-1">
            <p>
              <span className="font-semibold text-gray-900">Email:</span>{" "}
              <a href={`mailto:${partner.email}`} className="underline">
                {partner.email}
              </a>
            </p>
            {partner.phone && (
              <p>
                <span className="font-semibold text-gray-900">Phone:</span>{" "}
                {partner.phone}
              </p>
            )}
            <p>
              <span className="font-semibold text-gray-900">
                Preferred office:
              </span>{" "}
              {partner.office}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

function AboutPage() {
  return (
    <main>
      <section className="bg-gradient-to-b from-gray-50 to-white border-b border-gray-200">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-6">
          <div className="space-y-3 max-w-3xl">
            <h1 className="text-3xl md:text-4xl font-semibold tracking-tight text-gray-900">
              {aboutHero.title}
            </h1>
            <p className="text-sm md:text-base text-gray-700">
              {aboutHero.tldr}
            </p>
            <div className="flex items-center gap-3">
              <span className="text-xs text-gray-500" title={aboutHero.tooltip}>
                ℹ️ Tooltip
              </span>
            </div>
          </div>
        </div>
      </section>

      <Section
        title="Vision & Mission"
        subtitle="Purpose-led statements guide every engagement from scoping to delivery."
      >
        <div className="grid md:grid-cols-2 gap-5">
          <div className="rounded-2xl border border-gray-200 bg-white shadow-sm p-6 space-y-2">
            <h3 className="text-lg font-semibold text-gray-900">Vision</h3>
            <p className="text-sm text-gray-700">{visionMission.vision}</p>
          </div>
          <div className="rounded-2xl border border-gray-200 bg-white shadow-sm p-6 space-y-2">
            <h3 className="text-lg font-semibold text-gray-900">Mission</h3>
            <p className="text-sm text-gray-700">{visionMission.mission}</p>
          </div>
        </div>
      </Section>

      <Section
        title="How we work"
        subtitle="A partner-led delivery model keeps decision-makers close while empowering specialist depth."
      >
        <ul className="list-disc ml-6 space-y-2 text-sm text-gray-700">
          {aboutWorkModel.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </Section>

      <Section
        title="Corporate profile"
        subtitle="Procurement-ready overview for internal sharing and onboarding."
      >
        <div className="rounded-2xl border border-gray-200 bg-white shadow-sm p-6 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <p className="text-sm text-gray-700">
            Download our latest firm profile for a detailed look at services,
            governance and credentials.
          </p>
          <a
            href="/corporate-profile.pdf"
            download
            className="inline-flex items-center gap-2 rounded-2xl px-5 py-3 bg-gray-900 text-white text-sm font-medium shadow-sm hover:bg-gray-800"
          >
            Download Corporate Profile (PDF)
          </a>
        </div>
      </Section>

      <Section
        title="Original (verbatim)"
        subtitle="Maintaining canonical wording for brand and compliance."
      >
        <div className="rounded-2xl border border-gray-200 bg-white shadow-sm p-6 space-y-3 text-sm text-gray-700 leading-relaxed">
          {aboutOriginalParagraphs.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </div>
      </Section>

      <Section title="Our Clients" subtitle={clientsIntro}>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
          {Array.from({ length: 24 }).map((_, index) => (
            <div
              key={index}
              className="aspect-[4/3] rounded-xl border border-gray-200 bg-gray-50 flex items-center justify-center text-gray-400 text-xs"
            >
              Logo {index + 1}
            </div>
          ))}
        </div>
      </Section>
    </main>
  );
}

function PeoplePage({ onNavigate }: { onNavigate: (page: PageName) => void }) {
  const [activePartner, setActivePartner] = useState<PartnerProfile | null>(
    null
  );
  const [copyMessage, setCopyMessage] = useState<string | null>(null);

  const handleCopy = async (value: string, label: string) => {
    if (!value) return;
    await copyToClipboard(value);
    setCopyMessage(`${label} copied to clipboard`);
    window.setTimeout(() => setCopyMessage(null), 2000);
  };

  const scrollToAnchor = (anchorId: string) => {
    const element = document.getElementById(anchorId);
    if (!element) return;
    const headerOffset = 96;
    const elementPosition =
      element.getBoundingClientRect().top + window.scrollY;
    window.scrollTo({
      top: elementPosition - headerOffset,
      behavior: "smooth",
    });
  };

  const offices = useMemo(
    () => [
      "All offices",
      ...Array.from(new Set(directoryEntries.map((entry) => entry.office))),
    ],
    []
  );
  const practices = useMemo(
    () =>
      [
        "All practices",
        ...Array.from(
          new Set(directoryEntries.flatMap((entry) => entry.serviceTags))
        ),
      ].filter(Boolean),
    []
  );
  const industries = useMemo(
    () =>
      [
        "All industries",
        ...Array.from(
          new Set(directoryEntries.flatMap((entry) => entry.industryTags))
        ),
      ].filter(Boolean),
    []
  );
  const certifications = useMemo(
    () =>
      [
        "All certifications",
        ...Array.from(
          new Set(directoryEntries.flatMap((entry) => entry.certifications))
        ),
      ].filter(Boolean),
    []
  );

  const [officeFilter, setOfficeFilter] = useState<string>(offices[0]);
  const [practiceFilter, setPracticeFilter] = useState<string>(practices[0]);
  const [industryFilter, setIndustryFilter] = useState<string>(industries[0]);
  const [certificationFilter, setCertificationFilter] = useState<string>(
    certifications[0]
  );

  const matchesFilters = useMemo(
    () =>
      ({
        office,
        serviceTags,
        industryTags,
        certifications,
      }: {
        office?: string;
        serviceTags?: string[];
        industryTags?: string[];
        certifications?: string[];
      }) => {
        const officeMatch =
          officeFilter === "All offices" || office === officeFilter;
        const practiceMatch =
          practiceFilter === "All practices" ||
          (serviceTags ?? []).includes(practiceFilter);
        const industryMatch =
          industryFilter === "All industries" ||
          (industryTags ?? []).includes(industryFilter);
        const certificationMatch =
          certificationFilter === "All certifications" ||
          (certifications ?? []).includes(certificationFilter);
        return (
          officeMatch && practiceMatch && industryMatch && certificationMatch
        );
      },
    [officeFilter, practiceFilter, industryFilter, certificationFilter]
  );

  const filteredPartners = useMemo(
    () =>
      partnerProfiles.filter((partner) =>
        matchesFilters({
          office: partner.office,
          serviceTags: partner.serviceTags,
          industryTags: partner.industryTags,
          certifications: [...partner.certifications, ...partner.memberships],
        })
      ),
    [matchesFilters]
  );

  const filteredManagingDirectors = useMemo(
    () =>
      managingDirectors.filter((leader) =>
        matchesFilters({
          office: leader.office,
          serviceTags: leader.serviceTags,
          industryTags: leader.industryTags,
          certifications: leader.certifications,
        })
      ),
    [matchesFilters]
  );

  const filteredManagers = useMemo(
    () =>
      managers.filter((manager) =>
        matchesFilters({
          office: manager.office,
          serviceTags: manager.serviceTags,
          industryTags: manager.industryTags,
          certifications: manager.certifications,
        })
      ),
    [matchesFilters]
  );

  const filteredConsultants = useMemo(
    () =>
      consultantsTeam.filter((consultant) =>
        matchesFilters({
          office: consultant.office,
          serviceTags: consultant.serviceTags,
          industryTags: consultant.industryTags,
          certifications: consultant.certifications,
        })
      ),
    [matchesFilters]
  );

  const filteredTaxLeaders = useMemo(
    () =>
      taxLeaders.filter((leader) =>
        matchesFilters({
          office: leader.office,
          serviceTags: leader.serviceTags,
          industryTags: leader.industryTags,
          certifications: leader.certifications,
        })
      ),
    [matchesFilters]
  );

  return (
    <main>
      <section className="bg-gradient-to-b from-gray-50 to-white border-b border-gray-200">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-6">
          <div className="space-y-3 max-w-3xl">
            <h1 className="text-3xl md:text-4xl font-semibold tracking-tight text-gray-900">
              {peopleHero.title}
            </h1>
            <p className="text-sm md:text-base text-gray-700">
              {peopleHero.blurb}
            </p>
            <div className="flex items-center gap-3">
              <span
                className="text-xs text-gray-500"
                title={peopleHero.tooltip}
              >
                ℹ️ Tooltip
              </span>
            </div>
          </div>
        </div>
      </section>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:flex lg:items-start lg:gap-10">
        <aside className="lg:w-72 space-y-8 lg:sticky lg:top-32 h-fit">
          <div className="bg-white border border-gray-200 rounded-2xl shadow-sm p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-gray-900 uppercase tracking-wide">
                On this page
              </h2>
              <span
                className="text-xs text-gray-500"
                title="Jump links boost scannability and accessibility."
              >
                ℹ️
              </span>
            </div>
            <nav className="flex flex-col gap-2 text-sm">
              {anchorNavigation.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => scrollToAnchor(item.id)}
                  className="text-left rounded-xl border border-gray-200 px-4 py-2 hover:border-gray-900 hover:text-gray-900"
                  title={item.tooltip}
                >
                  {item.label}
                </button>
              ))}
            </nav>
          </div>

          <div className="bg-white border border-gray-200 rounded-2xl shadow-sm p-5 space-y-4 text-sm">
            <h2 className="text-sm font-semibold text-gray-900 uppercase tracking-wide">
              Filter team
            </h2>
            <label className="flex flex-col gap-1">
              <span className="text-xs text-gray-500 uppercase">Office</span>
              <select
                value={officeFilter}
                onChange={(event) => setOfficeFilter(event.target.value)}
                className="rounded-xl border border-gray-300 px-3 py-2"
              >
                {offices.map((office) => (
                  <option key={office}>{office}</option>
                ))}
              </select>
            </label>
            <label className="flex flex-col gap-1">
              <span className="text-xs text-gray-500 uppercase">Practice</span>
              <select
                value={practiceFilter}
                onChange={(event) => setPracticeFilter(event.target.value)}
                className="rounded-xl border border-gray-300 px-3 py-2"
              >
                {practices.map((practice) => (
                  <option key={practice}>{practice}</option>
                ))}
              </select>
            </label>
            <label className="flex flex-col gap-1">
              <span className="text-xs text-gray-500 uppercase">Industry</span>
              <select
                value={industryFilter}
                onChange={(event) => setIndustryFilter(event.target.value)}
                className="rounded-xl border border-gray-300 px-3 py-2"
              >
                {industries.map((industry) => (
                  <option key={industry}>{industry}</option>
                ))}
              </select>
            </label>
            <label className="flex flex-col gap-1">
              <span className="text-xs text-gray-500 uppercase">
                Certification
              </span>
              <select
                value={certificationFilter}
                onChange={(event) => setCertificationFilter(event.target.value)}
                className="rounded-xl border border-gray-300 px-3 py-2"
              >
                {certifications.map((cert) => (
                  <option key={cert}>{cert}</option>
                ))}
              </select>
            </label>
          </div>
        </aside>

        <div className="flex-1 space-y-12">
          <section id="executive-partners" className="space-y-6">
            <div className="space-y-2">
              <h2 className="text-2xl font-semibold text-gray-900">
                Partners (Executive / Equity Partners)
              </h2>
              <p className="text-sm text-gray-700">
                Our partners lead engagements and stay close to the work. Open a
                profile to review the full biography and copy contact details.
              </p>
            </div>
            {filteredPartners.length > 0 ? (
              <div className="grid md:grid-cols-2 gap-6">
                {filteredPartners.map((partner) => (
                  <PartnerPreviewCard
                    key={partner.name}
                    partner={partner}
                    onView={() => setActivePartner(partner)}
                  />
                ))}
              </div>
            ) : (
              <p className="text-sm text-gray-500">
                No partners match the selected filters.
              </p>
            )}
          </section>

          <section id="managing-directors" className="space-y-6">
            <div className="space-y-2">
              <h2 className="text-2xl font-semibold text-gray-900">
                Managing Directors
              </h2>
              <p className="text-sm text-gray-700">
                Senior leaders steering programmes, governance and quality
                review.
              </p>
            </div>
            {filteredManagingDirectors.length > 0 ? (
              <div className="grid md:grid-cols-2 gap-6">
                {filteredManagingDirectors.map((leader) => (
                  <TeamSummaryCard
                    key={leader.name}
                    name={leader.name}
                    role={leader.role}
                    office={leader.office}
                    summary={leader.focus}
                    tags={[...(leader.serviceTags ?? [])]}
                    onCopy={handleCopy}
                    detail={(copy) => (
                      <div className="space-y-2">
                        {leader.bio?.map((paragraph) => (
                          <p key={paragraph}>{paragraph}</p>
                        ))}
                        <div className="pt-2 border-t border-gray-200 space-y-1 text-xs text-gray-600">
                          <p>
                            <span className="font-semibold text-gray-900">
                              Email:
                            </span>{" "}
                            <a
                              href={`mailto:${leader.email}`}
                              className="underline"
                            >
                              {leader.email}
                            </a>{" "}
                            <button
                              onClick={() => copy(leader.email, "Email")}
                              className="ml-2 text-xs text-gray-500 hover:text-gray-900"
                            >
                              Copy
                            </button>
                          </p>
                          {leader.phone && (
                            <p>
                              <span className="font-semibold text-gray-900">
                                Phone:
                              </span>{" "}
                              {leader.phone}{" "}
                              <button
                                onClick={() =>
                                  copy(leader.phone ?? "", "Phone")
                                }
                                className="ml-2 text-xs text-gray-500 hover:text-gray-900"
                              >
                                Copy
                              </button>
                            </p>
                          )}
                          <p>
                            <span className="font-semibold text-gray-900">
                              Practice:
                            </span>{" "}
                            {leader.practice}
                          </p>
                        </div>
                      </div>
                    )}
                  />
                ))}
              </div>
            ) : (
              <p className="text-sm text-gray-500">
                No managing directors match the selected filters.
              </p>
            )}
          </section>

          <section id="directors-managers" className="space-y-6">
            <div className="space-y-2">
              <h2 className="text-2xl font-semibold text-gray-900">
                Directors &amp; Managers
              </h2>
              <p className="text-sm text-gray-700">
                Engagement leadership coordinating fieldwork, reporting and
                timelines.
              </p>
            </div>
            {filteredManagers.length > 0 ? (
              <div className="space-y-6">
                {filteredManagers.map((manager) => (
                  <TeamSummaryCard
                    key={manager.name}
                    name={manager.name}
                    role={manager.role}
                    office={manager.office}
                    summary={manager.focus}
                    tags={[
                      manager.practice,
                      ...(manager.serviceTags ?? []),
                    ].filter(Boolean)}
                    onCopy={handleCopy}
                    detail={(copy) => (
                      <div className="space-y-2">
                        {manager.bio?.map((paragraph) => (
                          <p key={paragraph}>{paragraph}</p>
                        ))}
                        <div className="pt-2 border-t border-gray-200 space-y-1 text-xs text-gray-600">
                          <p>
                            <span className="font-semibold text-gray-900">
                              Email:
                            </span>{" "}
                            <a
                              href={`mailto:${manager.email}`}
                              className="underline"
                            >
                              {manager.email}
                            </a>{" "}
                            <button
                              onClick={() => copy(manager.email, "Email")}
                              className="ml-2 text-xs text-gray-500 hover:text-gray-900"
                            >
                              Copy
                            </button>
                          </p>
                          {manager.phone && (
                            <p>
                              <span className="font-semibold text-gray-900">
                                Phone:
                              </span>{" "}
                              {manager.phone}{" "}
                              <button
                                onClick={() =>
                                  copy(manager.phone ?? "", "Phone")
                                }
                                className="ml-2 text-xs text-gray-500 hover:text-gray-900"
                              >
                                Copy
                              </button>
                            </p>
                          )}
                        </div>
                      </div>
                    )}
                  />
                ))}
              </div>
            ) : (
              <p className="text-sm text-gray-500">
                No directors or managers match the selected filters.
              </p>
            )}
          </section>

          <section id="consultants-specialists" className="space-y-6">
            <div className="space-y-2">
              <h2 className="text-2xl font-semibold text-gray-900">
                Consultants &amp; Specialists
              </h2>
              <p className="text-sm text-gray-700">
                Subject-matter specialists supporting scopes such as SST/RPGT,
                ITGC/ERP, cybersecurity and ESG metrics.
              </p>
            </div>
            {filteredConsultants.length > 0 ? (
              <div className="space-y-6">
                {filteredConsultants.map((consultant) => (
                  <TeamSummaryCard
                    key={consultant.name}
                    name={consultant.name}
                    role={consultant.role}
                    office={consultant.office}
                    summary={consultant.focus}
                    tags={consultant.serviceTags}
                    onCopy={handleCopy}
                    detail={(copy) => (
                      <div className="space-y-2">
                        {consultant.bio?.map((paragraph) => (
                          <p key={paragraph}>{paragraph}</p>
                        ))}
                        <div className="pt-2 border-t border-gray-200 space-y-1 text-xs text-gray-600">
                          <p>
                            <span className="font-semibold text-gray-900">
                              Email:
                            </span>{" "}
                            <a
                              href={`mailto:${consultant.email}`}
                              className="underline"
                            >
                              {consultant.email}
                            </a>{" "}
                            <button
                              onClick={() => copy(consultant.email, "Email")}
                              className="ml-2 text-xs text-gray-500 hover:text-gray-900"
                            >
                              Copy
                            </button>
                          </p>
                          {consultant.phone && (
                            <p>
                              <span className="font-semibold text-gray-900">
                                Phone:
                              </span>{" "}
                              {consultant.phone}{" "}
                              <button
                                onClick={() =>
                                  copy(consultant.phone ?? "", "Phone")
                                }
                                className="ml-2 text-xs text-gray-500 hover:text-gray-900"
                              >
                                Copy
                              </button>
                            </p>
                          )}
                        </div>
                      </div>
                    )}
                  />
                ))}
              </div>
            ) : (
              <p className="text-sm text-gray-500">
                No consultants match the selected filters.
              </p>
            )}
          </section>

          <section id="tax-leadership" className="space-y-6">
            <div className="space-y-2">
              <h2 className="text-2xl font-semibold text-gray-900">
                Tax Leadership (KHR Tax Advisory)
              </h2>
              <p className="text-sm text-gray-700">
                Dedicated leadership for direct and indirect tax mandates.
              </p>
            </div>
            {filteredTaxLeaders.length > 0 ? (
              <div className="grid md:grid-cols-2 gap-6">
                {filteredTaxLeaders.map((leader) => (
                  <TeamSummaryCard
                    key={leader.name}
                    name={leader.name}
                    role={leader.role}
                    office={leader.office}
                    summary={leader.summary}
                    tags={leader.serviceTags}
                    onCopy={handleCopy}
                    detail={(copy) => (
                      <div className="space-y-2 text-sm text-gray-700">
                        <p>{leader.summary}</p>
                        <div className="pt-2 border-t border-gray-200 space-y-1 text-xs text-gray-600">
                          <p>
                            <span className="font-semibold text-gray-900">
                              Email:
                            </span>{" "}
                            <a
                              href={`mailto:${leader.email}`}
                              className="underline"
                            >
                              {leader.email}
                            </a>{" "}
                            <button
                              onClick={() => copy(leader.email, "Email")}
                              className="ml-2 text-xs text-gray-500 hover:text-gray-900"
                            >
                              Copy
                            </button>
                          </p>
                          <p>
                            <span className="font-semibold text-gray-900">
                              Certifications:
                            </span>{" "}
                            {leader.certifications.join(", ")}
                          </p>
                        </div>
                      </div>
                    )}
                  />
                ))}
              </div>
            ) : (
              <p className="text-sm text-gray-500">
                No tax leaders match the selected filters.
              </p>
            )}
          </section>
        </div>
      </div>

      {copyMessage && (
        <div className="fixed top-6 right-6 z-50">
          <div
            role="status"
            className="bg-gray-900 text-white text-sm font-medium px-4 py-2 rounded-xl shadow-lg shadow-gray-900/20"
          >
            {copyMessage}
          </div>
        </div>
      )}

      {activePartner && (
        <PartnerModal
          partner={activePartner}
          onClose={() => setActivePartner(null)}
          onCopy={handleCopy}
          onNavigate={onNavigate}
        />
      )}
    </main>
  );
}

// ---------------- Additional Pages ----------------
const clientsIntro =
  "We have worked with reputable and dynamic companies in Malaysia and are proud of our contributions to the nation’s engines of growth. Our experience across sectors helps guide clients to success and improve competitive edge.";

const careerOverview = {
  why: "We are passionate about helping our people achieve their potential. When our people achieve their best, we can help our clients achieve their best too. At KHR, our success lies in teamwork, diversity and opportunities to develop and grow.",
  development:
    "Career development is a lifelong process of managing life, learning and work. Learning never stops at KHR. We provide on-the-job, in-house and external trainings, sponsorships and study leave to help you advance.",
  sponsorships: ["ICAEW", "ACCA", "MICPA-CAANZ", "CPA AUSTRALIA", "CIMA"],
  howToApply:
    "Email your complete resume to head_ibs@khr.com.my or mail to: Head, Internal Business Services Department, Khairuddin Hasyudeen & Razi, B-5-7 Megan Avenue II, 12 Jalan Yap Kwan Seng, 50450 Kuala Lumpur.",
};

const auditAssuranceRoles = [
  {
    title: "Audit Seniors",
    responsibilities: [
      "Lead teams for audit and assurance assignments",
      "Identify significant audit and accounting issues",
      "Build relationships with clients and ensure high service standards",
    ],
    requirements: [
      "Degree in Accountancy with a minimum of 3.0 CGPA",
      "Min 3 years’ experience with a major audit firm in audit and assurance",
      "Professional qualification an added advantage",
      "Work independently with minimal supervision",
      "Leadership qualities to support the Firm’s vision",
    ],
  },
  {
    title: "Audit Associates",
    responsibilities: [
      "Assist audit seniors in audit and advisory assignments",
    ],
    requirements: [
      "Degree in Accountancy with a minimum of 3.0 CGPA",
      "Professional qualification an added advantage",
      "Good command of English; communicate effectively at all levels",
      "Initiative to improve job performance and assume responsibilities",
    ],
  },
  {
    title: "Audit Assistant Manager — Kota Bharu",
    responsibilities: [
      "Assist audit manager and manage a team of Audit Seniors; ensure timely completion",
      "Manage a portfolio of audit clients; oversee day-to-day management and technical issues",
      "Support business development; build relationships with targeted clients",
      "Liaise with Training Committee in KL for in-house training sessions",
    ],
    requirements: [
      "Recognised degree in Accountancy/Finance or equivalent; professional qualification preferred",
      "Min 4 years’ experience with a major audit firm in audit and assurance",
      "Experience managing audits from planning to supervision and review",
      "Proactive problem solving and client delivery",
      "Ability to communicate clearly with colleagues and clients at all levels",
      "Leadership qualities to support the Firm’s vision",
    ],
  },
];

const internship = {
  blurb:
    "We help young talents prepare for a solid start to their careers. Our Internship Programme provides practical work experience and opportunities to apply knowledge beyond academic learning.",
  requirements: [
    "Final year Bachelor of Accounting students with a minimum 3.0 CGPA",
    "Good command of English; able to communicate effectively with all levels",
    "Energetic, good communication skills and a team player",
  ],
  howToApply: careerOverview.howToApply,
};

const offices = [
  {
    city: "Kuala Lumpur",
    address:
      "B-5-7, Megan Avenue II, 12 Jalan Yap Kwan Seng, 50450 Kuala Lumpur",
    tel: "+603 2710 7717",
    fax: "+603 2710 7727",
    emails: ["khairuddin@khr.com.my", "shahrul@khr.com.my"],
  },
  {
    city: "Alor Setar",
    address:
      "124, Tingkat 2, Kompleks Alor Setar, Lebuhraya Darul Aman, 05100 Alor Setar, Kedah",
    tel: "+604 733 9782",
    fax: "+604 730 9353",
    emails: ["razi@khr.com.my"],
  },
  {
    city: "Melaka",
    address: "No.20, Jalan TU 42, Taman Tasik Utama, Ayer Keroh, 75450 Melaka",
    tel: "+606 231 6617 / 6618",
    fax: "+606 231 6619",
    emails: ["arif_melaka@khr.com.my"],
  },
  {
    city: "Kota Bharu",
    address: "PT 65H-3, 1st Floor, Jalan Bayam, 15200 Kota Bharu, Kelantan",
    tel: "+609 748 8778",
    fax: "+609 748 7887",
    emails: ["kusya_kb@khr.com.my"],
  },
];

function ServicesPage({ onNavigate }: { onNavigate?: (p: PageName) => void }) {
  const [activeTab, setActiveTab] = useState<ServiceCategory>("Assurance");
  const [search, setSearch] = useState("");
  const [audienceFilter, setAudienceFilter] = useState<string | null>(null);
  const [needFilter, setNeedFilter] = useState<string | null>(null);
  const [expandedKey, setExpandedKey] = useState<string | null>(null);

  // Deep link: #internal-audit etc.
  useEffect(() => {
    const hash = (window.location.hash || "").replace(/^#/, "");
    if (!hash) return;
    const target = subServices.find((s) => s.id === hash);
    if (target) {
      setActiveTab(target.category);
      setExpandedKey(target.key);
      document
        .getElementById(target.id)
        ?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, []);

  const audiences = ["SME", "Enterprise", "GLC", "Public Sector"];
  const needs = ["Compliance", "Controls", "Growth"];

  const filtered = subServices.filter((s) => {
    const inTab = s.category === activeTab;
    const matchesSearch =
      !search ||
      s.name.toLowerCase().includes(search.toLowerCase()) ||
      s.outcomeLine.toLowerCase().includes(search.toLowerCase());
    const matchesAudience =
      !audienceFilter || s.audiences.includes(audienceFilter);
    const matchesNeed = !needFilter || (s.needs || []).includes(needFilter);
    return inTab && matchesSearch && matchesAudience && matchesNeed;
  });

  const handleAccordionToggle = (svc: SubService) => {
    const next = expandedKey === svc.key ? null : svc.key;
    setExpandedKey(next);
    track("service_expand", { key: svc.key, open: next === svc.key });
    // Update hash for shareability
    if (next) {
      history.replaceState({}, "", `#${svc.id}`);
    }
  };

  const handleCTA = (label: string, svcName?: string) => {
    track("cta_click", { label, service: svcName });
    const params = new URLSearchParams(window.location.search);
    const subject = svcName
      ? `Request: Speak to an Advisor — ${svcName}`
      : "Request: Speak to an Advisor";
    params.set("subject", subject);
    const query = params.toString();
    window.history.replaceState({}, "", `${window.location.pathname}?${query}`);
    onNavigate?.("Contact");
  };

  const categoryIntro: Record<ServiceCategory, string> = {
    Assurance: "Financial statements, internal audit, risk & ESG.",
    Taxation: "Planning, compliance, indirect tax, TR Scan.",
    Others: "IT audit & technology assurance; integrated development.",
  };

  return (
    <main>
      {/* Page header - NO CTA */}
      <section className="bg-gradient-to-b from-gray-50 to-white border-b border-gray-200">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 md:py-14">
          <div className="max-w-3xl">
            <h1 className="text-3xl md:text-4xl font-semibold tracking-tight text-gray-900">
              Services
            </h1>
            <p className="text-sm md:text-base text-gray-700 mt-2">
              Partner-led assurance, taxation and technology assurance across
              Malaysia.
            </p>
          </div>
        </div>
      </section>

      {/* Main content with side tabs */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:flex lg:items-start lg:gap-10">
        {/* Side panel with tabs and filters */}
        <aside className="lg:w-72 space-y-6 lg:sticky lg:top-24 h-fit mb-8 lg:mb-0">
          <div className="bg-white border border-gray-200 rounded-2xl shadow-sm p-5 space-y-4">
            <h2 className="text-sm font-semibold text-gray-900 uppercase tracking-wide">
              Categories
            </h2>
            <div className="flex flex-col gap-2">
              {serviceCategories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setActiveTab(cat)}
                  className={classNames(
                    "text-left rounded-xl px-4 py-2 text-sm ring-1 transition",
                    activeTab === cat
                      ? "bg-gray-900 text-white ring-gray-900"
                      : "ring-gray-300 text-gray-700 hover:bg-gray-50"
                  )}
                  aria-current={activeTab === cat ? "page" : undefined}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div className="bg-white border border-gray-200 rounded-2xl shadow-sm p-5 space-y-4">
            <h2 className="text-sm font-semibold text-gray-900 uppercase tracking-wide">
              Filters
            </h2>
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search services"
              className="w-full rounded-xl border border-gray-300 px-3 py-2 text-sm"
              aria-label="Search services"
            />
            <div>
              <label className="block text-xs text-gray-500 uppercase mb-2">
                Audience
              </label>
              <div className="flex flex-wrap gap-2">
                {audiences.map((a) => (
                  <button
                    key={a}
                    onClick={() =>
                      setAudienceFilter((prev) => (prev === a ? null : a))
                    }
                    className={classNames(
                      "rounded-full px-3 py-1 text-xs ring-1",
                      audienceFilter === a
                        ? "bg-gray-900 text-white ring-gray-900"
                        : "ring-gray-300 text-gray-700"
                    )}
                  >
                    {a}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="block text-xs text-gray-500 uppercase mb-2">
                Need
              </label>
              <div className="flex flex-wrap gap-2">
                {needs.map((n) => (
                  <button
                    key={n}
                    onClick={() =>
                      setNeedFilter((prev) => (prev === n ? null : n))
                    }
                    className={classNames(
                      "rounded-full px-3 py-1 text-xs ring-1",
                      needFilter === n
                        ? "bg-gray-900 text-white ring-gray-900"
                        : "ring-gray-300 text-gray-700"
                    )}
                  >
                    {n}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </aside>

        {/* Main content area with accordions */}
        <div className="flex-1 space-y-6">
          <div>
            <h2 className="text-2xl font-semibold text-gray-900 mb-2">
              {activeTab}
            </h2>
            <p className="text-sm text-gray-700">{categoryIntro[activeTab]}</p>
          </div>

          <div className="space-y-3">
            {filtered.map((svc) => (
              <div
                key={svc.key}
                id={svc.id}
                className="rounded-2xl border border-gray-200 bg-white shadow-sm"
              >
                {/* Accordion header */}
                <button
                  onClick={() => handleAccordionToggle(svc)}
                  className="w-full px-5 py-4 flex items-center justify-between text-left hover:bg-gray-50 transition rounded-2xl"
                  aria-expanded={expandedKey === svc.key}
                  aria-controls={`details-${svc.key}`}
                >
                  <div className="flex-1">
                    <h3 className="text-base font-semibold text-gray-900 mb-1">
                      {svc.name}
                    </h3>
                    <p className="text-sm text-gray-700">{svc.outcomeLine}</p>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {svc.audiences.map((t) => (
                        <InfoBadge key={t} label={t} />
                      ))}
                    </div>
                  </div>
                  <div className="ml-4 text-2xl text-gray-400">
                    {expandedKey === svc.key ? "−" : "+"}
                  </div>
                </button>

                {/* Accordion content */}
                {expandedKey === svc.key && (
                  <div
                    id={`details-${svc.key}`}
                    className="px-5 pb-5 border-t border-gray-200 pt-4 space-y-5"
                  >
                    <div className="grid md:grid-cols-2 gap-5">
                      <div className="space-y-3">
                        <h4 className="text-sm font-semibold text-gray-900">
                          At a glance
                        </h4>
                        <ul className="list-disc ml-5 text-sm text-gray-700 space-y-1">
                          {svc.glance.map((g) => (
                            <li key={g}>{g}</li>
                          ))}
                        </ul>
                        <h4 className="text-sm font-semibold text-gray-900">
                          Who it’s for
                        </h4>
                        <div className="flex flex-wrap gap-1.5">
                          {svc.audiences.map((a) => (
                            <InfoBadge key={a} label={a} />
                          ))}
                        </div>
                        <h4 className="text-sm font-semibold text-gray-900">
                          Primary outcomes
                        </h4>
                        <ul className="list-disc ml-5 text-sm text-gray-700 space-y-1">
                          {svc.outcomes.map((o) => (
                            <li key={o}>{o}</li>
                          ))}
                        </ul>
                      </div>
                      <div className="space-y-3">
                        <h4 className="text-sm font-semibold text-gray-900">
                          What you get
                        </h4>
                        <ul className="list-disc ml-5 text-sm text-gray-700 space-y-1">
                          {svc.deliverables.map((d) => (
                            <li key={d}>{d}</li>
                          ))}
                        </ul>
                        <h4 className="text-sm font-semibold text-gray-900">
                          How we work
                        </h4>
                        <ol className="list-decimal ml-5 text-sm text-gray-700 space-y-1">
                          {svc.steps.map((s, i) => (
                            <li key={`${s}-${i}`}>{s}</li>
                          ))}
                        </ol>
                        <h4 className="text-sm font-semibold text-gray-900">
                          Relevant guidance
                        </h4>
                        <ul className="list-disc ml-5 text-sm text-gray-700 space-y-1">
                          {svc.insights.map((lnk) => (
                            <li key={lnk.title}>
                              <a href={lnk.href} className="underline">
                                {lnk.title}
                              </a>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>

                    <Disclosure title="Original (verbatim) from our current website">
                      <div className="prose max-w-none text-sm text-gray-700 leading-relaxed">
                        {svc.original || (
                          <p>Overview available upon request.</p>
                        )}
                      </div>
                    </Disclosure>

                    <div className="space-y-2">
                      <h4 className="text-sm font-semibold text-gray-900">
                        FAQ
                      </h4>
                      <div className="space-y-2">
                        {svc.faqs.map((f) => (
                          <Disclosure key={f.q} title={f.q}>
                            <p className="text-sm text-gray-700">{f.a}</p>
                          </Disclosure>
                        ))}
                      </div>
                    </div>

                    {svc.lead && (
                      <div className="rounded-xl border border-gray-200 p-4">
                        <p className="text-sm text-gray-700">
                          <span className="font-semibold text-gray-900">
                            Lead partner:
                          </span>{" "}
                          {svc.lead.name} · {svc.lead.office}{" "}
                          <button
                            onClick={() => handleCTA("talk_partner", svc.name)}
                            className="ml-2 underline"
                          >
                            Talk to this partner
                          </button>
                        </p>
                      </div>
                    )}

                    <div className="flex flex-wrap gap-3">
                      <button
                        onClick={() => handleCTA("speak_details", svc.name)}
                        className="rounded-2xl px-5 py-3 bg-gray-900 text-white text-sm font-medium shadow-sm hover:bg-gray-800"
                      >
                        Speak to an Advisor
                      </button>
                      <a
                        href="/corporate-profile.pdf"
                        download
                        className="rounded-2xl px-5 py-3 bg-white text-gray-900 ring-1 ring-gray-300 text-sm font-medium shadow-sm hover:bg-gray-50"
                      >
                        Download Corporate Profile (PDF)
                      </a>
                    </div>

                    <div>
                      <button
                        onClick={() => {
                          window.scrollTo({
                            top:
                              (document.getElementById(activeTab) as any)
                                ?.offsetTop || 0,
                            behavior: "smooth",
                          });
                        }}
                        className="text-xs underline text-gray-700"
                      >
                        Back to {activeTab}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Global FAQs */}
      <Section
        title="FAQs"
        subtitle="Answers to common questions across our services."
      >
        <div className="space-y-3">
          {globalFAQs.map((f) => (
            <Disclosure key={f.q} title={f.q}>
              <p className="text-sm text-gray-700">{f.a}</p>
            </Disclosure>
          ))}
        </div>
        <div className="mt-5">
          <button
            onClick={() => handleCTA("faq_cta")}
            className="rounded-2xl px-5 py-3 bg-gray-900 text-white text-sm font-medium shadow-sm hover:bg-gray-800"
          >
            Speak to an Advisor
          </button>
        </div>
      </Section>
    </main>
  );
}

function InsightsPage() {
  const posts = [
    {
      title: "Budget 2025: Key tax updates and what they mean for SMEs",
      excerpt:
        "A quick read on proposed changes, effective dates, and practical steps to prepare.",
    },
    {
      title:
        "Internal controls for fast-growing companies: a pragmatic checklist",
      excerpt:
        "Balance speed with governance using these minimum viable control practices.",
    },
    {
      title: "IT General Controls (ITGC): what auditors look for in 2025",
      excerpt:
        "From access management to change control—how to avoid common audit findings.",
    },
  ];
  return (
    <main>
      <Section
        title="News & Insights"
        subtitle="Perspectives and updates from KHR."
      >
        <div className="grid md:grid-cols-3 gap-5">
          {posts.map((post) => (
            <article
              key={post.title}
              className="rounded-2xl border border-gray-200 bg-white shadow-sm p-5"
            >
              <h3 className="text-base font-semibold text-gray-900">
                {post.title}
              </h3>
              <p className="text-sm text-gray-700 mt-2">{post.excerpt}</p>
              <button className="mt-4 text-sm text-gray-900 underline">
                Read more
              </button>
            </article>
          ))}
        </div>
      </Section>
    </main>
  );
}

// Clients content moved into About page

function CareerPage() {
  return (
    <main id="career">
      <Section
        title="Career"
        subtitle="Grow faster with sponsorships, structured learning, and real impact."
      >
        <div className="grid md:grid-cols-2 gap-5">
          <div className="rounded-2xl border border-gray-200 p-5 bg-white shadow-sm space-y-3">
            <h3 className="text-lg font-semibold text-gray-900">
              Why choose KHR
            </h3>
            <p className="text-sm text-gray-700 leading-relaxed">
              {careerOverview.why}
            </p>
          </div>
          <div className="rounded-2xl border border-gray-200 p-5 bg-white shadow-sm space-y-3">
            <h3 className="text-lg font-semibold text-gray-900">
              Career development
            </h3>
            <p className="text-sm text-gray-700 leading-relaxed">
              {careerOverview.development}
            </p>
            <div>
              <h4 className="text-sm font-semibold text-gray-900 mb-2">
                Professional sponsorships
              </h4>
              <div>
                {careerOverview.sponsorships.map((item) => (
                  <Chip key={item} label={item} />
                ))}
              </div>
            </div>
          </div>
        </div>
      </Section>

      <Section title="Audit & Assurance roles">
        <div className="space-y-4">
          {auditAssuranceRoles.map((role) => (
            <Disclosure key={role.title} title={role.title}>
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <h5 className="text-sm font-semibold text-gray-900 mb-2">
                    Responsibilities
                  </h5>
                  <ul className="list-disc ml-5 space-y-1 text-sm text-gray-700">
                    {role.responsibilities.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>
                <div>
                  <h5 className="text-sm font-semibold text-gray-900 mb-2">
                    Requirements
                  </h5>
                  <ul className="list-disc ml-5 space-y-1 text-sm text-gray-700">
                    {role.requirements.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </Disclosure>
          ))}
        </div>
      </Section>

      <Section title="Internship">
        <div className="grid md:grid-cols-2 gap-5">
          <div className="rounded-2xl border border-gray-200 p-5 bg-white shadow-sm space-y-3">
            <h3 className="text-lg font-semibold text-gray-900">
              Programme overview
            </h3>
            <p className="text-sm text-gray-700 leading-relaxed">
              {internship.blurb}
            </p>
          </div>
          <div className="rounded-2xl border border-gray-200 p-5 bg-white shadow-sm space-y-3">
            <h3 className="text-lg font-semibold text-gray-900">
              Requirements
            </h3>
            <ul className="list-disc ml-5 space-y-1 text-sm text-gray-700">
              {internship.requirements.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        </div>
        <div className="mt-6 rounded-2xl border border-gray-200 p-5 bg-white shadow-sm">
          <h3 className="text-lg font-semibold text-gray-900 mb-3">
            How to apply
          </h3>
          <p className="text-sm text-gray-700 leading-relaxed">
            {careerOverview.howToApply}
          </p>
        </div>
      </Section>
    </main>
  );
}

function ContactPage() {
  const [activeCity, setActiveCity] = useState<string>(offices[0].city);
  const activeOffice = useMemo(
    () => offices.find((office) => office.city === activeCity) ?? offices[0],
    [activeCity]
  );
  const [subject, setSubject] = useState("");

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const prefill = params.get("subject");
    if (prefill) {
      setSubject(prefill);
      params.delete("subject");
      const query = params.toString();
      const url = query
        ? `${window.location.pathname}?${query}`
        : window.location.pathname;
      window.history.replaceState({}, "", url);
    }
  }, []);

  return (
    <main id="contact">
      <Section
        title="Contact"
        subtitle="Your feedback is important. We’re ready to help."
      >
        <div className="grid md:grid-cols-2 gap-6">
          <form className="rounded-2xl border border-gray-200 p-5 bg-white shadow-sm space-y-4">
            <div>
              <label
                className="block text-sm font-medium text-gray-900 mb-1"
                htmlFor="contact-name"
              >
                Your Name
              </label>
              <input
                id="contact-name"
                name="name"
                type="text"
                required
                className="w-full rounded-xl border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-gray-900"
              />
            </div>
            <div>
              <label
                className="block text-sm font-medium text-gray-900 mb-1"
                htmlFor="contact-email"
              >
                Your Email
              </label>
              <input
                id="contact-email"
                name="email"
                type="email"
                required
                className="w-full rounded-xl border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-gray-900"
              />
            </div>
            <div>
              <label
                className="block text-sm font-medium text-gray-900 mb-1"
                htmlFor="contact-phone"
              >
                Contact No.
              </label>
              <input
                id="contact-phone"
                name="phone"
                type="tel"
                className="w-full rounded-xl border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-gray-900"
              />
            </div>
            <div>
              <label
                className="block text-sm font-medium text-gray-900 mb-1"
                htmlFor="contact-subject"
              >
                Subject
              </label>
              <input
                id="contact-subject"
                name="subject"
                type="text"
                value={subject}
                onChange={(event) => setSubject(event.target.value)}
                className="w-full rounded-xl border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-gray-900"
              />
            </div>
            <div>
              <label
                className="block text-sm font-medium text-gray-900 mb-1"
                htmlFor="contact-message"
              >
                Your Message
              </label>
              <textarea
                id="contact-message"
                name="message"
                rows={5}
                className="w-full rounded-xl border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-gray-900"
              />
            </div>
            <div>
              <label
                className="block text-sm font-medium text-gray-900 mb-1"
                htmlFor="contact-antispam"
              >
                Anti-spam check: 32 + 6 = ?
              </label>
              <input
                id="contact-antispam"
                name="antispam"
                type="number"
                required
                className="w-full rounded-xl border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-gray-900"
              />
            </div>
            <button
              type="submit"
              className="rounded-2xl px-5 py-3 bg-gray-900 text-white text-sm font-medium shadow-sm hover:opacity-90"
            >
              Send Message
            </button>
          </form>

          <div className="rounded-2xl border border-gray-200 p-5 bg-white shadow-sm space-y-4">
            <div className="flex flex-wrap gap-2">
              {offices.map((office) => (
                <button
                  type="button"
                  key={office.city}
                  onClick={() => setActiveCity(office.city)}
                  className={classNames(
                    "text-xs md:text-sm rounded-full px-3 py-1 ring-1 ring-gray-300 transition",
                    activeCity === office.city
                      ? "bg-gray-900 text-white ring-gray-900"
                      : "text-gray-700 hover:bg-gray-50"
                  )}
                >
                  {office.city}
                </button>
              ))}
            </div>
            <div className="space-y-2 text-sm text-gray-700">
              <p>
                <span className="font-semibold text-gray-900">Address:</span>{" "}
                {activeOffice.address}
              </p>
              <p>
                <span className="font-semibold text-gray-900">Telephone:</span>{" "}
                {activeOffice.tel}
              </p>
              <p>
                <span className="font-semibold text-gray-900">Facsimile:</span>{" "}
                {activeOffice.fax}
              </p>
              <div>
                <span className="font-semibold text-gray-900">Email:</span>
                <div className="mt-2 space-x-2">
                  {activeOffice.emails.map((email) => (
                    <a
                      key={email}
                      href={`mailto:${email}`}
                      className="text-sm text-blue-700 underline"
                    >
                      {email}
                    </a>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </Section>
    </main>
  );
}

// ---------------- Shell ----------------
const App: React.FC = () => {
  const [page, setPage] = useState<PageName>("Home");

  const content = useMemo(() => {
    switch (page) {
      case "Home":
        return <HomePage onNavigate={setPage} />;
      case "About":
        return <AboutPage />;
      case "People":
        return <PeoplePage onNavigate={setPage} />;
      case "Services":
        return <ServicesPage />;
      case "Insights":
        return <InsightsPage />;
      case "Career":
        return <CareerPage />;
      case "Contact":
        return <ContactPage />;
      default:
        return null;
    }
  }, [page]);

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-1/2 focus:-translate-x-1/2 focus:bg-gray-900 focus:text-white focus:px-4 focus:py-2 focus:rounded-full"
      >
        Skip to content
      </a>
      <Header current={page} onNavigate={setPage} />
      <div id="main-content" className="pb-16">
        {content}
      </div>
      <Footer onNavigate={setPage} />
    </div>
  );
};

export default App;
