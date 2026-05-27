// main.js
async function loadContent(event, section) {
  if (event) event.preventDefault();

  try {
    const response = await fetch('content.json');
    const data = await response.json();
    const item = data[section];

    const container = document.getElementById('mainContent');

    if (!item) {
      container.innerHTML = `<h2>Not Found</h2><p>No content available for '${section}'</p>`;
      return;
    }

    let html = '';
    if (item.title) html += `<h2>${item.title}</h2>`;
    if (item.description) html += `<p>${item.description}</p>`;

    // Main body content to populate mainContent container
    if (item.body && typeof item.body === 'string') {
      html += item.body;
    }
    document.getElementById('mainContent').innerHTML = html;

    // Optional content list
    if (item.content && Array.isArray(item.content)) {
      html += '<ul>' + item.content.map(c => `<li>${c}</li>`).join('') + '</ul>';
    }

    container.innerHTML = html;
  } catch (error) {
    console.error('Error loading content:', error);
    document.getElementById('mainContent').innerHTML = `<p>Error loading content.</p>`;
  }
}
async function loadContentFromJSON(pageId) {
  try {
    const response = await fetch('content.json');
    const data = await response.json();

    const page = data.pages.find(p => p.id === pageId);
    if (page) {
      const htmlResponse = await fetch(page.filepath);
      const html = await htmlResponse.text();
      document.querySelector(page.target).innerHTML = html;
    } else {
      console.error('Page not found in content.json');
    }
  } catch (error) {
    console.error('Error loading content:', error);
  }
}
document.addEventListener('DOMContentLoaded', () => {
  document.querySelectorAll('[data-page-id]').forEach(link => {
    link.addEventListener('click', event => {
      event.preventDefault();
      const pageId = event.currentTarget.getAttribute('data-page-id');
      loadContentFromJSON(pageId);
    });
  });
});
function populateRightMenu(assetClassKey) {
    // Get the menu structure for the selected asset class
    const menuItems = contentData.rightMenu[assetClassKey];
    const rightMenuDiv = document.getElementById('right-menu');
    rightMenuDiv.innerHTML = ""; // Clear existing links

    if (!menuItems) {
        rightMenuDiv.innerHTML = "<div>No menu available for this class.</div>";
        return;
    }
}