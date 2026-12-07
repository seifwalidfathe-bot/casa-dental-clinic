/* ==========================================================================
   Casa Dental Clinic — Multi-Page Design-Engineered Controller
   Shared across index.html, treatments.html, cases.html, about.html, contact.html
   ========================================================================== */

(() => {
  "use strict";

  const PHONE_DISPLAY = "01030020207";
  const WHATSAPP_NUM = "201030020207";
  const LANG_KEY = "casa_dental_lang";
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  let currentLang = "en";
  try {
    const saved = window.localStorage.getItem(LANG_KEY);
    if (saved === "ar" || saved === "en") currentLang = saved;
  } catch {
    // Storage unavailable
  }

  // -------------------------------------------------------------------------
  // 1. Single Authored Hero Frame Entrance (Visible without JS)
  // -------------------------------------------------------------------------
  const heroFrame = document.getElementById("heroFrame");
  if (heroFrame && !reducedMotion) {
    document.documentElement.classList.add("js-ready");
    heroFrame.classList.add("is-entering");
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        heroFrame.classList.remove("is-entering");
      });
    });
  }

  // -------------------------------------------------------------------------
  // 2. Hero Clinic Video Controls
  // -------------------------------------------------------------------------
  const heroVideo = document.getElementById("heroVideo");
  const heroPlayBtn = document.getElementById("heroPlayBtn");
  const heroMuteBtn = document.getElementById("heroMuteBtn");

  function syncHeroButtons() {
    if (!heroVideo) return;
    if (heroPlayBtn) {
      const paused = heroVideo.paused;
      const pauseIcon = heroPlayBtn.querySelector(".icon-pause");
      const playIcon = heroPlayBtn.querySelector(".icon-play");
      if (pauseIcon) pauseIcon.hidden = paused;
      if (playIcon) playIcon.hidden = !paused;
      heroPlayBtn.setAttribute("aria-pressed", String(paused));
      heroPlayBtn.setAttribute(
        "aria-label",
        paused
          ? currentLang === "ar"
            ? "تشغيل فيديو العيادة"
            : "Play clinic video"
          : currentLang === "ar"
            ? "إيقاف فيديو العيادة"
            : "Pause clinic video"
      );
    }
    if (heroMuteBtn) {
      const muted = heroVideo.muted;
      const mutedIcon = heroMuteBtn.querySelector(".icon-muted");
      const unmutedIcon = heroMuteBtn.querySelector(".icon-unmuted");
      if (mutedIcon) mutedIcon.hidden = !muted;
      if (unmutedIcon) unmutedIcon.hidden = muted;
      heroMuteBtn.setAttribute("aria-pressed", String(muted));
      heroMuteBtn.setAttribute(
        "aria-label",
        muted
          ? currentLang === "ar"
            ? "تشغيل الصوت"
            : "Unmute clinic video"
          : currentLang === "ar"
            ? "كتم الصوت"
            : "Mute clinic video"
      );
    }
  }

  if (heroVideo) {
    if (reducedMotion) {
      heroVideo.removeAttribute("autoplay");
      heroVideo.pause();
    }
    syncHeroButtons();

    heroPlayBtn?.addEventListener("click", () => {
      if (heroVideo.paused) {
        heroVideo.play().catch(() => {});
      } else {
        heroVideo.pause();
      }
      syncHeroButtons();
    });

    heroMuteBtn?.addEventListener("click", () => {
      heroVideo.muted = !heroVideo.muted;
      if (!heroVideo.muted && heroVideo.paused) {
        heroVideo.play().catch(() => {});
      }
      syncHeroButtons();
    });

    heroVideo.addEventListener("play", syncHeroButtons);
    heroVideo.addEventListener("pause", syncHeroButtons);
  }

  // -------------------------------------------------------------------------
  // 3. Universal Inline Instagram Reel Playback
  // -------------------------------------------------------------------------
  const reelCards = Array.from(document.querySelectorAll("[data-reel-card]"));

  function pauseAllReels(exceptCard) {
    reelCards.forEach((other) => {
      if (other === exceptCard) return;
      const ov = other.querySelector(".reel-video");
      if (ov && !ov.paused) ov.pause();
    });
  }

  reelCards.forEach((card) => {
    const video = card.querySelector(".reel-video");
    const btn = card.querySelector(".reel-play-btn");
    if (!video || !btn) return;

    btn.addEventListener("click", () => {
      pauseAllReels(card);
      if (heroVideo && !heroVideo.muted) {
        heroVideo.muted = true;
        syncHeroButtons();
      }
      card.classList.add("is-playing");
      video.controls = true;
      video.play().catch(() => {});
    });

    video.addEventListener("ended", () => {
      card.classList.remove("is-playing");
      video.controls = false;
      video.currentTime = 0;
    });
  });

  // -------------------------------------------------------------------------
  // 4. Mobile Sheet Drawer (Emil iOS curve + Escape & focus handling)
  // -------------------------------------------------------------------------
  const menuOpen = document.getElementById("menuOpen");
  const menuClose = document.getElementById("menuClose");
  const drawer = document.getElementById("mobileDrawer");
  const backdrop = document.getElementById("drawerBackdrop");

  function setDrawer(open) {
    if (!drawer || !backdrop || !menuOpen) return;
    drawer.classList.toggle("open", open);
    backdrop.classList.toggle("open", open);
    drawer.setAttribute("aria-hidden", String(!open));
    backdrop.setAttribute("aria-hidden", String(!open));
    menuOpen.setAttribute("aria-expanded", String(open));
    document.body.style.overflow = open ? "hidden" : "";
    if (open) {
      menuClose?.focus();
    } else {
      menuOpen.focus();
    }
  }

  menuOpen?.addEventListener("click", () => setDrawer(true));
  menuClose?.addEventListener("click", () => setDrawer(false));
  backdrop?.addEventListener("click", () => setDrawer(false));
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && drawer?.classList.contains("open")) {
      setDrawer(false);
    }
  });

  // -------------------------------------------------------------------------
  // 5. Cases Page Category Filter (cases.html)
  // -------------------------------------------------------------------------
  const reelFilters = document.getElementById("reelFilters");
  const reelsArchive = document.getElementById("reelsArchive");

  if (reelFilters && reelsArchive) {
    const filterBtns = Array.from(reelFilters.querySelectorAll("[data-filter]"));
    const cards = Array.from(reelsArchive.querySelectorAll(".reel-card"));

    function applyFilter(cat) {
      filterBtns.forEach((btn) => {
        const active = btn.dataset.filter === cat;
        btn.classList.toggle("is-active", active);
        btn.setAttribute("aria-selected", String(active));
      });
      cards.forEach((card) => {
        const show = cat === "all" || card.dataset.category === cat;
        card.hidden = !show;
        if (!show) {
          const v = card.querySelector(".reel-video");
          if (v && !v.paused) v.pause();
        }
      });
    }

    filterBtns.forEach((btn) => {
      btn.addEventListener("click", () => applyFilter(btn.dataset.filter));
    });
  }

  // -------------------------------------------------------------------------
  // 6. Treatments Jump Pill Active State (treatments.html)
  // -------------------------------------------------------------------------
  const treatNavLinks = Array.from(document.querySelectorAll('.segmented-control a[href^="#"]'));
  if (treatNavLinks.length) {
    treatNavLinks.forEach((link) => {
      link.addEventListener("click", () => {
        treatNavLinks.forEach((l) => l.classList.remove("is-active"));
        link.classList.add("is-active");
      });
    });
    const hash = window.location.hash;
    if (hash) {
      const target = treatNavLinks.find((l) => l.getAttribute("href") === hash);
      if (target) {
        treatNavLinks.forEach((l) => l.classList.remove("is-active"));
        target.classList.add("is-active");
      }
    }
  }

  // -------------------------------------------------------------------------
  // 7. Contact Page: Copy Phone + WhatsApp Booking Desk (contact.html)
  // -------------------------------------------------------------------------
  const copyBtn = document.getElementById("copyPhoneBtn");
  const copyIcon = document.getElementById("copyIcon");
  const copyBtnText = document.getElementById("copyBtnText");
  let copyTimer = null;

  const COPY_SVG_PATH =
    '<rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>';
  const CHECK_SVG_PATH = '<polyline points="20 6 9 17 4 12"></polyline>';

  copyBtn?.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(PHONE_DISPLAY);
    } catch {
      // Clipboard fallback silent
    }
    if (copyIcon) copyIcon.innerHTML = CHECK_SVG_PATH;
    if (copyBtnText) {
      copyBtnText.textContent =
        currentLang === "ar" ? "تم نسخ 01030020207" : "Copied 01030020207";
    }
    window.clearTimeout(copyTimer);
    copyTimer = window.setTimeout(() => {
      if (copyIcon) copyIcon.innerHTML = COPY_SVG_PATH;
      if (copyBtnText) copyBtnText.textContent = I18N[currentLang].visitCopyCta;
    }, 2400);
  });

  const bookingForm = document.getElementById("bookingForm");
  const nameInput = document.getElementById("patientName");
  const phoneInput = document.getElementById("patientPhone");
  const treatmentSelect = document.getElementById("treatmentSelect");
  const timeSelect = document.getElementById("timePref");
  const notesInput = document.getElementById("patientNotes");
  const nameError = document.getElementById("nameError");
  const phoneError = document.getElementById("phoneError");
  const previewEl = document.getElementById("whatsappPreview");
  const formStatus = document.getElementById("formStatus");

  // Pre-select treatment from ?service= query parameter
  if (treatmentSelect) {
    const params = new URLSearchParams(window.location.search);
    const serviceParam = params.get("service");
    if (serviceParam) {
      const match = Array.from(treatmentSelect.options).find(
        (opt) => opt.value.toLowerCase() === serviceParam.toLowerCase()
      );
      if (match) {
        treatmentSelect.value = match.value;
        treatmentSelect.classList.add("is-highlighted");
        window.setTimeout(() => treatmentSelect.classList.remove("is-highlighted"), 1600);
      }
    }
  }

  function buildMessage() {
    if (!nameInput || !phoneInput || !treatmentSelect || !timeSelect) return "";
    const name = nameInput.value.trim() || (currentLang === "ar" ? "[اسمك]" : "[Your name]");
    const phone = phoneInput.value.trim() || (currentLang === "ar" ? "[رقم الموبايل]" : "[Your mobile]");
    const treatment = treatmentSelect.value;
    const timePref = timeSelect.value;
    const notes = notesInput ? notesInput.value.trim() : "";

    const lines = [
      "Hello Casa Dental Clinic (Dr. Hossam Nasr),",
      `Name: ${name}`,
      `Mobile: ${phone}`,
      `Treatment: ${treatment}`,
      `Preferred Time: ${timePref}`,
    ];
    if (notes) lines.push(`Notes: ${notes}`);
    return lines.join("\n");
  }

  function updateWhatsappPreview() {
    if (previewEl) previewEl.textContent = buildMessage();
  }

  if (bookingForm) {
    [nameInput, phoneInput, treatmentSelect, timeSelect, notesInput].forEach((el) => {
      el?.addEventListener("input", () => {
        if (el === nameInput && nameInput.value.trim()) {
          nameInput.setAttribute("aria-invalid", "false");
          if (nameError) nameError.textContent = "";
        }
        if (el === phoneInput && phoneInput.value.trim().length >= 8) {
          phoneInput.setAttribute("aria-invalid", "false");
          if (phoneError) phoneError.textContent = "";
        }
        updateWhatsappPreview();
      });
      el?.addEventListener("change", updateWhatsappPreview);
    });
    updateWhatsappPreview();

    bookingForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const nameVal = nameInput.value.trim();
      const phoneVal = phoneInput.value.trim();
      const digitsOnly = phoneVal.replace(/\D/g, "");
      let firstInvalid = null;

      if (!nameVal) {
        nameInput.setAttribute("aria-invalid", "true");
        if (nameError) {
          nameError.textContent =
            currentLang === "ar"
              ? "اكتب اسمك بالكامل عشان نجهّز رسالة الحجز."
              : "Enter your full name to prepare the appointment message.";
        }
        firstInvalid = firstInvalid || nameInput;
      } else {
        nameInput.setAttribute("aria-invalid", "false");
        if (nameError) nameError.textContent = "";
      }

      if (digitsOnly.length < 10) {
        phoneInput.setAttribute("aria-invalid", "true");
        if (phoneError) {
          phoneError.textContent =
            currentLang === "ar"
              ? "اكتب رقم موبايل صحيح (مثلاً 010xxxxxxxx)."
              : "Enter a valid mobile number with at least 10 digits.";
        }
        firstInvalid = firstInvalid || phoneInput;
      } else {
        phoneInput.setAttribute("aria-invalid", "false");
        if (phoneError) phoneError.textContent = "";
      }

      if (firstInvalid) {
        firstInvalid.focus();
        return;
      }

      const url = `https://wa.me/${WHATSAPP_NUM}?text=${encodeURIComponent(buildMessage())}`;
      window.open(url, "_blank", "noopener,noreferrer");

      if (formStatus) {
        formStatus.textContent =
          currentLang === "ar"
            ? "تم فتح محادثة WhatsApp ببيانات الحجز لرقم 01030020207."
            : "WhatsApp opened with your appointment request for 01030020207.";
      }
    });
  }

  // -------------------------------------------------------------------------
  // 8. Bilingual Dictionary Across All 5 Pages (EN / Egyptian Arabic)
  // -------------------------------------------------------------------------
  const I18N = {
    en: {
      brandSub: "Dr. Hossam Nasr",
      navHome: "Home",
      navTreatments: "Treatments",
      navCases: "Cases & Reels",
      navAbout: "Dr. Hossam Nasr",
      navContact: "Visit & Book",
      navBook: "Book a visit",
      ctaWhatsapp: "Book via WhatsApp",

      heroTitle: "Specialist dentistry in Sheikh Zayed.",
      heroLead:
        "Dr. Hossam Nasr (PhD) at Dunes Mall with 3D imaging and installments.",
      heroPrimaryCta: "Book a consultation",
      heroSecondaryCta: "Watch clinical reels",
      metaDoctorLabel: "Lead consultant",
      metaDoctorVal: "Dr. Hossam Nasr, PhD",
      metaLocationLabel: "Location",
      metaLocationVal: "Dunes Mall, Sheikh Zayed",
      metaPhoneLabel: "Direct line",

      homeTreatTitle: "Five dental disciplines under one roof.",
      homeTreatLead:
        "Every case begins with imaging and written clinical steps. Open any discipline to inspect chair time and booking details.",
      homeTreatAll: "Explore all treatments and financing",
      tabCosmetic: "Cosmetic and Veneers",
      tabImplants: "Dental Implants",
      tabEndo: "Root Canal and Restorative",
      tabOrtho: "Orthodontics",
      tabPrev: "Checkups and Whitening",
      idxCosmeticDesc: "Conservative porcelain veneers, space closure, and daylight shade matching.",
      idxImplantsDesc: "Single-tooth implants and full-arch bite rehabilitation planned with 3D CBCT.",
      idxEndoDesc: "Rotary endodontics under full isolation and ceramic crown coverage.",
      idxOrthoDesc: "Clear aligners and fixed braces sequenced from a digital arch scan.",
      idxPrevDesc: "Ultrasonic scaling, periodontal screening, and low-sensitivity whitening.",
      durCosmetic: "45 to 60 min",
      durImplants: "60 min",
      durEndo: "45 to 75 min",
      durOrtho: "40 min",
      durPrev: "35 to 45 min",

      docTitle: "Dr. Hossam Nasr",
      docBio1:
        "Dentist and Consultant with a PhD in the field. Cases are planned from 3D imaging and written steps before treatment starts.",
      docBio2:
        "Real clinical updates and smile cases reach 2,924 followers across 167 posts on Instagram.",
      cred1Title: "PhD consultation",
      cred1Text: "Direct specialist review for both routine visits and complex multi-stage rehabilitation.",
      cred2Title: "Conservative enamel care",
      cred2Text: "Preserving natural tooth structure wherever sound, avoiding unnecessary preparation.",
      homeAboutCta: "Read Dr. Hossam’s profile",
      docIgLink: "View @casa_dental_clinic on Instagram",

      homeCasesTitle: "Documented smile cases from @casa_dental_clinic.",
      homeCasesLead:
        "Play recent porcelain veneer and full-mouth implant reels directly here, or open the full media archive.",
      homeCasesAll: "View all 6 reels and cases",

      tagCases: "Smile case",
      tagClinic: "Inside the clinic",
      tagFinance: "Financing",
      reel1Title: "Porcelain veneers, before and after",
      reel1Desc: "Closing spaces and refining tooth proportions for an even natural bite.",
      reel2Title: "Dental implants and full rehabilitation",
      reel2Desc: "Restoring bite height and full arch function from implant foundation to final smile.",
      reel3Title: "Flexible installment partners",
      reel3Desc: "Treatment payment plans available through TRU, Halan, Seven, Aman, and Forsa.",
      reel4Title: "Zero-interest plans with Aman",
      reel4Desc: "Spread dental treatment fees across monthly installments with Aman at Sheikh Zayed.",
      reel5Title: "Dr. Hossam Nasr with loupes and veneers",
      reel5Desc: "Magnification-guided cosmetic detailing and natural enamel surface texture.",
      reel6Title: "Casa Dental team in Sheikh Zayed",
      reel6Desc: "Four-handed chairside care using magnification loupes and digital intraoral equipment.",
      reelWatchIg: "Open on Instagram",

      closeTitle: "Flexible installments at Dunes Mall, Sheikh Zayed.",
      closeLead:
        "Monthly payment plans available with TRU, Halan, Seven, Aman zero-interest, and Forsa. Message our desk on WhatsApp to confirm your visit slot.",
      closeBookCta: "Book via WhatsApp",
      closeFinanceCta: "See payment plans",

      // Treatments page
      treatBannerTitle: "Treatments and flexible financing.",
      treatBannerLead:
        "Review clinical steps, chair duration, and installment plans at Dunes Mall.",
      treatJumpFinance: "Jump to installment plans",
      specDurationLabel: "First visit duration",
      specApproachLabel: "Clinical protocol",
      stepsHeading: "What happens at your appointment",
      bookThisTreat: "Book this treatment",
      srvCosmeticTitle: "Cosmetic Dentistry and Veneers",
      srvCosmeticSum: "Conservative porcelain veneers, composite bonding, and shade matching planned around your natural facial proportions.",
      srvCosmeticDur: "45 to 60 minutes",
      srvCosmeticProto: "Digital smile mockup",
      srvCosmeticS1: "Intraoral photographs and full bite assessment",
      srvCosmeticS2: "Trial smile preview before tooth preparation",
      srvCosmeticS3: "Shade selection under clinical daylight",
      srvImplantsTitle: "Dental Implants and Rehabilitation",
      srvImplantsSum: "Single-tooth and full-arch implant restorations planned from 3D CBCT bone measurements for accurate placement and predictable healing.",
      srvImplantsDur: "60 minutes",
      srvImplantsProto: "3D CBCT guided plan",
      srvImplantsS1: "3D bone density and nerve mapping review",
      srvImplantsS2: "Biocompatible titanium placement under local anesthesia",
      srvImplantsS3: "Ceramic crown matched to neighboring teeth",
      srvEndoTitle: "Restorative and Root Canal Care",
      srvEndoSum: "Rotary endodontics and reinforced ceramic restorations focused on stopping pain quickly and saving natural tooth structure.",
      srvEndoDur: "45 to 75 minutes",
      srvEndoProto: "Electronic root locator and rotary",
      srvEndoS1: "Digital X-ray and tooth vitality assessment",
      srvEndoS2: "Canal disinfection under full rubber-dam isolation",
      srvEndoS3: "Reinforced restoration to protect against fracture",
      srvOrthoTitle: "Orthodontics and Clear Aligners",
      srvOrthoSum: "Clear aligner trays and fixed braces sequenced to resolve crowding, gaps, and bite imbalance with scheduled progress visits.",
      srvOrthoDur: "40 minutes",
      srvOrthoProto: "Digital arch scan",
      srvOrthoS1: "Bite analysis and projected movement sequence",
      srvOrthoS2: "Custom aligner trays or bracket placement",
      srvOrthoS3: "Periodic checks and long-term retention plan",
      srvPrevTitle: "Preventive Checkups and Whitening",
      srvPrevSum: "Ultrasonic scaling, gum health evaluation, early cavity detection, and supervised whitening formulated for low sensitivity.",
      srvPrevDur: "35 to 45 minutes",
      srvPrevProto: "Ultrasonic scaling and whitening",
      srvPrevS1: "Full-mouth screening and gum evaluation",
      srvPrevS2: "Ultrasonic tartar removal and enamel polishing",
      srvPrevS3: "In-clinic whitening or take-home trays on request",
      finTitle: "Installment plans with five Egyptian finance partners.",
      finLead: "Monthly payments through TRU, Halan, Seven, Aman zero-interest, and Forsa.",

      // Cases page
      casesBannerTitle: "Clinical cases and reels from Instagram.",
      casesBannerLead: "Six clinical reels from @casa_dental_clinic (2,924 followers, 167 posts).",
      casesFollowIg: "Open @casa_dental_clinic",
      fltAll: "All reels (6)",
      fltCases: "Smile cases",
      fltClinic: "Inside the clinic",
      fltFinance: "Installments",
      casesCloseTitle: "Discuss your own case with Dr. Hossam Nasr.",
      casesCloseLead: "Send your preferred time on WhatsApp and receive an in-person exam and written treatment plan at Dunes Mall.",

      // About page
      aboutTitle: "Dr. Hossam Nasr",
      aboutLead: "Dentist and Consultant (PhD) leading Casa Dental Clinic at Dunes Mall.",
      aboutBody: "Every restorative and cosmetic case starts with 3D imaging, clinical photography, and written treatment steps before touching tooth enamel. Patients review projected outcomes and approve each phase up front.",
      aboutBookCta: "Book with Dr. Hossam",
      aboutCasesCta: "See documented cases",
      stdTitle: "How cases are planned and delivered.",
      stdLead: "Four operating standards followed across routine visits, cosmetic veneers, and full-mouth rehabilitation.",
      std1Title: "PhD-level diagnosis",
      std1Body: "Treatment decisions follow academic protocols backed by 3D CBCT and intraoral imaging.",
      std2Title: "Conservative enamel preservation",
      std2Body: "Minimal-prep porcelain veneers and bonded ceramics protect natural tooth strength for decades.",
      std3Title: "Magnification-guided precision",
      std3Body: "Clinical loupes and full rubber-dam isolation give tighter margins on veneers, fillings, and root canals.",
      std4Title: "Scheduled Dunes Mall appointments",
      std4Body: "Private Sheikh Zayed treatment rooms with mall parking, strict sterilization, and reserved chair times.",
      teamTitle: "Inside the Sheikh Zayed clinic.",
      teamBody1: "Our clinical team works four-handed under bright clinical illumination with intraoral cameras, digital imaging screens, and magnification loupes.",
      teamBody2: "Located inside Dunes Mall, Sheikh Zayed, the clinic welcomes patients by direct WhatsApp booking and shares ongoing case updates with 2,924 followers on Instagram.",
      teamVisitCta: "Get directions & book",

      // Contact page
      contactBannerTitle: "Visit Dunes Mall and book your slot.",
      contactBannerLead: "Book directly via WhatsApp below or call 01030020207.",
      visitTitle: "Visit Casa Dental Clinic",
      visitAddrLabel: "Address",
      visitAddrVal: "Dunes Mall, Sheikh Zayed, Giza",
      visitPhoneLabel: "Phone and WhatsApp",
      visitDocLabel: "Consultant",
      visitDocVal: "Dr. Hossam Nasr, PhD",
      visitFinanceLabel: "Installment partners",
      visitFinanceVal: "TRU, Halan, Seven, Aman, Forsa",
      visitMapsCta: "Open in Google Maps",
      visitCopyCta: "Copy 01030020207",
      igStats: "2,924 followers and 167 posts on Instagram",
      formTitle: "Book directly on WhatsApp.",
      labelName: "Full name",
      labelPhone: "Mobile number",
      labelTreatment: "Treatment area",
      labelTime: "Preferred time",
      labelNotes: "Notes or questions (optional)",
      previewSummary: "Preview WhatsApp message before sending",
      formSubmit: "Open WhatsApp booking (01030020207)",
      formNote: "Opens WhatsApp directly to the clinic desk. No personal data is stored on this website.",
      faqTitle: "Common patient questions.",
      faqLead: "Direct answers before your first visit to Dunes Mall.",
      faq1Q: "What happens during my first consultation?",
      faq1A: "Dr. Hossam Nasr performs an oral exam, reviews digital imaging when required, and shares a written step-by-step plan with clear fees before any treatment starts.",
      faq2Q: "Are monthly installment plans available?",
      faq2A: "Yes. Casa Dental Clinic accepts installment plans through TRU, Halan, Seven, Aman zero-interest, and Forsa. Mention your preferred provider when booking.",
      faq3Q: "Where is Casa Dental Clinic located?",
      faq3A: "Inside Dunes Mall, Sheikh Zayed City, Giza, with direct mall parking for patients.",
      faq4Q: "How quickly are appointments confirmed?",
      faq4A: "Booking messages go straight to the clinic WhatsApp desk on 01030020207 for direct scheduling confirmation.",
    },

    ar: {
      brandSub: "د. حسام نصر",
      navHome: "الرئيسية",
      navTreatments: "التخصصات والتقسيط",
      navCases: "الحالات والـ Reels",
      navAbout: "د. حسام نصر",
      navContact: "العنوان والحجز",
      navBook: "احجز كشفك",
      ctaWhatsapp: "احجز على WhatsApp",

      heroTitle: "رعاية أسنان متخصصة في الشيخ زايد.",
      heroLead:
        "عيادة Casa Dental في Dunes Mall بإشراف د. حسام نصر (استشاري ودكتوراه PhD)، بتصوير رقمي وأنظمة تقسيط مريحة.",
      heroPrimaryCta: "احجز استشارة دلوقتي",
      heroSecondaryCta: "شوف حالات الـ Reels",
      metaDoctorLabel: "استشاري العيادة",
      metaDoctorVal: "د. حسام نصر (PhD)",
      metaLocationLabel: "العنوان",
      metaLocationVal: "Dunes Mall، الشيخ زايد",
      metaPhoneLabel: "التليفون المباشر",

      homeTreatTitle: "خمس تخصصات أسنان في مكان واحد.",
      homeTreatLead:
        "كل حالة بتبدأ بتصوير رقمي وخطة علاج مكتوبة. افتح أي تخصص عشان تشوف مدة الزيارة وتفاصيل الإجراء.",
      homeTreatAll: "تصفح كل التخصصات وأنظمة التقسيط",
      tabCosmetic: "التجميل والـ Veneers",
      tabImplants: "زراعة الأسنان",
      tabEndo: "علاج العصب والحشوات",
      tabOrtho: "تقويم الأسنان",
      tabPrev: "الكشف والتبييض",
      idxCosmeticDesc: "عدسات بورسلين محافظة، قفل الفراغات، وتطابق لون طبيعي تحت إضاءة العيادة.",
      idxImplantsDesc: "زراعة سن واحد أو تأهيل فك كامل بتخطيط ثلاثي الأبعاد 3D CBCT.",
      idxEndoDesc: "علاج جذور بأجهزة الروتاري تحت عزل كامل مع تغطية سيراميك تحمي الضرس.",
      idxOrthoDesc: "تقويم شفاف Clear Aligners أو ثابت بناءً على مسح رقمي للفك.",
      idxPrevDesc: "تنظيف جير Ultrasonic، فحص اللثة، وتبييض آمن بحساسية قليلة.",
      durCosmetic: "45 إلى 60 دقيقة",
      durImplants: "60 دقيقة",
      durEndo: "45 إلى 75 دقيقة",
      durOrtho: "40 دقيقة",
      durPrev: "35 إلى 45 دقيقة",

      docTitle: "د. حسام نصر",
      docBio1:
        "طبيب واستشاري أسنان حاصل على الدكتوراه (PhD). بنخطط كل حالة من أشعة ثلاثية الأبعاد وخطوات واضحة قبل بدء الشغل.",
      docBio2:
        "بنشارك أحدث الحالات والفيديوهات الإكلينيكية مع 2,924 متابع عبر 167 منشور على Instagram.",
      cred1Title: "استشارة بمستوى الدكتوراه",
      cred1Text: "تشخيص مباشر من استشاري للكشف الدوري وللحالات المركبة متعددة المراحل.",
      cred2Title: "طب أسنان محافظ",
      cred2Text: "الحفاظ على بنية السن الطبيعي وتجنب أي برد غير ضروري في المينا.",
      homeAboutCta: "اقرأ عن د. حسام والعيادة",
      docIgLink: "تصفح @casa_dental_clinic على Instagram",

      homeCasesTitle: "حالات موثّقة من @casa_dental_clinic.",
      homeCasesLead:
        "شغّل فيديوهات حالات الـ Veneers والزراعة هنا مباشرة، أو ادخل على الأرشيف الكامل للـ Reels.",
      homeCasesAll: "شوف كل الـ 6 Reels والحالات",

      tagCases: "حالة علاجية",
      tagClinic: "من داخل العيادة",
      tagFinance: "تقسيط",
      reel1Title: "عدسات Veneers — قبل وبعد",
      reel1Desc: "قفل الفراغات وتظبيط أبعاد الأسنان لابتسامة طبيعية متناسقة.",
      reel2Title: "زراعة أسنان وتأهيل فم كامل",
      reel2Desc: "استعادة ارتفاع العضة وشكل الابتسامة من أساس الزراعة لحد التركيبة النهائية.",
      reel3Title: "شركاء التقسيط في العيادة",
      reel3Desc: "خطط تقسيط مريحة متاحة عبر TRU و Halan و Seven و أمان وإنجز و Forsa.",
      reel4Title: "تقسيط بدون فوائد مع أمان",
      reel4Desc: "قسّط تكلفة علاج أسنانك على دفعات شهرية مع أمان في فرع الشيخ زايد.",
      reel5Title: "د. حسام نصر بالتكبير الإكلينيكي وحالات Veneers",
      reel5Desc: "دقة عالية بالـ Dental Loupes وتفاصيل طبيعية لسطح المينا.",
      reel6Title: "فريق Casa Dental في الشيخ زايد",
      reel6Desc: "شغل جماعي منظم داخل غرفة الكشف بأجهزة تصوير رقمية وعدسات تكبير.",
      reelWatchIg: "افتح على Instagram",

      closeTitle: "أنظمة تقسيط مرنة في Dunes Mall بالشيخ زايد.",
      closeLead:
        "تقدر تقسّط علاجك شهرياً مع TRU و Halan و Seven و أمان (0% فوائد) و Forsa. ابعتلنا على WhatsApp لتأكيد ميعادك.",
      closeBookCta: "احجز على WhatsApp",
      closeFinanceCta: "شوف أنظمة التقسيط",

      // Treatments page
      treatBannerTitle: "التخصصات الطبية وأنظمة التقسيط.",
      treatBannerLead:
        "اعرف تفاصيل البروتوكول الإكلينيكي، مدة أول زيارة، والخطوات قبل ما تحجز استشارتك في فرع Dunes Mall.",
      treatJumpFinance: "انزل لأنظمة التقسيط",
      specDurationLabel: "مدة الزيارة الأولى",
      specApproachLabel: "البروتوكول الإكلينيكي",
      stepsHeading: "إيه اللي بيحصل في الميعاد",
      bookThisTreat: "احجز التخصص ده",
      srvCosmeticTitle: "تجميل الأسنان والـ Veneers",
      srvCosmeticSum: "عدسات بورسلين محافظة وحشوات تجميلية بدرجة لون طبيعية متناسقة مع ملامح وشك من غير مبالغة.",
      srvCosmeticDur: "45 إلى 60 دقيقة",
      srvCosmeticProto: "بروفة رقمية للابتسامة",
      srvCosmeticS1: "تصوير فموي كامل وتقييم إطباق الأسنان",
      srvCosmeticS2: "معاينة شكل الابتسامة المقترح قبل أي تحضير",
      srvCosmeticS3: "اختيار درجة اللون والشفافية تحت إضاءة العيادة",
      srvImplantsTitle: "زراعة الأسنان وإعادة التأهيل",
      srvImplantsSum: "زراعة سن واحد أو تأهيل فك كامل بناءً على أشعة 3D CBCT عشان مكان الزرعة يكون دقيق والتعافي أسرع.",
      srvImplantsDur: "60 دقيقة",
      srvImplantsProto: "تخطيط بأشعة 3D CBCT",
      srvImplantsS1: "فحص كثافة العضم ومسار الأعصاب بالأشعة ثلاثية الأبعاد",
      srvImplantsS2: "تركيب زرعات تيتانيوم تحت تخدير موضعي مريح",
      srvImplantsS3: "تركيب تاج سيراميك متطابق مع لون الأسنان المجاورة",
      srvEndoTitle: "الحشوات التجميلية وعلاج العصب",
      srvEndoSum: "علاج جذور بأجهزة الروتاري وتركيبات سيراميك للحفاظ على سنّك الطبيعي وتخفيف الألم من أول زيارة.",
      srvEndoDur: "45 إلى 75 دقيقة",
      srvEndoProto: "جهاز قياس الجذور والروتاري",
      srvEndoS1: "أشعة رقمية دقيقة وتحديد مصدر الألم",
      srvEndoS2: "تنظيف وتعقيم القنوات تحت عزل كامل بالـ Rubber Dam",
      srvEndoS3: "تغطية سيراميك تحمي الضرس من الكسر",
      srvOrthoTitle: "التقويم الشفاف والثابت",
      srvOrthoSum: "تقويم شفاف Clear Aligners أو ثابت لتظبيط تزاحم الأسنان والفراغات وتوازن العضة بمتابعة منتظمة.",
      srvOrthoDur: "40 دقيقة",
      srvOrthoProto: "مسح رقمي للفك",
      srvOrthoS1: "تحليل العضة ورسم خطة حركة الأسنان",
      srvOrthoS2: "تجهيز قوالب التقويم الشفاف أو تركيب البراكيتس",
      srvOrthoS3: "متابعة دورية ومثبت بعد انتهاء التقويم",
      srvPrevTitle: "الكشف الوقائي وتبييض الأسنان",
      srvPrevSum: "تنظيف جير بالموجات فوق الصوتية وفحص اللثة واكتشاف التسوس بدري مع تبييض آمن يقلل الحساسية.",
      srvPrevDur: "35 إلى 45 دقيقة",
      srvPrevProto: "تنظيف Ultrasonic وتبييض آمن",
      srvPrevS1: "فحص شامل للأسنان واللثة",
      srvPrevS2: "إزالة الجير وتلميع السطح بلطف",
      srvPrevS3: "تبييض داخل العيادة أو قوالب منزلية حسب رغبتك",
      finTitle: "خطط تقسيط مع 5 شركات تمويل في مصر.",
      finLead: "قسّط تكلفة الـ Veneers أو الزراعة أو التقويم على دفعات شهرية مع TRU و Halan و Seven و أمان (بدون فوائد) و Forsa.",

      // Cases page
      casesBannerTitle: "الحالات الإكلينيكية والـ Reels من Instagram.",
      casesBannerLead: "لقطات وحالات قبل وبعد حقيقية من @casa_dental_clinic (2,924 متابع و 167 منشور). اضغط Play على أي فيديو عشان تتفرج هنا مباشرة.",
      casesFollowIg: "افتح حساب @casa_dental_clinic",
      fltAll: "كل الفيديوهات (6)",
      fltCases: "حالات تجميل وزراعة",
      fltClinic: "من داخل العيادة",
      fltFinance: "التقسيط",
      casesCloseTitle: "ناقش حالتك مباشرة مع د. حسام نصر.",
      casesCloseLead: "ابعت الوقت المناسب ليك على WhatsApp واحجز كشف شامل وخطة علاج واضحة في فرع Dunes Mall.",

      // About page
      aboutTitle: "د. حسام نصر",
      aboutLead: "طبيب واستشاري أسنان حاصل على الدكتوراه (PhD)، ومؤسس Casa Dental Clinic في Dunes Mall بالشيخ زايد.",
      aboutBody: "كل حالة تجميل أو تركيبات بتبدأ بتصوير رقمي وأشعة ثلاثية الأبعاد وشرح صريح لكل خطوة قبل أي إجراء. المريض بيشوف النتيجة المتوقعة بوضوح ويوافق على كل مرحلة قبل البدء.",
      aboutBookCta: "احجز مع د. حسام",
      aboutCasesCta: "شوف الحالات الموثّقة",
      stdTitle: "إزاي بنخطط وننفّذ كل حالة.",
      stdLead: "أربع قواعد عمل ثابتة في الكشف الدوري والـ Veneers وإعادة تأهيل الفم الكامل.",
      std1Title: "تشخيص بمستوى الدكتوراه",
      std1Body: "قرارات العلاج بتتبني على بروتوكولات علمية وأشعة رقمية مش مجرد تخمين سريع.",
      std2Title: "حفاظ كامل على مينا الأسنان",
      std2Body: "عدسات بورسلين بأقل تحضير ممكن عشان تحافظ على قوة السن الطبيعي سنين طويلة.",
      std3Title: "دقة بعدسات التكبير (Loupes)",
      std3Body: "الشغل بالتكبير الإكلينيكي والعزل الكامل بيدّي حواف أدق في الحشوات والعدسات وعلاج العصب.",
      std4Title: "مواعيد منظمة في Dunes Mall",
      std4Body: "غرف كشف خاصة في الشيخ زايد مع جراج للمول وتعقيم صارم ومواعيد بتحترم وقتك.",
      teamTitle: "من داخل عيادة الشيخ زايد.",
      teamBody1: "فريق العيادة بيشتغل بتنسيق كامل تحت إضاءة إكلينيكية قوية مع كاميرات فموية وشاشات عرض أشعة وعدسات تكبير.",
      teamBody2: "موجودين داخل Dunes Mall بالشيخ زايد، بنستقبل الحجوزات مباشرة على WhatsApp وبنشارك حالاتنا مع 2,924 متابع على Instagram.",
      teamVisitCta: "اعرف العنوان واحجز",

      // Contact page
      contactBannerTitle: "زورنا في Dunes Mall واحجز ميعادك.",
      contactBannerLead: "جهّز رسالة الحجز تحت عشان تتواصل فوراً مع مكتب العيادة على WhatsApp، أو اتصل مباشرة على 01030020207.",
      visitTitle: "زور Casa Dental Clinic",
      visitAddrLabel: "العنوان",
      visitAddrVal: "Dunes Mall، الشيخ زايد، الجيزة",
      visitPhoneLabel: "التليفون و WhatsApp",
      visitDocLabel: "الاستشاري",
      visitDocVal: "د. حسام نصر (PhD)",
      visitFinanceLabel: "شركاء التقسيط",
      visitFinanceVal: "TRU و Halan و Seven و أمان و Forsa",
      visitMapsCta: "افتح على Google Maps",
      visitCopyCta: "انسخ 01030020207",
      igStats: "2,924 متابع و 167 منشور على Instagram",
      formTitle: "احجز مباشرة على WhatsApp.",
      labelName: "الاسم بالكامل",
      labelPhone: "رقم الموبايل",
      labelTreatment: "التخصص المطلوب",
      labelTime: "الوقت المناسب ليك",
      labelNotes: "ملاحظات أو استفسار (اختياري)",
      previewSummary: "عاين رسالة WhatsApp قبل الإرسال",
      formSubmit: "افتح حجز WhatsApp (01030020207)",
      formNote: "الزرار بيفتح محادثة WhatsApp جاهزة ببياناتك مع مكتب العيادة مباشرة من غير حفظ بيانات هنا.",
      faqTitle: "أسئلة شائعة قبل الزيارة.",
      faqLead: "إجابات مباشرة قبل أول زيارة لفرع Dunes Mall.",
      faq1Q: "إيه اللي بيحصل في أول استشارة؟",
      faq1A: "د. حسام نصر بيعمل فحص شامل ويراجع الأشعة الرقمية لو مطلوبة، وبيدّيك خطة علاج مكتوبة بتكلفة واضحة قبل أي خطوة.",
      faq2Q: "هل في أنظمة تقسيط شهرية متاحة؟",
      faq2A: "أيوه، العيادة بتقبل التقسيط مع TRU و Halan و Seven و أمان بدون فوائد و Forsa. اذكر الشركة المناسبة ليك وأنت بتحجز.",
      faq3Q: "فين مكان Casa Dental Clinic بالظبط؟",
      faq3A: "داخل Dunes Mall بمدينة الشيخ زايد في الجيزة، وفيه جراج مباشر للمول.",
      faq4Q: "قد إيه بياخد تأكيد الحجز؟",
      faq4A: "رسالة الحجز بتوصل فوراً لمكتب العيادة على WhatsApp رقم 01030020207 للتنسيق وتأكيد الميعاد مباشرة.",
    },
  };

  const langToggle = document.getElementById("langToggle");

  function applyLang(lang, persist = true) {
    currentLang = lang;
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
    if (langToggle) langToggle.textContent = lang === "ar" ? "EN" : "عربي";

    if (persist) {
      try {
        window.localStorage.setItem(LANG_KEY, lang);
      } catch {
        // Ignore storage restrictions
      }
    }

    const dict = I18N[lang];
    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const key = el.dataset.i18n;
      if (dict[key]) el.textContent = dict[key];
    });

    if (nameError) nameError.textContent = "";
    if (phoneError) phoneError.textContent = "";
    syncHeroButtons();
    updateWhatsappPreview();
  }

  langToggle?.addEventListener("click", () => {
    applyLang(currentLang === "en" ? "ar" : "en", true);
  });

  // Apply persisted language on load
  if (currentLang === "ar") {
    applyLang("ar", false);
  }
})();
