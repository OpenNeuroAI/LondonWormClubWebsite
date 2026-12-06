/* London Worm Club — static site behaviour and shared data rendering. */

const committee = [
  { name: "Anna Gavrilova", affiliation: "UCL", photo: "./assets/committee/Anna Gavrilova.PNG" },
  { name: "Padraig Gleeson", affiliation: "UCL", photo: "./assets/committee/Padraig Gleeson.png" },
  { name: "Om Patange", affiliation: "UCL", photo: "./assets/committee/Om Patange.png" },
  { name: "Julia Riedl", affiliation: "MRC LMS", photo: "./assets/committee/Julia Riedl.jpg" },
  { name: "Samuel Rigg", affiliation: "UCL", photo: "./assets/committee/Samuel Rigg.jpg" },
  { name: "Hiba Daghar", affiliation: "UCL", photo: "./assets/committee/hiba.JPG" },
];

const pastCommittee = [
  { name: "Mar Ferrando Marco", affiliation: "Imperial College" },
  { name: "Arantza Barrios", affiliation: "UCL" },
  { name: "Andre Brown", affiliation: "Imperial College / MRC LMS" },
  { name: "Matan-Elle Cohen", affiliation: "UCL" },
];

const initials = (name) =>
  name
    .split(/[\s-]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => (part[0] || "").toUpperCase())
    .join("");

function renderCommittee() {
  const grid = document.querySelector("[data-committee]");
  if (grid) {
    grid.innerHTML = committee
      .map(
        (person) => `
        <div class="surface-card person">
          ${person.photo
            ? `<img class="initials person-photo" src="${person.photo}" alt="${person.name}" width="96" height="96" />`
            : `<span class="initials" aria-hidden="true">${initials(person.name)}</span>`}
          <div class="who">
            <p class="name">${person.name}</p>
            <p class="aff">${person.affiliation}</p>
          </div>
        </div>`,
      )
      .join("");
  }

  const past = document.querySelector("[data-past-committee]");
  if (past) {
    past.innerHTML = pastCommittee
      .map((p) => `<li><span class="n">${p.name}</span> — ${p.affiliation}</li>`)
      .join("");
  }
}

function setupNav() {
  const toggle = document.querySelector("[data-nav-toggle]");
  const menu = document.getElementById("mobile-nav");
  if (!toggle || !menu) return;

  toggle.addEventListener("click", () => {
    const open = menu.classList.toggle("open");
    toggle.setAttribute("aria-expanded", String(open));
    toggle.innerHTML = open
      ? '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true" style="width:1.25rem;height:1.25rem"><path d="M18 6 6 18M6 6l12 12" /></svg>'
      : '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true" style="width:1.25rem;height:1.25rem"><path d="M4 6h16M4 12h16M4 18h16" /></svg>';
  });

  menu.querySelectorAll("a").forEach((link) =>
    link.addEventListener("click", () => {
      menu.classList.remove("open");
      toggle.setAttribute("aria-expanded", "false");
    }),
  );
}

function markActiveNav() {
  const file = window.location.pathname.split("/").pop() || "index.html";
  const links = [...document.querySelectorAll(".nav-desktop a, .nav-mobile a")];
  const setActive = (href, current) => {
    links.forEach((link) => {
      const active = link.getAttribute("href") === href;
      link.classList.toggle("active", active);
      if (active) link.setAttribute("aria-current", current);
      else link.removeAttribute("aria-current");
    });
  };

  if (file === "index.html") {
    const sectionLinks = [
      { href: "./index.html#about-section", section: document.getElementById("about-section") },
      { href: "./index.html#get-involved", section: document.getElementById("get-involved") },
    ].filter(({ section }) => section);

    const updateActiveSection = () => {
      const header = document.querySelector(".site-header");
      const marker = (header?.offsetHeight || 0) + 24;
      const activeSection = sectionLinks.find(({ section }) => {
        const bounds = section.getBoundingClientRect();
        return bounds.top <= marker && bounds.bottom > marker;
      });
      setActive(activeSection?.href || "", "location");
    };

    window.addEventListener("scroll", updateActiveSection, { passive: true });
    window.addEventListener("resize", updateActiveSection);
    updateActiveSection();
    return;
  }

  const currentLink = links.find((link) => {
    const href = link.getAttribute("href") || "";
    return !href.includes("#") && href.endsWith(file);
  });
  if (currentLink) setActive(currentLink.getAttribute("href"), "page");
}

function setupCollapsibles() {
  document.querySelectorAll("[data-collapsible]").forEach((trigger) => {
    const target = document.getElementById(trigger.getAttribute("aria-controls"));
    if (!target) return;
    trigger.addEventListener("click", () => {
      const open = trigger.getAttribute("aria-expanded") === "true";
      trigger.setAttribute("aria-expanded", String(!open));
      target.hidden = open;
    });
  });
}

function setupPhotoLightbox() {
  const gallery = document.querySelector(".meeting-photo-options");
  if (!gallery) return;

  const photos = [...gallery.querySelectorAll(".photo-option-grid-strip img")];
  if (!photos.length) return;

  const dialog = document.createElement("dialog");
  dialog.className = "photo-lightbox";
  dialog.setAttribute("aria-label", "Expanded meeting photo");
  dialog.innerHTML = `
    <div class="photo-lightbox-content">
      <button class="photo-lightbox-close" type="button" aria-label="Close photo viewer" data-lightbox-close>×</button>
      <button class="photo-lightbox-nav photo-lightbox-prev" type="button" aria-label="Previous photo" data-lightbox-prev>‹</button>
      <figure>
        <img class="photo-lightbox-image" alt="" />
        <figcaption class="photo-lightbox-caption"></figcaption>
      </figure>
      <button class="photo-lightbox-nav photo-lightbox-next" type="button" aria-label="Next photo" data-lightbox-next>›</button>
      <p class="photo-lightbox-count" aria-live="polite"></p>
    </div>`;
  document.body.append(dialog);

  const lightboxImage = dialog.querySelector(".photo-lightbox-image");
  const caption = dialog.querySelector(".photo-lightbox-caption");
  const count = dialog.querySelector(".photo-lightbox-count");
  const closeButton = dialog.querySelector(".photo-lightbox-close");
  let activeIndex = 0;
  let lastTrigger = null;

  const updatePhoto = () => {
    const photo = photos[activeIndex];
    lightboxImage.src = photo.currentSrc || photo.src;
    lightboxImage.alt = photo.alt;
    caption.textContent = photo.alt;
    count.textContent = `${activeIndex + 1} of ${photos.length}`;
  };

  const openPhoto = (index, trigger) => {
    activeIndex = index;
    lastTrigger = trigger;
    updatePhoto();
    dialog.showModal();
    closeButton.focus();
  };

  const closePhoto = () => {
    dialog.close();
    lastTrigger?.focus();
  };

  photos.forEach((photo, index) => {
    photo.tabIndex = 0;
    photo.setAttribute("role", "button");
    photo.setAttribute("aria-label", `Enlarge photo ${index + 1}`);
    photo.addEventListener("click", () => openPhoto(index, photo));
    photo.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        openPhoto(index, photo);
      }
    });
  });

  dialog.querySelector("[data-lightbox-prev]").addEventListener("click", () => {
    activeIndex = (activeIndex - 1 + photos.length) % photos.length;
    updatePhoto();
  });
  dialog.querySelector("[data-lightbox-next]").addEventListener("click", () => {
    activeIndex = (activeIndex + 1) % photos.length;
    updatePhoto();
  });
  dialog.querySelectorAll("[data-lightbox-close]").forEach((element) => {
    element.addEventListener("click", closePhoto);
  });
  dialog.addEventListener("keydown", (event) => {
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      activeIndex = (activeIndex - 1 + photos.length) % photos.length;
      updatePhoto();
    }
    if (event.key === "ArrowRight") {
      event.preventDefault();
      activeIndex = (activeIndex + 1) % photos.length;
      updatePhoto();
    }
  });
}

renderCommittee();
setupNav();
markActiveNav();
setupCollapsibles();
setupPhotoLightbox();
