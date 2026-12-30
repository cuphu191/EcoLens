document.addEventListener("DOMContentLoaded", () => {
  const STORAGE_KEY = "ecolens_articles";
  const elements = {
    grid: document.getElementById("articlesGrid"),
    search: document.getElementById("articleSearch"),
    category: document.getElementById("articleCategory"),
    form: document.getElementById("articleForm"),
    formBox: document.getElementById("articleFormBox"),
    empty: document.getElementById("articleEmpty"),
    openButton: document.getElementById("openArticleForm"),
    closeButton: document.getElementById("closeArticleForm"),
    cancelButton: document.getElementById("cancelArticle"),
    author: document.getElementById("articleAuthor"),
    title: document.getElementById("articleTitle"),
    categoryInput: document.getElementById("articleCategoryInput"),
    content: document.getElementById("articleContent"),
    myGrid: document.getElementById("myArticlesGrid"),
    myEmpty: document.getElementById("myArticlesEmpty")
  };

  const missing = Object.entries(elements).filter(([, value]) => !value).map(([key]) => key);
  if (missing.length) { console.error("Articles: Missing HTML elements:", missing); return; }

  const starterArticles = [
    {
      id: "ecolens-starter-plastic", author: "EcoLens Team", category: "Recycling",
      title: "Cara Mendaur Ulang Botol Plastik dengan Benar",
      content: "Botol plastik sebaiknya dikosongkan terlebih dahulu. Bilas jika masih ada sisa minuman, lalu keringkan. Pisahkan botol dari sampah organik dan material lain. Jika memungkinkan, lepaskan bagian yang terbuat dari material berbeda seperti tutup atau label sesuai aturan bank sampah tujuan. Setelah itu, setorkan ke bank sampah atau fasilitas yang menerima jenis plastik tersebut. Tidak semua jenis plastik diterima oleh setiap fasilitas, jadi periksa ketentuannya terlebih dahulu.",
      createdAt: 1767000000000, ownerId: null, isSeed: true
    },
    {
      id: "ecolens-starter-paper", author: "EcoLens Team", category: "Recycling",
      title: "Mempersiapkan Kertas dan Kardus untuk Daur Ulang",
      content: "Pastikan kertas dan kardus dalam keadaan kering, bersih, serta tidak tercampur sisa makanan atau minyak. Lepaskan plastik pembungkus, lakban berlebihan, dan bagian lain yang bukan kertas bila memungkinkan. Lipat kardus agar tidak memakan banyak tempat, kemudian ikat atau susun dengan rapi. Kertas yang basah atau sangat kotor mungkin tidak dapat diproses, sehingga ikuti panduan fasilitas daur ulang setempat.",
      createdAt: 1767000000001, ownerId: null, isSeed: true
    },
    {
      id: "ecolens-starter-glass", author: "EcoLens Team", category: "Waste Management",
      title: "Langkah Aman Memilah Sampah Kaca",
      content: "Pisahkan botol dan wadah kaca dari sampah lain. Kosongkan isinya dan bilas bila diperlukan. Jangan mencampur kaca pecah secara sembarangan; bungkus dengan bahan yang kuat dan beri tanda agar tidak melukai petugas. Jenis kaca tertentu seperti kaca tahan panas, cermin, keramik, atau kaca jendela belum tentu diterima bersama botol kaca biasa. Hubungi fasilitas tujuan untuk memastikan jenis kaca yang dapat diterima.",
      createdAt: 1767000000002, ownerId: null, isSeed: true
    },
    {
      id: "ecolens-starter-organic", author: "EcoLens Team", category: "Sustainability",
      title: "Mengolah Sisa Makanan Menjadi Kompos",
      content: "Pisahkan sisa buah dan sayur dari plastik, logam, serta material anorganik. Potong bahan menjadi bagian lebih kecil agar proses penguraian lebih mudah. Campurkan bahan hijau yang lembap dengan bahan cokelat yang kering seperti daun kering atau potongan kardus tanpa lapisan. Jaga kelembapan dan sirkulasi udara, lalu aduk secara berkala. Hindari memasukkan daging, produk susu, atau minyak ke komposter rumahan sederhana kecuali sistem yang digunakan memang dirancang untuk menerimanya.",
      createdAt: 1767000000003, ownerId: null, isSeed: true
    }
  ];

  function getArticles() {
    try {
      const data = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
      if (!Array.isArray(data)) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(starterArticles));
        return [...starterArticles];
      }
      return data;
    } catch (error) {
      console.error("Cannot read articles:", error);
      return [...starterArticles];
    }
  }
  function saveArticles(articles) {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(articles)); return true; }
    catch (error) { console.error("Cannot save articles:", error); alert("Artikel gagal disimpan. Browser mungkin memblokir penyimpanan."); return false; }
  }
  function currentUser() { return window.EcoLensAuth?.getCurrentUser() || null; }
  function formatDate(timestamp) {
    const date = new Date(timestamp);
    return Number.isNaN(date.getTime()) ? "" : date.toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" });
  }
  function openForm() {
    const user = window.EcoLensAuth?.requireLogin();
    if (!user) return;
    elements.author.value = user.name;
    elements.formBox.hidden = false;
    elements.formBox.scrollIntoView({ behavior: "smooth", block: "start" });
    elements.title.focus();
  }
  function closeForm() { elements.formBox.hidden = true; elements.form.reset(); }
  elements.openButton.addEventListener("click", openForm);
  elements.closeButton.addEventListener("click", closeForm);
  elements.cancelButton.addEventListener("click", closeForm);

  function createArticleCard(article, myArticles = false) {
    const card = document.createElement("article");
    card.className = "articleCard";
    const category = document.createElement("span");
    category.className = "articleCategoryLabel";
    category.textContent = article.category;
    const title = document.createElement("h3");
    title.textContent = article.title;
    const content = document.createElement("p");
    content.className = "articleExcerpt";
    content.textContent = article.content;

  const needsReadMore = article.content.length > 220;

  let readMoreButton = null;

  if (needsReadMore) {
    content.classList.add("articleExcerptCollapsed");

    readMoreButton = document.createElement("button");
    readMoreButton.type = "button";
    readMoreButton.className = "readMoreButton";
    readMoreButton.textContent = "Read more";

    readMoreButton.addEventListener("click", () => {
      const overlay = document.createElement("div");
      overlay.className = "articleModalOverlay";

      const modal = document.createElement("div");
      modal.className = "articleModal";

      const modalHeader = document.createElement("div");
      modalHeader.className = "articleModalHeader";

      const modalTitle = document.createElement("h2");
      modalTitle.textContent = article.title;


      const modalContent = document.createElement("p");
      modalContent.className = "articleModalContent";
      modalContent.textContent = article.content;

      const cancelButton = document.createElement("button");
      cancelButton.type = "button";
      cancelButton.className = "articleModalCancel";
      cancelButton.textContent = "Cancel";

      function closeModal() {
        overlay.remove();
        document.removeEventListener("keydown", handleEscape);
      }

      function handleEscape(event) {
        if (event.key === "Escape") closeModal();
      }

      cancelButton.addEventListener("click", closeModal);

      overlay.addEventListener("click", (event) => {
        if (event.target === overlay) closeModal();
      });

      modalHeader.append(modalTitle);
      modal.append(modalHeader, modalContent, cancelButton);
      overlay.appendChild(modal);
      document.body.appendChild(overlay);

      document.addEventListener("keydown", handleEscape);
    });
  }
      const meta = document.createElement("div");
      meta.className = "articleMeta";
      const author = document.createElement("span");
      author.textContent = `By ${article.author}`;
      const date = document.createElement("time");
      date.textContent = formatDate(article.createdAt);
      meta.append(author, date);
      card.append(category, title, content, meta);
      if (readMoreButton) card.append(readMoreButton);

      const user = currentUser();
      const isOwner = !!user && !!article.ownerId && article.ownerId === user.id;
      if (isOwner) {
        const ownerNote = document.createElement("p");
        ownerNote.className = "articleOwnerNote";
        ownerNote.textContent = "Artikel milik akun kamu";
        card.append(ownerNote);
        const deleteButton = document.createElement("button");
        deleteButton.type = "button";
        deleteButton.className = "deleteArticle";
        deleteButton.textContent = "Delete";
        deleteButton.setAttribute("aria-label", `Delete article: ${article.title}`);
        deleteButton.addEventListener("click", () => deleteArticle(article.id));
        card.append(deleteButton);
      }
      return card;
    }

  function renderArticles() {
    const articles = getArticles();
    const query = elements.search.value.trim().toLowerCase();
    const selectedCategory = elements.category.value;
    const filtered = articles.filter(article => {
      const searchable = [article.title, article.content, article.author, article.category].join(" ").toLowerCase();
      return searchable.includes(query) && (selectedCategory === "all" || article.category === selectedCategory);
    }).sort((a, b) => b.createdAt - a.createdAt);
    elements.grid.replaceChildren();
    elements.empty.hidden = filtered.length > 0;
    elements.empty.textContent = articles.length === 0 ? "Belum ada artikel. Jadilah yang pertama membagikan artikel!": "Artikel tidak ditemukan. Coba kata kunci atau kategori lain.";
    filtered.forEach(article => elements.grid.appendChild(createArticleCard(article)));
    renderMyArticles();
  }

  function renderMyArticles() {
    const user = currentUser();
    elements.myGrid.replaceChildren();
    if (!user) {
      elements.myEmpty.hidden = false;
      elements.myEmpty.textContent = "Login untuk melihat artikel milikmu.";
      return;
    }
    const mine = getArticles().filter(article => article.ownerId === user.id).sort((a, b) => b.createdAt - a.createdAt);
    elements.myEmpty.hidden = mine.length > 0;
    elements.myEmpty.textContent = "Kamu belum membuat artikel. Tekan Write an Article untuk mulai menulis.";
    mine.forEach(article => elements.myGrid.appendChild(createArticleCard(article, true)));
  }

  elements.search.addEventListener("input", renderArticles);
  elements.category.addEventListener("change", renderArticles);

  elements.form.addEventListener("submit", event => {
    event.preventDefault();
    const user = window.EcoLensAuth?.requireLogin();
    if (!user) return;
    const article = {
      id: window.crypto?.randomUUID ? window.crypto.randomUUID() : `${Date.now()}-${Math.random()}`,
      author: user.name, ownerId: user.id,
      title: elements.title.value.trim(),
      category: elements.categoryInput.value,
      content: elements.content.value.trim(),
      createdAt: Date.now()
    };
    if (!article.title || !article.category || !article.content) { alert("Lengkapi semua bagian artikel."); return; }
    const articles = getArticles();
    articles.push(article);
    if (saveArticles(articles)) {
      closeForm();
      elements.search.value = "";
      elements.category.value = "all";
      renderArticles();
      alert("Artikel berhasil dipublikasikan!");
    }
  });

  function deleteArticle(id) {
    const user = currentUser();
    if (!user) { window.EcoLensAuth?.requireLogin(); return; }
    const articles = getArticles();
    const target = articles.find(article => article.id === id);
    if (!target || !target.ownerId || target.ownerId !== user.id) {
      alert("Kamu hanya dapat menghapus artikel yang dibuat oleh akunmu sendiri.");
      return;
    }
    if (!confirm("Yakin ingin menghapus artikel ini?")) return;
    if (saveArticles(articles.filter(article => article.id !== id))) renderArticles();
  }

  document.addEventListener("ecolens-auth-changed", () => {
    closeForm();
    renderArticles();
  });
  renderArticles();
  console.log("EcoLens Articles initialized successfully!");
});
