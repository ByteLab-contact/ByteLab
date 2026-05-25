// Local state cache layer array for storing retrieved JSON dataset objects
let allDownloads = [];

// 1. Fetch data arrays directly from your local downloads.json asset module
async function initDownloadsArchive() {
  const container = document.getElementById("downloads-container");

  try {
    const response = await fetch("downloads.json");
    if (!response.ok)
      throw new Error("Could not parse file schema configuration arrays");

    allDownloads = await response.json();

    // Perform baseline layout paint using collected array items
    renderDownloadCards(allDownloads);
    setupSearchListeners();
  } catch (error) {
    console.error("ByteLab System Engine Error:", error);
    if (container) {
      container.innerHTML = `
        <div class="text-center py-8 text-xs font-medium text-gray-400 border border-dashed border-gray-200 rounded-xl bg-white">
          <i class="fa-solid fa-triangle-exclamation text-amber-500 mb-2 text-sm block"></i>
          Failed to process resource archive components metadata elements.
        </div>`;
    }
  }
}

// 2. Map data items into interface markup structures safely
function renderDownloadCards(items) {
  const container = document.getElementById("downloads-container");
  if (!container) return;

  if (items.length === 0) {
    container.innerHTML = `
      <div class="text-center py-12 text-xs text-gray-400 bg-white border border-gray-100 rounded-xl">
        No archive resources discovered matching target query parameters.
      </div>`;
    return;
  }

  container.innerHTML = items
    .map(
      (item) => `
    <div class="bg-white border border-gray-200/60 rounded-xl p-4 sm:p-5 hover:border-gray-300 transition flex flex-col sm:flex-row sm:items-center justify-between gap-4 group">
      <div class="flex items-start space-x-3.5">
        <div class="w-9 h-9 rounded-lg bg-gray-50 flex items-center justify-center text-gray-400 group-hover:bg-blue-50 group-hover:text-blue-600 transition shrink-0 mt-0.5">
          <i class="${getFileIcon(item.category)} text-sm"></i>
        </div>
        <div>
          <div class="flex flex-wrap items-center gap-2 mb-0.5">
            <h3 class="text-sm font-semibold text-gray-900">${item.title}</h3>
            <span class="px-2 py-0.5 bg-gray-100 text-gray-500 text-[10px] font-medium rounded-md uppercase tracking-wider">${item.version || "v1.0"}</span>
          </div>
          <p class="text-xs text-gray-500 leading-relaxed max-w-xl">${item.description}</p>
          <div class="flex items-center space-x-3 mt-1.5 text-[10px] text-gray-400 font-medium">
            <span><i class="fa-solid fa-database mr-1"></i>${item.size || "N/A"}</span>
            <span>•</span>
            <span><i class="fa-solid fa-clock-rotate-left mr-1"></i>${item.date || "Recent"}</span>
          </div>
        </div>
      </div>
      <a href="${item.downloadUrl || "#"}" target="_blank" rel="noopener noreferrer" class="inline-flex items-center justify-center bg-gray-50 hover:bg-gray-900 text-gray-700 hover:text-white text-xs font-semibold px-4 py-2.5 rounded-lg transition shrink-0 border border-gray-200/60 hover:border-900 shadow-xs">
        Get File
        <i class="fa-solid fa-arrow-up-right-from-square ml-1.5 text-[10px]"></i>
      </a>
    </div>
  `,
    )
    .join("");
}

// 3. Attach matching operational search handler to page elements
function setupSearchListeners() {
  const mainSearch = document.getElementById("main-file-search");

  if (mainSearch) {
    mainSearch.addEventListener("input", function (event) {
      const query = event.target.value.toLowerCase().trim();

      const filtered = allDownloads.filter((file) => {
        return (
          file.title?.toLowerCase().includes(query) ||
          file.description?.toLowerCase().includes(query) ||
          file.category?.toLowerCase().includes(query)
        );
      });

      renderDownloadCards(filtered);
    });
  }
}

// Map helper icons against structural document category classifications
function getFileIcon(category) {
  const mapping = {
    script: "fa-solid fa-code",
    tool: "fa-solid fa-screwdriver-wrench",
    adb: "fa-solid fa-terminal",
    zip: "fa-solid fa-file-zipper",
    apk: "fa-solid fa-android",
  };
  return mapping[category?.toLowerCase()] || "fa-solid fa-file-binary";
}

// Initialize setup parameters upon complete structure load triggers
document.addEventListener("DOMContentLoaded", initDownloadsArchive);
