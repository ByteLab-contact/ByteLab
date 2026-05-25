// Global memory state for holding layout data reference
let siteData = {
  searchHub: {},
  directoryHeader: {},
  categories: [],
  guides: [],
};
let currentCategory = "all";

// Initialize framework data ingestion
document.addEventListener("DOMContentLoaded", () => {
  fetch("./data.json")
    .then((response) => {
      if (!response.ok) {
        throw new Error(
          "HTTP error network response failed fetching database file",
        );
      }
      return response.json();
    })
    .then((data) => {
      siteData = data;
      renderStaticContent();
      renderCategories();
      renderGuides();
      setupSearchEngine();
    })
    .catch((error) =>
      console.error("Data pipeline error translating content elements:", error),
    );
});

// Render basic static headers across the DOM paths
function renderStaticContent() {
  document.getElementById("search-hub-title").innerText =
    siteData.searchHub.title || "Search Hub";
  document.getElementById("sidebar-search-input").placeholder =
    siteData.searchHub.placeholder || "Search...";
  document.getElementById("suggested-topics-title").innerText =
    siteData.searchHub.suggestedTitle || "Suggested Topics";
  document.getElementById("directory-title").innerText =
    siteData.directoryHeader.title || "Guides";
  document.getElementById("directory-desc").innerText =
    siteData.directoryHeader.description || "";

  // Initial load of 3 to 4 random topics in the sidebar search bar
  renderRandomSuggestions();
}

// Helper utility to select, shuffle, and display 3-4 random guides from the JSON array matrix
function renderRandomSuggestions() {
  const contextContainer = document.getElementById("suggestions-container");
  contextContainer.innerHTML = "";

  if (!siteData.guides || siteData.guides.length === 0) return;

  // Create a shallow copy of the guides array so we don't scramble the master database order
  const shuffledGuides = [...siteData.guides];

  // Fisher-Yates Shuffle Algorithm to securely mix up the entries
  for (let i = shuffledGuides.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffledGuides[i], shuffledGuides[j]] = [
      shuffledGuides[j],
      shuffledGuides[i],
    ];
  }

  // Determine a random pool length between 3 and 4 items
  const randomCount = Math.floor(Math.random() * 2) + 3; // Yields exactly 3 or 4
  const selectedGuides = shuffledGuides.slice(0, randomCount);

  // Build interactive node loops for the random selection
  selectedGuides.forEach((guide) => {
    const btn = document.createElement("button");
    btn.className =
      "w-full text-left bg-gray-50 hover:bg-gray-100/80 border border-gray-200/40 px-4 py-2.5 rounded-lg text-xs text-gray-600 font-medium transition flex items-center justify-between group";

    btn.innerHTML = `
            <div class="truncate pr-2">
                <span class="block font-semibold text-gray-900 truncate group-hover:text-blue-600 transition">${guide.title}</span>
                <span class="block text-[10px] text-gray-400 truncate mt-0.5">${guide.description}</span>
            </div>
            <i class="fa-solid fa-arrow-right text-[10px] text-gray-300 group-hover:text-blue-500 transition shrink-0"></i>
        `;

    btn.addEventListener("click", () => {
      console.log(`Loading random chosen guide selection ID: ${guide.id}`);
      toggleSearchSidebar();
    });

    contextContainer.appendChild(btn);
  });
}

// Translate structural JSON tags to category filter components
function renderCategories() {
  const filterBar = document.getElementById("category-filters");
  filterBar.innerHTML = "";

  if (!siteData.categories) return;

  siteData.categories.forEach((cat) => {
    const button = document.createElement("button");
    button.setAttribute("data-id", cat.id);

    if (cat.id === currentCategory) {
      button.className =
        "text-gray-900 border-b-2 border-gray-900 pb-3 px-1 transition duration-150";
    } else {
      button.className =
        "text-gray-400 hover:text-gray-600 pb-3 px-1 transition duration-150";
    }

    button.innerText = cat.label;

    button.addEventListener("click", () => {
      currentCategory = cat.id;
      updateCategoryTabsStyling();
      renderGuides();
    });

    filterBar.appendChild(button);
  });
}

// Update the active classes on the tabs when clicked
function updateCategoryTabsStyling() {
  const tabs = document.querySelectorAll("#category-filters button");
  tabs.forEach((tab) => {
    const id = tab.getAttribute("data-id");
    if (id === currentCategory) {
      tab.className =
        "text-gray-900 border-b-2 border-gray-900 pb-3 px-1 transition duration-150";
    } else {
      tab.className =
        "text-gray-400 hover:text-gray-600 pb-3 px-1 transition duration-150";
    }
  });
}

// Process loop engine transforming data rows into visual card grids
function renderGuides() {
  const cardGrid = document.getElementById("guides-grid");
  cardGrid.innerHTML = "";

  if (!siteData.guides) return;

  const filteredGuides = siteData.guides.filter((guide) => {
    return currentCategory === "all" || guide.category === currentCategory;
  });

  if (filteredGuides.length === 0) {
    cardGrid.innerHTML = `<p class="text-xs text-gray-400 italic py-4 col-span-full">No tutorials found under this active categorization segment.</p>`;
    return;
  }

  filteredGuides.forEach((guide) => {
    const card = document.createElement("div");
    card.className =
      "bg-white border border-gray-200/60 rounded-xl overflow-hidden hover:border-gray-300 hover:shadow-sm transition group cursor-pointer flex flex-col";

    // Setup image markup with structural error handling boundaries
    let imageElement = "";
    if (guide.thumbnail && guide.thumbnail.trim() !== "") {
      // The onerror line clears the broken image node completely and injects our fallback layout
      imageElement = `<img src="${guide.thumbnail}" alt="${guide.title}" class="w-full h-full object-cover transition duration-300 group-hover:scale-102" onerror="handleImageError(this)">`;
    } else {
      // Default placeholder if no thumbnail is listed in data.json at all
      imageElement = `<div class="w-full h-full bg-gray-100 flex items-center justify-center text-gray-300"><i class="fa-regular fa-image text-2xl"></i></div>`;
    }

    card.innerHTML = `
            <div class="aspect-video w-full bg-gray-100 flex items-center justify-center border-b border-gray-100 overflow-hidden shrink-0">
                ${imageElement}
            </div>
            <div class="p-5 flex-grow flex flex-col justify-between">
                <div>
                    <h2 class="text-base font-semibold text-gray-900 tracking-tight mb-2 group-hover:text-blue-600 transition">
                        ${guide.title}
                    </h2>
                    <p class="text-gray-500 text-xs leading-relaxed line-clamp-3">
                        ${guide.description}
                    </p>
                </div>
            </div>
        `;

    card.addEventListener("click", () => {
      console.log(`Loading detailed view layout for guide ID: ${guide.id}`);
    });

    cardGrid.appendChild(card);
  });
}

// Fallback logic function if an image fails to load or returns a 404
function handleImageError(image) {
  image.onerror = null; // Prevents infinite loops if something goes catastrophic
  const container = image.parentElement;
  if (container) {
    container.innerHTML = `
            <div class="w-full h-full bg-gray-100 flex items-center justify-center text-gray-300 transition duration-300 group-hover:bg-gray-200/50">
                <i class="fa-regular fa-image text-2xl"></i>
            </div>
        `;
  }
}

// Core live client-side string filter logic for the Search Hub sidebar panel
function setupSearchEngine() {
  const searchInput = document.getElementById("sidebar-search-input");

  if (!searchInput) return;

  searchInput.addEventListener("input", (e) => {
    const searchString = e.target.value.toLowerCase().trim();
    const suggestionsContainer = document.getElementById(
      "suggestions-container",
    );
    const topicsTitle = document.getElementById("suggested-topics-title");

    if (searchString === "") {
      topicsTitle.innerText =
        siteData.searchHub.suggestedTitle || "Suggested Topics";
      renderRandomSuggestions();
      return;
    }

    topicsTitle.innerText = "Search Results";

    const matchingGuides = siteData.guides.filter((guide) => {
      return (
        guide.title.toLowerCase().includes(searchString) ||
        guide.description.toLowerCase().includes(searchString)
      );
    });

    suggestionsContainer.innerHTML = "";

    if (matchingGuides.length === 0) {
      suggestionsContainer.innerHTML = `<p class="text-xs text-gray-400 italic py-2 pl-1">No matching guides found.</p>`;
      return;
    }

    matchingGuides.forEach((guide) => {
      const resultBtn = document.createElement("button");
      resultBtn.className =
        "w-full text-left bg-gray-50 hover:bg-gray-100/80 border border-gray-200/40 px-4 py-2.5 rounded-lg text-xs text-gray-600 font-medium transition flex items-center justify-between group";

      resultBtn.innerHTML = `
                <div class="truncate pr-2">
                    <span class="block font-semibold text-gray-900 truncate group-hover:text-blue-600 transition">${guide.title}</span>
                    <span class="block text-[10px] text-gray-400 truncate mt-0.5">${guide.description}</span>
                </div>
                <i class="fa-solid fa-chevron-right text-[10px] text-gray-300 group-hover:text-blue-500 transition shrink-0"></i>
            `;

      resultBtn.addEventListener("click", () => {
        console.log(
          `Navigating from search node to guide ID reference: ${guide.id}`,
        );
        toggleSearchSidebar();
      });

      suggestionsContainer.appendChild(resultBtn);
    });
  });
}

// UI Sidebar Toggle Behavior Handling Actions
function toggleSearchSidebar() {
  const sidebar = document.getElementById("search-sidebar");
  const backdrop = document.getElementById("sidebar-backdrop");
  const inputField = document.getElementById("sidebar-search-input");
  const body = document.body;

  if (sidebar.classList.contains("translate-x-full")) {
    if (inputField.value.trim() === "") {
      renderRandomSuggestions();
    }

    sidebar.classList.remove("translate-x-full");
    backdrop.classList.remove("opacity-0", "pointer-events-none");
    backdrop.classList.add("opacity-100");
    body.classList.add("overflow-hidden");
    setTimeout(() => inputField.focus(), 200);
  } else {
    sidebar.classList.add("translate-x-full");
    backdrop.classList.remove("opacity-100");
    backdrop.classList.add("opacity-0", "pointer-events-none");
    body.classList.remove("overflow-hidden");
  }
}
