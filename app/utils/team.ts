export interface TeamMember {
  name: string;
  role: string;
  detail?: string;
  email: string;
  phone?: { label: string; href: string };
  whatsapp?: { label: string; href: string };
  github?: string;
}

export const team: TeamMember[] = [
  {
    name: "Surv. Abiodun Olawale Alabi",
    role: "Supervisor",
    detail:
      "Department of Surveying & Geoinformatics, Faculty of Engineering, University of Lagos",
    email: "aoalabi@unilag.edu.ng",
    phone: { label: "0803 081 8099", href: "tel:+2348030818099" },
    whatsapp: { label: "0809 096 9171", href: "https://wa.me/2348090969171" },
  },
  {
    name: "Olayinka Promise",
    role: "Developer",
    email: "olayinkapromise80@gmail.com",
    phone: { label: "0807 952 9279", href: "tel:+2348079529279" },
    github: "promisszn",
  },
  {
    name: "Raji Al-Ameen",
    role: "Developer",
    email: "alameenraji31@gmail.com",
    phone: { label: "0818 109 3644", href: "tel:+2348181093644" },
    github: "rajman01",
  },
  {
    name: "Robert Tobechukwu",
    role: "Technical contributor",
    email: "robertkyrie100@gmail.com",
  },
];
