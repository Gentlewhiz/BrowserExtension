const themeBtn = document.getElementById("theme-btn");
const savedTheme = localStorage.getItem("theme");


if (!(themeBtn instanceof HTMLImageElement)) {
  console.error("❌ theme-btn is not an <img>. Please use <img id='theme-btn'>");
}


if (savedTheme) {
  document.documentElement.setAttribute("data-theme", savedTheme);
  themeBtn.src =
    savedTheme === "dark"
      ? "./assets/images/icon-sun.svg"
      : "./assets/images/icon-moon.svg";
} 
else {
  document.documentElement.setAttribute("data-theme", "light");
  themeBtn.src = "./assets/images/icon-moon.svg";
}


themeBtn.addEventListener("click", () => {
  let currentTheme = document.documentElement.getAttribute("data-theme");

  if (currentTheme === "dark") {
    document.documentElement.setAttribute("data-theme", "light");
    themeBtn.src = "./assets/images/icon-moon.svg";
    localStorage.setItem("theme", "light");
  } 
  else {
    document.documentElement.setAttribute("data-theme", "dark");
    themeBtn.src = "./assets/images/icon-sun.svg";
    localStorage.setItem("theme", "dark");
  }
});


const extensionsGrid = document.getElementById('extensions-grid');
const filterBtnsContainer = document.getElementById('filter-btns');
const filterBtns = document.querySelectorAll('.filter-btn');

let extensionsData = [];
let currentFilter = 'all';

async function fetchExtensions() {
  const res = await fetch('data.json');
  let data = await res.json();

  extensionsData = data.map(ext => ({
    ...ext,
    isActive: ext.isActive === true || ext.isActive === "true"
  }));

  applyFilter(currentFilter);
}

function sanitizeId(name) {
  return String(name).replace(/\s+/g, '-').replace(/[^a-zA-Z0-9\-_]/g, '').toLowerCase();
}

function displayExtensions(extensions) {
  extensionsGrid.innerHTML = '';

  if (!extensions.length) {
    extensionsGrid.innerHTML = `<div class="empty">No extensions found</div>`;
    return;
  }

  extensions.forEach(extension => {
    const toggleId = `toggle-${sanitizeId(extension.name)}`;

    const item = document.createElement('div');
    item.classList.add('item');
    item.dataset.name = extension.name;

    item.innerHTML = `
      <div class="top">
        <img src="${extension.logo}" alt="${extension.name}">
        <div class="extension-info">
          <div class="name">${extension.name}</div>
          <div class="description">${extension.description}</div>
        </div>
      </div>
      <div class="bottom">
        <button class="remove-btn" type="button">Remove</button>
        <div class="toggle-switch">
          <input 
            class="toggle-input" 
            id="toggle-${extension.name}" 
            type="checkbox" 
            ${extension.isActive ? "checked" : ""}>
          <label class="toggle-label" for="toggle-${extension.name}"></label>
        </div>
      </div>
    `;
    extensionsGrid.appendChild(item);
  });
}

function applyFilter(filter) {
  currentFilter = filter;

  // Update active class on filter buttons (re-query to be safe)
  document.querySelectorAll('.filter-btn').forEach(btn => {
    btn.classList.toggle('active', btn.id === filter);
  });

  let filteredData;
  switch (filter) {
    case 'active':
      filteredData = extensionsData.filter(ext => ext.isActive);
      break;
    case 'inactive':
      filteredData = extensionsData.filter(ext => !ext.isActive);
      break;
    case 'all':
    default:
      filteredData = extensionsData;
      break;
  }

  displayExtensions(filteredData);
}

// Use event delegation: works even if you click inner elements inside the button
filterBtnsContainer.addEventListener('click', handleFilterClick);
extensionsGrid.addEventListener('click', handleGridClick);
extensionsGrid.addEventListener('change', handleToggle);

function handleFilterClick(e) {
  const btn = e.target.closest('.filter-btn');
  if (!btn || !filterBtnsContainer.contains(btn)) return;
  // debug
  // console.log('filter clicked:', btn.id);
  applyFilter(btn.id);
}

function handleGridClick(e) {
  if (e.target.classList.contains('remove-btn')) {
    const item = e.target.closest('.item');
    const name = item.dataset.name;
    extensionsData = extensionsData.filter(ext => ext.name !== name);
    applyFilter(currentFilter);
  }
}

function handleToggle(e) {
  if (e.target.classList.contains('toggle-input')) {
    const item = e.target.closest('.item');
    const name = item.dataset.name;
    const extension = extensionsData.find(ext => ext.name === name);
    if (extension) {
      extension.isActive = e.target.checked;
      applyFilter(currentFilter); // refresh the displayed list
    }
  }
}

fetchExtensions();
