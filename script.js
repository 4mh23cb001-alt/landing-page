const phoneGrid = document.getElementById("phoneGrid");
const modal = document.getElementById("productModal");
const modalClose = document.getElementById("modalClose");
const modalVisual = document.getElementById("modalVisual");
const modalCategory = document.getElementById("modalCategory");
const modalTitle = document.getElementById("modalTitle");
const modalDescription = document.getElementById("modalDescription");
const modalPrice = document.getElementById("modalPrice");

const formatPrice = (value) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(value);

let products = [];

const renderPhones = () => {
  phoneGrid.innerHTML = products
    .map(
      (product) => `
      <article class="phone-card reveal" data-product-id="${product.id}">
        <div class="phone-visual ${product.visual}">
          <img src="${product.image}" alt="${product.name}" />
        </div>
        <h3>${product.name}</h3>
        <p class="meta">${product.tagline}</p>
        <p class="meta">From ${formatPrice(product.price)}</p>
        <div class="swatches">
          ${product.swatches
            .map(
              (color) =>
                `<span class="swatch" style="background:${color}"></span>`
            )
            .join("")}
        </div>
        <button class="btn-ghost">Buy</button>
      </article>
    `
    )
    .join("");
};

const openModal = (product) => {
  modalVisual.className = `modal-visual ${product.visual}`;
  modalCategory.textContent = product.category;
  modalTitle.textContent = product.name;
  modalDescription.textContent = product.description;
  modalPrice.textContent = `From ${formatPrice(product.price)}`;
  modal.classList.add("show");
  modal.setAttribute("aria-hidden", "false");
};

const closeModal = () => {
  modal.classList.remove("show");
  modal.setAttribute("aria-hidden", "true");
};

phoneGrid.addEventListener("click", (event) => {
  const card = event.target.closest("[data-product-id]");
  if (!card) return;
  const product = products.find((item) => item.id === card.dataset.productId);
  if (product) openModal(product);
});

modalClose.addEventListener("click", closeModal);
modal.addEventListener("click", (event) => {
  if (event.target === modal) closeModal();
});

const fetchProducts = async () => {
  const response = await fetch("/api/products");
  const data = await response.json();
  products = data.products;
  renderPhones();
};

const connectUpdates = () => {
  const source = new EventSource("/events");
  source.addEventListener("products", (event) => {
    const data = JSON.parse(event.data);
    products = data.products;
    renderPhones();
  });
};

fetchProducts().then(connectUpdates);
