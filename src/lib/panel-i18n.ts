import type { AppLocale } from "@/config/site";
import type { InquiryStatus, ProjectStatus } from "@/lib/studio-projects";

export function toDateLocale(locale: AppLocale): string {
  if (locale === "de") return "de-DE";
  if (locale === "ro") return "ro-RO";
  return "en-US";
}

export interface PanelTranslations {
  auth: {
    accountEyebrow: string;
    createAccount: string;
    signIn: string;
    loginTab: string;
    registerTab: string;
    fullName: string;
    fullNamePlaceholder: string;
    email: string;
    emailPlaceholder: string;
    password: string;
    passwordMinPlaceholder: string;
    hidePassword: string;
    showPassword: string;
    processing: string;
    submitRegister: string;
    submitLogin: string;
    genericError: string;
    networkError: string;
    close: string;
    logout: string;
    openProfile: string;
  };
  profile: {
    backToSite: string;
    adminPanel: string;
    logout: string;
    roleAdmin: string;
    roleMember: string;
    memberSince: string;
    lastLogin: string;
    newProjectCta: string;
    associatedProjects: string;
    sentInquiries: string;
    accountStatus: string;
    activeVerified: string;
    yourProjects: string;
    noProjectsYet: string;
    startProjectLink: string;
    progress: string;
    tasksLabel: string;
    yourInquiries: string;
    noInquiriesPrefix: string;
    projectRequestFallback: string;
    profileSettings: string;
    fullName: string;
    emailAddress: string;
    saveName: string;
    saving: string;
    nameUpdated: string;
    nameUpdateError: string;
    securityPassword: string;
    currentPassword: string;
    newPasswordLabel: string;
    updatePassword: string;
    updating: string;
    passwordUpdated: string;
    passwordUpdateError: string;
    networkError: string;
  };
  admin: {
    commandCenter: string;
    visitorAnalytics: string;
    passwordMissing: string;
    adminPasswordLabel: string;
    hidePassword: string;
    showPassword: string;
    authenticating: string;
    openDashboard: string;
    backToSite: string;
    invalidPassword: string;
    passwordNotConfigured: string;
    networkError: string;
    fetchError: string;
    tabAnalytics: string;
    tabProjects: string;
    tabInquiries: string;
    tabUsers: string;
    ranges: {
      "24h": string;
      "7d": string;
      "30d": string;
      all: string;
    };
    liveAutoRefreshTitle: string;
    refresh: string;
    logout: string;
    memoryWarningTitle: string;
    memoryWarningBody: string;
    kpiTotalVisits: string;
    kpiAvgPages: string;
    kpiActiveNow: string;
    kpiActiveSub: string;
    kpiAvgDuration: string;
    kpiTotalTime: string;
    kpiCountries: string;
    kpiNoCountries: string;
    kpiTopPrefix: string;
    trafficEvolution: string;
    byHoursUtc: string;
    byDays: string;
    chartEmpty: string;
    chartHoverHint: string;
    visitSingular: string;
    visitPlural: string;
    avgShort: string;
    visitorsByCountry: string;
    resetFilter: string;
    noVisitsYet: string;
    unknownLocal: string;
    devicesAndBrowsers: string;
    noDataYet: string;
    browsersLabel: string;
    visitedPages: string;
    trafficSources: string;
    tabPages: string;
    tabSources: string;
    noPagesYet: string;
    noSourcesYet: string;
    allVisitors: string;
    allVisitorsSubtitle: string;
    searchPlaceholder: string;
    activeOnly: string;
    noMatchingVisitors: string;
    noVisitorsHint: string;
    colWhen: string;
    colCountryCity: string;
    colDuration: string;
    colPages: string;
    colDevice: string;
    colSource: string;
    activeNowTitle: string;
    endedSessionTitle: string;
    loadMore: string;
    remaining: string;
    justNow: string;
    agoMin: (n: number) => string;
    agoHours: (n: number) => string;
    agoDays: (n: number) => string;
  };
  studio: {
    statusLabels: Record<ProjectStatus, string>;
    inquiryStatusLabels: Record<InquiryStatus, string>;
    totalProjects: string;
    activeProjects: string;
    completedProjects: string;
    tasksCompleted: string;
    filterAll: string;
    cancel: string;
    newProject: string;
    addNewProject: string;
    projectNameLabel: string;
    projectNamePlaceholder: string;
    clientLabel: string;
    clientPlaceholder: string;
    clientEmailLabel: string;
    statusLabel: string;
    priorityLabel: string;
    budgetLabel: string;
    deadlineLabel: string;
    notesLabel: string;
    notesPlaceholder: string;
    saving: string;
    saveProject: string;
    loadingProjects: string;
    emptyProjects: string;
    deleteProject: string;
    progressLabel: string;
    tasksHeading: string;
    addTaskPlaceholder: string;
    addBtn: string;
    loadingInquiries: string;
    emptyInquiries: string;
    creating: string;
    convertToProject: string;
    loadingUsers: string;
    emptyUsers: string;
    registeredAccounts: string;
    colName: string;
    colEmail: string;
    colRole: string;
    colRegistered: string;
    colLastLogin: string;
    colActions: string;
    makeUser: string;
    makeAdmin: string;
    deleteUser: string;
  };
}

const TRANSLATIONS: Record<AppLocale, PanelTranslations> = {
  en: {
    auth: {
      accountEyebrow: "ANYDO Account",
      createAccount: "Create account",
      signIn: "Sign in",
      loginTab: "Login",
      registerTab: "Register",
      fullName: "Full name",
      fullNamePlaceholder: "e.g. Alex Morgan",
      email: "Email",
      emailPlaceholder: "name@domain.com",
      password: "Password",
      passwordMinPlaceholder: "At least 8 characters",
      hidePassword: "Hide password",
      showPassword: "Show password",
      processing: "Processing...",
      submitRegister: "Create account",
      submitLogin: "Sign in",
      genericError: "Something went wrong. Please try again.",
      networkError: "Network error. Please try again.",
      close: "Close",
      logout: "Sign out",
      openProfile: "Open your profile",
    },
    profile: {
      backToSite: "Back to site",
      adminPanel: "Admin Panel",
      logout: "Sign out",
      roleAdmin: "Administrator",
      roleMember: "ANYDO Member",
      memberSince: "Member since",
      lastLogin: "Last login",
      newProjectCta: "Start a new project",
      associatedProjects: "Linked projects",
      sentInquiries: "Submitted requests",
      accountStatus: "Account status",
      activeVerified: "Active & Verified",
      yourProjects: "Your projects",
      noProjectsYet: "You don't have any active projects linked to this account yet.",
      startProjectLink: "Start a project with ANYDO",
      progress: "Progress",
      tasksLabel: "tasks",
      yourInquiries: "Your requests",
      noInquiriesPrefix: "You haven't submitted any project requests using",
      projectRequestFallback: "Project inquiry",
      profileSettings: "Profile Settings",
      fullName: "Full name",
      emailAddress: "Email address",
      saveName: "Save name",
      saving: "Saving...",
      nameUpdated: "Name updated successfully.",
      nameUpdateError: "Could not update name.",
      securityPassword: "Security & Password",
      currentPassword: "Current password",
      newPasswordLabel: "New password (min 8 characters)",
      updatePassword: "Update password",
      updating: "Updating...",
      passwordUpdated: "Password updated successfully.",
      passwordUpdateError: "Could not update password.",
      networkError: "Network error. Please try again.",
    },
    admin: {
      commandCenter: "ANYDO · Command Center",
      visitorAnalytics: "Visitor Analytics",
      passwordMissing: "ADMIN_ANALYTICS_PASSWORD is not configured in Environment Variables yet.",
      adminPasswordLabel: "Admin password",
      hidePassword: "Hide password",
      showPassword: "Show password",
      authenticating: "Signing in...",
      openDashboard: "Open Dashboard",
      backToSite: "Back to anydo.eu",
      invalidPassword: "Incorrect password. Please try again.",
      passwordNotConfigured: "Admin password is not configured. Set ADMIN_ANALYTICS_PASSWORD in Vercel Environment Variables.",
      networkError: "Network error. Please try again.",
      fetchError: "Could not load analytics data. Please try again.",
      tabAnalytics: "Visitors & Traffic",
      tabProjects: "Projects",
      tabInquiries: "Requests (Inbox)",
      tabUsers: "Users",
      ranges: { "24h": "24h", "7d": "7 days", "30d": "30 days", all: "All" },
      liveAutoRefreshTitle: "Auto-refresh every 15 seconds",
      refresh: "Refresh",
      logout: "Sign out",
      memoryWarningTitle: "Temporary storage active:",
      memoryWarningBody: "Connect Upstash Redis in Vercel → Storage and Redeploy for persistent history.",
      kpiTotalVisits: "Total Visits",
      kpiAvgPages: "pages / visit",
      kpiActiveNow: "Active Now",
      kpiActiveSub: "Active sessions in the last 2 min",
      kpiAvgDuration: "Avg Duration",
      kpiTotalTime: "Total time",
      kpiCountries: "Countries",
      kpiNoCountries: "No countries yet",
      kpiTopPrefix: "Top",
      trafficEvolution: "Traffic Overview",
      byHoursUtc: "Hourly (UTC)",
      byDays: "Daily",
      chartEmpty: "No chart data yet.",
      chartHoverHint: "Hover over the chart for interval details",
      visitSingular: "visit",
      visitPlural: "visits",
      avgShort: "avg",
      visitorsByCountry: "Visitors by Country",
      resetFilter: "Reset filter",
      noVisitsYet: "No visits yet.",
      unknownLocal: "Unknown / Local",
      devicesAndBrowsers: "Devices & Browsers",
      noDataYet: "No data yet.",
      browsersLabel: "Browsers",
      visitedPages: "Visited Pages",
      trafficSources: "Traffic Sources",
      tabPages: "Pages",
      tabSources: "Sources",
      noPagesYet: "No pages yet.",
      noSourcesYet: "No sources yet.",
      allVisitors: "All Visitors",
      allVisitorsSubtitle: "Every session with country, city, real active duration, and pages visited",
      searchPlaceholder: "Search country, city, page...",
      activeOnly: "Active only",
      noMatchingVisitors: "No visitors match the current filters.",
      noVisitorsHint: "No visitors recorded yet. Open the site in a new tab and click Refresh.",
      colWhen: "Visited",
      colCountryCity: "Country & City",
      colDuration: "Time spent",
      colPages: "Pages visited",
      colDevice: "Device",
      colSource: "Source",
      activeNowTitle: "Active now",
      endedSessionTitle: "Session ended",
      loadMore: "Load more",
      remaining: "remaining",
      justNow: "just now",
      agoMin: (n) => `${n}m ago`,
      agoHours: (n) => `${n}h ago`,
      agoDays: (n) => `${n}d ago`,
    },
    studio: {
      statusLabels: {
        lead: "Lead",
        in_progress: "In Progress",
        review: "Review",
        completed: "Completed",
        paused: "Paused",
      },
      inquiryStatusLabels: {
        new: "New",
        contacted: "Contacted",
        converted: "Converted",
        archived: "Archived",
      },
      totalProjects: "Total Projects",
      activeProjects: "Active (In Progress / Review)",
      completedProjects: "Completed",
      tasksCompleted: "Tasks Completed",
      filterAll: "All",
      cancel: "Cancel",
      newProject: "New Project",
      addNewProject: "Add New Project",
      projectNameLabel: "Project name *",
      projectNamePlaceholder: "e.g. Client X E-Commerce Website",
      clientLabel: "Client",
      clientPlaceholder: "e.g. Studio Alpha / Internal",
      clientEmailLabel: "Client email",
      statusLabel: "Status",
      priorityLabel: "Priority",
      budgetLabel: "Budget",
      deadlineLabel: "Deadline",
      notesLabel: "Notes / Project details",
      notesPlaceholder: "Goals, deliverables, Figma / GitHub links...",
      saving: "Saving...",
      saveProject: "Save Project",
      loadingProjects: "Loading projects...",
      emptyProjects: "No projects here yet. Click New Project or convert a request from the Requests tab.",
      deleteProject: "Delete project",
      progressLabel: "Progress",
      tasksHeading: "Tasks",
      addTaskPlaceholder: "Add a task...",
      addBtn: "Add",
      loadingInquiries: "Loading requests...",
      emptyInquiries: "No project requests submitted from /request yet.",
      creating: "Creating...",
      convertToProject: "Convert to Project",
      loadingUsers: "Loading users...",
      emptyUsers: "No registered users yet.",
      registeredAccounts: "Registered Accounts",
      colName: "Name",
      colEmail: "Email",
      colRole: "Role",
      colRegistered: "Registered",
      colLastLogin: "Last Login",
      colActions: "Actions",
      makeUser: "Make User",
      makeAdmin: "Make Admin",
      deleteUser: "Delete user",
    },
  },
  de: {
    auth: {
      accountEyebrow: "ANYDO Konto",
      createAccount: "Konto erstellen",
      signIn: "Anmelden",
      loginTab: "Login",
      registerTab: "Registrieren",
      fullName: "Vollständiger Name",
      fullNamePlaceholder: "z. B. Max Mustermann",
      email: "E-Mail",
      emailPlaceholder: "name@domain.de",
      password: "Passwort",
      passwordMinPlaceholder: "Mindestens 8 Zeichen",
      hidePassword: "Passwort verbergen",
      showPassword: "Passwort anzeigen",
      processing: "Wird verarbeitet...",
      submitRegister: "Konto erstellen",
      submitLogin: "Anmelden",
      genericError: "Ein Fehler ist aufgetreten. Bitte erneut versuchen.",
      networkError: "Netzwerkfehler. Bitte erneut versuchen.",
      close: "Schließen",
      logout: "Abmelden",
      openProfile: "Profil öffnen",
    },
    profile: {
      backToSite: "Zurück zur Website",
      adminPanel: "Admin Panel",
      logout: "Abmelden",
      roleAdmin: "Administrator",
      roleMember: "ANYDO Mitglied",
      memberSince: "Mitglied seit",
      lastLogin: "Letzter Login",
      newProjectCta: "Neues Projekt starten",
      associatedProjects: "Verknüpfte Projekte",
      sentInquiries: "Gesendete Anfragen",
      accountStatus: "Kontostatus",
      activeVerified: "Aktiv & Verifiziert",
      yourProjects: "Deine Projekte",
      noProjectsYet: "Du hast noch keine aktiven Projekte mit diesem Konto verknüpft.",
      startProjectLink: "Projekt mit ANYDO starten",
      progress: "Fortschritt",
      tasksLabel: "Aufgaben",
      yourInquiries: "Deine Anfragen",
      noInquiriesPrefix: "Du hast noch keine Projektanfragen gesendet mit",
      projectRequestFallback: "Projektanfrage",
      profileSettings: "Profileinstellungen",
      fullName: "Vollständiger Name",
      emailAddress: "E-Mail-Adresse",
      saveName: "Namen speichern",
      saving: "Speichert...",
      nameUpdated: "Name erfolgreich aktualisiert.",
      nameUpdateError: "Name konnte nicht aktualisiert werden.",
      securityPassword: "Sicherheit & Passwort",
      currentPassword: "Aktuelles Passwort",
      newPasswordLabel: "Neues Passwort (mind. 8 Zeichen)",
      updatePassword: "Passwort aktualisieren",
      updating: "Aktualisiert...",
      passwordUpdated: "Passwort erfolgreich geändert.",
      passwordUpdateError: "Passwort konnte nicht geändert werden.",
      networkError: "Netzwerkfehler. Bitte erneut versuchen.",
    },
    admin: {
      commandCenter: "ANYDO · Command Center",
      visitorAnalytics: "Besucher-Statistiken",
      passwordMissing: "ADMIN_ANALYTICS_PASSWORD ist noch nicht in den Environment Variables gesetzt.",
      adminPasswordLabel: "Admin-Passwort",
      hidePassword: "Passwort verbergen",
      showPassword: "Passwort anzeigen",
      authenticating: "Anmelden...",
      openDashboard: "Dashboard öffnen",
      backToSite: "Zurück zu anydo.eu",
      invalidPassword: "Falsches Passwort. Bitte erneut versuchen.",
      passwordNotConfigured: "Admin-Passwort nicht konfiguriert. Setze ADMIN_ANALYTICS_PASSWORD in Vercel.",
      networkError: "Netzwerkfehler. Bitte erneut versuchen.",
      fetchError: "Daten konnten nicht geladen werden.",
      tabAnalytics: "Besucher & Traffic",
      tabProjects: "Projekte",
      tabInquiries: "Anfragen (Inbox)",
      tabUsers: "Benutzer",
      ranges: { "24h": "24h", "7d": "7 Tage", "30d": "30 Tage", all: "Alle" },
      liveAutoRefreshTitle: "Automatisch alle 15 Sekunden aktualisieren",
      refresh: "Aktualisieren",
      logout: "Abmelden",
      memoryWarningTitle: "Temporärer Speicher aktiv:",
      memoryWarningBody: "Verbinde Upstash Redis in Vercel → Storage und starte ein Redeploy.",
      kpiTotalVisits: "Besuche gesamt",
      kpiAvgPages: "Seiten / Besuch",
      kpiActiveNow: "Jetzt aktiv",
      kpiActiveSub: "Aktive Sitzungen (letzte 2 Min.)",
      kpiAvgDuration: "Ø Dauer",
      kpiTotalTime: "Gesamtzeit",
      kpiCountries: "Länder",
      kpiNoCountries: "Noch keine Länder",
      kpiTopPrefix: "Top",
      trafficEvolution: "Traffic-Verlauf",
      byHoursUtc: "Stündlich (UTC)",
      byDays: "Täglich",
      chartEmpty: "Noch keine Diagrammdaten.",
      chartHoverHint: "Maus über das Diagramm bewegen für Details",
      visitSingular: "Besuch",
      visitPlural: "Besuche",
      avgShort: "Ø",
      visitorsByCountry: "Besucher nach Ländern",
      resetFilter: "Filter zurücksetzen",
      noVisitsYet: "Noch keine Besuche.",
      unknownLocal: "Unbekannt / Lokal",
      devicesAndBrowsers: "Geräte & Browser",
      noDataYet: "Noch keine Daten.",
      browsersLabel: "Browser",
      visitedPages: "Besuchte Seiten",
      trafficSources: "Traffic-Quellen",
      tabPages: "Seiten",
      tabSources: "Quellen",
      noPagesYet: "Noch keine Seiten.",
      noSourcesYet: "Noch keine Quellen.",
      allVisitors: "Alle Besucher",
      allVisitorsSubtitle: "Jede Sitzung mit Land, Stadt, aktiver Verweildauer und besuchten Seiten",
      searchPlaceholder: "Land, Stadt, Seite suchen...",
      activeOnly: "Nur aktive",
      noMatchingVisitors: "Keine Besucher für die aktuellen Filter gefunden.",
      noVisitorsHint: "Noch keine Besucher. Öffne die Website in einem neuen Tab und klicke Aktualisieren.",
      colWhen: "Zeitpunkt",
      colCountryCity: "Land & Stadt",
      colDuration: "Verweildauer",
      colPages: "Besuchte Seiten",
      colDevice: "Gerät",
      colSource: "Quelle",
      activeNowTitle: "Jetzt aktiv",
      endedSessionTitle: "Sitzung beendet",
      loadMore: "Mehr laden",
      remaining: "verbleibend",
      justNow: "gerade eben",
      agoMin: (n) => `vor ${n} Min.`,
      agoHours: (n) => `vor ${n} Std.`,
      agoDays: (n) => `vor ${n} T.`,
    },
    studio: {
      statusLabels: {
        lead: "Lead",
        in_progress: "In Arbeit",
        review: "Review",
        completed: "Abgeschlossen",
        paused: "Pausiert",
      },
      inquiryStatusLabels: {
        new: "Neu",
        contacted: "Kontaktiert",
        converted: "Konvertiert",
        archived: "Archiviert",
      },
      totalProjects: "Projekte gesamt",
      activeProjects: "Aktiv (In Arbeit / Review)",
      completedProjects: "Abgeschlossen",
      tasksCompleted: "Erledigte Aufgaben",
      filterAll: "Alle",
      cancel: "Abbrechen",
      newProject: "Neues Projekt",
      addNewProject: "Neues Projekt hinzufügen",
      projectNameLabel: "Projektname *",
      projectNamePlaceholder: "z. B. E-Commerce Website Kunde X",
      clientLabel: "Kunde",
      clientPlaceholder: "z. B. Studio Alpha / Intern",
      clientEmailLabel: "Kunden-E-Mail",
      statusLabel: "Status",
      priorityLabel: "Priorität",
      budgetLabel: "Budget",
      deadlineLabel: "Deadline",
      notesLabel: "Notizen / Projektdetails",
      notesPlaceholder: "Ziele, Lieferumfang, Figma / GitHub Links...",
      saving: "Speichert...",
      saveProject: "Projekt speichern",
      loadingProjects: "Projekte werden geladen...",
      emptyProjects: "Noch keine Projekte. Klicke auf Neues Projekt oder konvertiere eine Anfrage.",
      deleteProject: "Projekt löschen",
      progressLabel: "Fortschritt",
      tasksHeading: "Aufgaben",
      addTaskPlaceholder: "Aufgabe hinzufügen...",
      addBtn: "Hinzufügen",
      loadingInquiries: "Anfragen werden geladen...",
      emptyInquiries: "Noch keine Anfragen über /request eingegangen.",
      creating: "Erstellt...",
      convertToProject: "In Projekt umwandeln",
      loadingUsers: "Benutzer werden geladen...",
      emptyUsers: "Noch keine registrierten Benutzer.",
      registeredAccounts: "Registrierte Konten",
      colName: "Name",
      colEmail: "E-Mail",
      colRole: "Rolle",
      colRegistered: "Registriert",
      colLastLogin: "Letzter Login",
      colActions: "Aktionen",
      makeUser: "Zu User",
      makeAdmin: "Zu Admin",
      deleteUser: "Benutzer löschen",
    },
  },
  ro: {
    auth: {
      accountEyebrow: "ANYDO Account",
      createAccount: "Creează cont",
      signIn: "Autentificare",
      loginTab: "Login",
      registerTab: "Register",
      fullName: "Nume complet",
      fullNamePlaceholder: "ex. Andrei Popescu",
      email: "Email",
      emailPlaceholder: "nume@domeniu.ro",
      password: "Parolă",
      passwordMinPlaceholder: "Minim 8 caractere",
      hidePassword: "Ascunde parola",
      showPassword: "Arată parola",
      processing: "Se procesează...",
      submitRegister: "Creează cont",
      submitLogin: "Intră în cont",
      genericError: "A apărut o eroare. Încearcă din nou.",
      networkError: "Eroare de rețea. Încearcă din nou.",
      close: "Închide",
      logout: "Deconectare",
      openProfile: "Deschide profilul tău",
    },
    profile: {
      backToSite: "Înapoi la site",
      adminPanel: "Admin Panel",
      logout: "Deconectare",
      roleAdmin: "Administrator",
      roleMember: "Membru ANYDO",
      memberSince: "Membru din",
      lastLogin: "Ultimul login",
      newProjectCta: "Trimite un proiect nou",
      associatedProjects: "Proiecte asociate",
      sentInquiries: "Cereri trimise",
      accountStatus: "Status cont",
      activeVerified: "Activ & Verificat",
      yourProjects: "Proiectele tale",
      noProjectsYet: "Nu ai încă proiecte active asociate cu acest cont.",
      startProjectLink: "Pornește un proiect cu ANYDO",
      progress: "Progres",
      tasksLabel: "task-uri",
      yourInquiries: "Cererile tale",
      noInquiriesPrefix: "Nu ai trimis încă solicitări din formularul de proiect cu emailul",
      projectRequestFallback: "Solicitare proiect",
      profileSettings: "Setări Profil",
      fullName: "Nume complet",
      emailAddress: "Adresă email",
      saveName: "Salvează numele",
      saving: "Se salvează...",
      nameUpdated: "Numele a fost actualizat cu succes.",
      nameUpdateError: "Nu s-a putut actualiza numele.",
      securityPassword: "Securitate & Parolă",
      currentPassword: "Parola curentă",
      newPasswordLabel: "Parolă nouă (minim 8 caractere)",
      updatePassword: "Actualizează parola",
      updating: "Se actualizează...",
      passwordUpdated: "Parola a fost actualizată cu succes.",
      passwordUpdateError: "Eroare la schimbarea parolei.",
      networkError: "Eroare de rețea. Încearcă din nou.",
    },
    admin: {
      commandCenter: "ANYDO · Command Center",
      visitorAnalytics: "Visitor Analytics",
      passwordMissing: "Variabila ADMIN_ANALYTICS_PASSWORD nu este setată încă în Environment Variables.",
      adminPasswordLabel: "Parolă administrator",
      hidePassword: "Ascunde parola",
      showPassword: "Arată parola",
      authenticating: "Se autentifică...",
      openDashboard: "Deschide Dashboard-ul",
      backToSite: "Înapoi la anydo.eu",
      invalidPassword: "Parolă incorectă. Încearcă din nou.",
      passwordNotConfigured: "Parola admin nu este configurată. Adaugă ADMIN_ANALYTICS_PASSWORD în Vercel Environment Variables.",
      networkError: "Eroare de rețea. Încearcă din nou.",
      fetchError: "Nu s-au putut încărca datele. Încearcă din nou.",
      tabAnalytics: "Vizitatori & Trafic",
      tabProjects: "Proiecte",
      tabInquiries: "Cereri (Inbox)",
      tabUsers: "Utilizatori",
      ranges: { "24h": "24h", "7d": "7 zile", "30d": "30 zile", all: "Tot" },
      liveAutoRefreshTitle: "Actualizare automată la fiecare 15 secunde",
      refresh: "Refresh",
      logout: "Ieșire",
      memoryWarningTitle: "Stocare temporară activă:",
      memoryWarningBody: "Conectează Upstash Redis în Vercel → Storage și dă Redeploy pentru istoric permanent.",
      kpiTotalVisits: "Total Vizite",
      kpiAvgPages: "pagini / vizită",
      kpiActiveNow: "Activi Acum",
      kpiActiveSub: "Sesiuni active în ultimele 2 min",
      kpiAvgDuration: "Durată Medie",
      kpiTotalTime: "Total timp",
      kpiCountries: "Țări Distincte",
      kpiNoCountries: "Fără țări încă",
      kpiTopPrefix: "Top",
      trafficEvolution: "Evoluție Trafic",
      byHoursUtc: "Pe ore (UTC)",
      byDays: "Pe zile",
      chartEmpty: "Nu există încă date pentru grafic.",
      chartHoverHint: "Mișcă cursorul peste grafic pentru detalii pe interval",
      visitSingular: "vizită",
      visitPlural: "vizite",
      avgShort: "medie",
      visitorsByCountry: "Vizitatori pe Țări",
      resetFilter: "Reset filtru",
      noVisitsYet: "Nicio vizită încă.",
      unknownLocal: "Necunoscut / Local",
      devicesAndBrowsers: "Dispozitive & Browsere",
      noDataYet: "Nicio dată încă.",
      browsersLabel: "Browsere",
      visitedPages: "Pagini Vizitate",
      trafficSources: "Surse Trafic",
      tabPages: "Pagini",
      tabSources: "Surse",
      noPagesYet: "Nicio pagină încă.",
      noSourcesYet: "Nicio sursă încă.",
      allVisitors: "Toți Vizitatorii",
      allVisitorsSubtitle: "Fiecare sesiune cu țara, orașul, durata reală activă și paginile parcurse",
      searchPlaceholder: "Caută țară, oraș, pagină...",
      activeOnly: "Doar activi",
      noMatchingVisitors: "Niciun vizitator nu corespunde filtrelor curente.",
      noVisitorsHint: "Încă nu a intrat niciun vizitator. Deschide site-ul într-un tab nou și apasă Refresh.",
      colWhen: "Când a intrat",
      colCountryCity: "Țară & Oraș",
      colDuration: "Cât a stat",
      colPages: "Pagini vizitate",
      colDevice: "Dispozitiv",
      colSource: "Sursă",
      activeNowTitle: "Activ acum",
      endedSessionTitle: "Sesiune încheiată",
      loadMore: "Încarcă mai mult",
      remaining: "rămase",
      justNow: "chiar acum",
      agoMin: (n) => `acum ${n} min`,
      agoHours: (n) => `acum ${n} h`,
      agoDays: (n) => `acum ${n} z`,
    },
    studio: {
      statusLabels: {
        lead: "Lead",
        in_progress: "În lucru",
        review: "Review",
        completed: "Finalizat",
        paused: "Pauză",
      },
      inquiryStatusLabels: {
        new: "Nouă",
        contacted: "Contactat",
        converted: "Convertită",
        archived: "Arhivată",
      },
      totalProjects: "Total Proiecte",
      activeProjects: "Active (În lucru / Review)",
      completedProjects: "Finalizate",
      tasksCompleted: "Task-uri bifate",
      filterAll: "Toate",
      cancel: "Anulează",
      newProject: "Proiect Nou",
      addNewProject: "Adaugă Proiect Nou",
      projectNameLabel: "Nume proiect *",
      projectNamePlaceholder: "ex. Website E-Commerce Client X",
      clientLabel: "Client",
      clientPlaceholder: "ex. Studio Alpha / Intern",
      clientEmailLabel: "Email client",
      statusLabel: "Status",
      priorityLabel: "Prioritate",
      budgetLabel: "Buget",
      deadlineLabel: "Deadline",
      notesLabel: "Note / Detalii proiect",
      notesPlaceholder: "Obiective, livrabile, link-uri Figma / GitHub...",
      saving: "Se salvează...",
      saveProject: "Salvează Proiect",
      loadingProjects: "Se încarcă proiectele...",
      emptyProjects: "Nu există încă proiecte aici. Apasă Proiect Nou sau convertește o cerere din tab-ul Cereri.",
      deleteProject: "Șterge proiect",
      progressLabel: "Progres",
      tasksHeading: "Task-uri",
      addTaskPlaceholder: "Adaugă un task...",
      addBtn: "Add",
      loadingInquiries: "Se încarcă cererile...",
      emptyInquiries: "Nu există încă cereri trimise din formularul /request.",
      creating: "Se creează...",
      convertToProject: "Convertește în Proiect",
      loadingUsers: "Se încarcă utilizatorii...",
      emptyUsers: "Nu există încă utilizatori înregistrați din butonul Register.",
      registeredAccounts: "Conturi Înregistrate",
      colName: "Nume",
      colEmail: "Email",
      colRole: "Rol",
      colRegistered: "Înregistrat",
      colLastLogin: "Ultimul Login",
      colActions: "Acțiuni",
      makeUser: "Fă User",
      makeAdmin: "Fă Admin",
      deleteUser: "Șterge utilizator",
    },
  },
};

export function getPanelTranslations(locale: AppLocale): PanelTranslations {
  return TRANSLATIONS[locale] ?? TRANSLATIONS.en;
}
