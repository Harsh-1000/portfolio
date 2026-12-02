/* SITE CONFIG: contact details, resume files and the section list Kage walks through. */
window.SITE_CONFIG = {
  name: "Harsh Sharma",
  email: "harshgoku001@gmail.com",
  phone: "+91 84334 96373",
  linkedin: "https://www.linkedin.com/in/harsh-sharma-181065230/",
  github: "https://github.com/Harsh-1000",
  // "sudo hire harsh": POST here. The server (server/server.js) mails Harsh from account A to account B and CCs the visitor.
  // If it can't be reached (e.g. plain static hosting) the visitor's own mail app opens instead.
  mail: { endpoint: "/api/hire" },
  resume: {
    pdf: "resume/Harsh_Sharma_Resume.pdf",       // what visitors download
    preview: "resume/Harsh_Sharma_Resume.jpg",   // what the pop-up shows (re-render if the PDF changes)
    downloadName: "Harsh_Sharma_Resume.pdf"
  },
  // Section names (used when Kage says which section you are in).
  sections: [
    { id: "top",      label: "Intro" },
    { id: "terminal", label: "Terminal" },
    { id: "work",     label: "Projects" },
    { id: "workshop", label: "Agents" },
    { id: "journey",  label: "Journey" },
    { id: "skills",   label: "Skills" },
    { id: "proof",    label: "Proof" },
    { id: "contact",  label: "Contact" }
  ]
};
