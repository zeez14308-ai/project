/* =========================================
   SPORTS STORE — UNIFIED JAVASCRIPT
   Supports: login.html, index.html, admin.html
   ========================================= */

(function () {
  "use strict";

  const STORE_SUPABASE_URL = "https://xsxowedwdimpdtvjwgvu.supabase.co";
  const STORE_SUPABASE_KEY = "sb_publishable_HDMlCd018PO7uefziH9EQQ_-1KWkoaf";

  // Edit this list anytime to change or add admin dropdown categories
  const ADMIN_CATEGORIES = [
    "Cricket",
    "Football",
    "Badminton",
    "Gym & Fitness",
    "Footwear",
    "Accessories"
  ];

  function esc(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  let toastTimer = null;
  function showToast(msg, isError = false) {
    const t = document.getElementById("toast");
    if (!t) return;
    t.textContent = msg;
    t.className = "toast show" + (isError ? " error" : "");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      t.className = "toast";
    }, 3400);
  }

  /* =========================================
     1. LOGIN PAGE (login.html)
     ========================================= */
  function initLoginPage() {
    const sb = window.supabase.createClient(STORE_SUPABASE_URL, STORE_SUPABASE_KEY);
    let currentMode = "login";

    (async function checkExistingSession() {
      try {
        const { data: userData, error: userErr } = await sb.auth.getUser();
        if (userErr || !userData?.user) return;

        const { data: dbRows, error: dbErr } = await sb
          .from("users")
          .select("id")
          .ilike("email", userData.user.email)
          .limit(1);

        if (!dbErr && dbRows && dbRows.length > 0) {
          window.location.replace("index.html");
        } else {
          await sb.auth.signOut({ scope: "local" });
        }
      } catch (err) {
        console.error(err);
      }
    })();

    function showStatus(message, type) {
      const el = document.getElementById("status-msg");
      if (!el) return;
      el.textContent = message;
      el.className = "status-msg " + type;
    }

    function clearStatus() {
      const el = document.getElementById("status-msg");
      if (!el) return;
      el.textContent = "";
      el.className = "status-msg";
    }

    window.switchMode = function (mode) {
      currentMode = mode;
      const isRegister = mode === "register";

      document.getElementById("tab-login").classList.toggle("active", !isRegister);
      document.getElementById("tab-register").classList.toggle("active", isRegister);
      document.getElementById("name-group").classList.toggle("hidden", !isRegister);
      document.getElementById("full-name").required = isRegister;
      document.getElementById("password").autocomplete = isRegister ? "new-password" : "current-password";
      document.getElementById("submit-btn").textContent = isRegister ? "Create Account" : "Sign In";
      clearStatus();
    };

    window.togglePassword = function () {
      const input = document.getElementById("password");
      const btn = document.getElementById("toggle-pass-btn");
      const showing = input.type === "text";
      input.type = showing ? "password" : "text";
      btn.textContent = showing ? "Show" : "Hide";
    };

    function generateSalt(byteLength = 16) {
      const bytes = new Uint8Array(byteLength);
      if (window.crypto && window.crypto.getRandomValues) {
        window.crypto.getRandomValues(bytes);
      } else {
        for (let i = 0; i < byteLength; i++) {
          bytes[i] = Math.floor(Math.random() * 256);
        }
      }
      return Array.from(bytes)
        .map((b) => b.toString(16).padStart(2, "0"))
        .join("");
    }

    function sha256Fallback(str) {
      const utf8 = unescape(encodeURIComponent(str));
      function rightRotate(value, amount) {
        return (value >>> amount) | (value << (32 - amount));
      }
      const maxWord = Math.pow(2, 32);
      const words = [];
      const asciiBitLength = utf8.length * 8;
      const hashInit = [];
      const k = [];
      let primeCounter = 0;
      const isComposite = {};

      for (let candidate = 2; primeCounter < 64; candidate++) {
        if (!isComposite[candidate]) {
          for (let i = 0; i < 313; i += candidate) isComposite[i] = candidate;
          hashInit[primeCounter] = (Math.pow(candidate, 0.5) * maxWord) | 0;
          k[primeCounter++] = (Math.pow(candidate, 1 / 3) * maxWord) | 0;
        }
      }

      const h = hashInit.slice(0, 8);
      let padded = utf8 + "\x80";
      while ((padded.length % 64) - 56) padded += "\x00";
      for (let i = 0; i < padded.length; i++) {
        words[i >> 2] |= padded.charCodeAt(i) << (((3 - i) % 4) * 8);
      }
      words[words.length] = (asciiBitLength / maxWord) | 0;
      words[words.length] = asciiBitLength;

      for (let j = 0; j < words.length; ) {
        const w = words.slice(j, (j += 16));
        const oldH = h.slice(0);
        for (let i = 0; i < 64; i++) {
          const w15 = w[i - 15], w2 = w[i - 2];
          const a = h[0], e = h[4];
          const temp1 =
            h[7] +
            (rightRotate(e, 6) ^ rightRotate(e, 11) ^ rightRotate(e, 25)) +
            ((e & h[5]) ^ (~e & h[6])) +
            k[i] +
            (w[i] =
              i < 16
                ? w[i]
                : (w[i - 16] +
                    (rightRotate(w15, 7) ^ rightRotate(w15, 18) ^ (w15 >>> 3)) +
                    w[i - 7] +
                    (rightRotate(w2, 17) ^ rightRotate(w2, 19) ^ (w2 >>> 10))) |
                  0);
          const temp2 =
            (rightRotate(a, 2) ^ rightRotate(a, 13) ^ rightRotate(a, 22)) +
            ((a & h[1]) ^ (a & h[2]) ^ (h[1] & h[2]));
          h.unshift((temp1 + temp2) | 0);
          h[4] = (h[4] + temp1) | 0;
          h.pop();
        }
        for (let i = 0; i < 8; i++) h[i] = (h[i] + oldH[i]) | 0;
      }

      let result = "";
      for (let i = 0; i < 8; i++) {
        for (let j = 3; j >= 0; j--) {
          const b = (h[i] >> (j * 8)) & 255;
          result += (b < 16 ? "0" : "") + b.toString(16);
        }
      }
      return result;
    }

    async function hashWithSalt(password) {
      const salt = generateSalt(16);
      const saltedInput = `${salt}:${password}`;
      let hashHex;

      if (window.crypto && window.crypto.subtle) {
        const data = new TextEncoder().encode(saltedInput);
        const buf = await window.crypto.subtle.digest("SHA-256", data);
        hashHex = Array.from(new Uint8Array(buf))
          .map((b) => b.toString(16).padStart(2, "0"))
          .join("");
      } else {
        hashHex = sha256Fallback(saltedInput);
      }

      return `${salt}:${hashHex}`;
    }

    const authForm = document.getElementById("auth-form");
    if (authForm) {
      authForm.addEventListener("submit", async (e) => {
        e.preventDefault();
        clearStatus();

        const btn = document.getElementById("submit-btn");
        const email = document.getElementById("email").value.trim().toLowerCase();
        const password = document.getElementById("password").value;
        const fullName = document.getElementById("full-name").value.trim();

        btn.disabled = true;
        btn.textContent = currentMode === "register" ? "Creating Account..." : "Signing In...";

        try {
          if (currentMode === "register") {
            if (!fullName) throw new Error("Please enter your full name.");

            const { data, error } = await sb.auth.signUp({
              email,
              password,
              options: { data: { full_name: fullName } }
            });

            if (error) throw error;

            const userId = data?.user?.id;
            if (userId) {
              const saltedPasswordHash = await hashWithSalt(password);
              const { error: dbError } = await sb.from("users").upsert(
                {
                  id: userId,
                  full_name: fullName,
                  email,
                  password_hash: saltedPasswordHash
                },
                { onConflict: "email" }
              );
              if (dbError) console.error("Users table sync warning:", dbError.message);
            }

            if (data?.session) {
              showStatus("Account created! Redirecting to store...", "success");
              setTimeout(() => window.location.replace("index.html"), 700);
            } else {
              showStatus("Account created. Please sign in to continue.", "success");
              window.switchMode("login");
            }
          } else {
            const { data, error } = await sb.auth.signInWithPassword({ email, password });
            if (error) throw error;

            if (data?.session) {
              showStatus("Sign in successful! Redirecting...", "success");
              setTimeout(() => window.location.replace("index.html"), 500);
            }
          }
        } catch (err) {
          showStatus(err.message || "Authentication failed.", "error");
        } finally {
          btn.disabled = false;
          btn.textContent = currentMode === "register" ? "Create Account" : "Sign In";
        }
      });
    }
  }

  /* =========================================
     2. STOREFRONT PAGE (index.html)
     ========================================= */
  function initStorePage() {
    const sb = window.supabase.createClient(STORE_SUPABASE_URL, STORE_SUPABASE_KEY);

    let currentUser = null;
    let allProducts = [];
    let selectedCategory = "ALL";
    let cart = JSON.parse(localStorage.getItem("sports_store_cart") || "[]");
    let ordersPollTimer = null;
    let lastKnownStatuses = {};
    let isLoggingOut = false;

    function addrStorageKey() {
      return `sports_store_addr_${currentUser?.email || "guest"}`;
    }

    async function forceLogout(reason = "", immediate = false) {
      if (isLoggingOut) return;
      isLoggingOut = true;
      clearInterval(ordersPollTimer);

      try {
        await sb.auth.signOut({ scope: "local" });
      } catch (e) {
        Object.keys(localStorage).forEach((k) => {
          if (k.startsWith("sb-")) localStorage.removeItem(k);
        });
      }

      if (immediate || !reason) {
        window.location.replace("login.html");
      } else {
        window.closeCheckoutModal();
        window.closeOrdersModal();
        window.toggleCart(false);
        showToast(reason, true);
        setTimeout(() => window.location.replace("login.html"), 1400);
      }
    }

    async function verifyAccountExists(showReason = true, immediateRedirect = false) {
      try {
        const { data: userData, error: userErr } = await sb.auth.getUser();

        if (userErr) {
          if (/failed to fetch|network/i.test(userErr.message || "")) {
            return { ok: false, networkError: true };
          }
          await forceLogout(
            showReason ? "Account deleted or session expired. Signing out..." : "",
            immediateRedirect
          );
          return { ok: false, deleted: true };
        }

        if (!userData?.user) {
          await forceLogout(
            showReason ? "Account not found. Signing out..." : "",
            immediateRedirect
          );
          return { ok: false, deleted: true };
        }

        const { data: dbRows, error: dbErr } = await sb
          .from("users")
          .select("id")
          .ilike("email", userData.user.email)
          .limit(1);

        if (!dbErr && (!dbRows || dbRows.length === 0)) {
          await forceLogout(
            showReason ? "Account no longer exists. Signing out..." : "",
            immediateRedirect
          );
          return { ok: false, deleted: true };
        }

        currentUser = userData.user;
        return { ok: true, user: userData.user };
      } catch (err) {
        return { ok: false, networkError: true };
      }
    }

    window.signOut = async function () {
      await forceLogout("", true);
    };

    function startRealtimeSync() {
      sb.channel("store-live-updates")
        .on("postgres_changes", { event: "*", schema: "public", table: "orders" }, (payload) => {
          const row = payload.new || payload.old;
          if (row && currentUser && row.user_email === currentUser.email) {
            if (payload.eventType === "UPDATE" && payload.new?.status) {
              showToast(`Order #${payload.new.id} updated: ${payload.new.status}`);
            }
            if (document.getElementById("orders-modal").classList.contains("open")) {
              fetchAndRenderOrders(false);
            }
          }
        })
        .on("postgres_changes", { event: "*", schema: "public", table: "products" }, () => {
          loadProducts();
        })
        .on("postgres_changes", { event: "DELETE", schema: "public", table: "users" }, () => {
          verifyAccountExists(true, false);
        })
        .subscribe();

      const onResume = async () => {
        if (!currentUser || isLoggingOut) return;
        const check = await verifyAccountExists(true, false);
        if (!check.ok) return;
        loadProducts();
        syncOrderStatusesSilently(true);
        if (document.getElementById("orders-modal").classList.contains("open")) {
          fetchAndRenderOrders(false);
        }
      };

      window.addEventListener("focus", onResume);
      document.addEventListener("visibilitychange", () => {
        if (!document.hidden) onResume();
      });

      setInterval(() => {
        if (!document.hidden && currentUser && !isLoggingOut) {
          syncOrderStatusesSilently(true);
        }
      }, 5000);
    }

    async function syncOrderStatusesSilently(notify) {
      if (!currentUser) return;
      const { data } = await sb
        .from("orders")
        .select("id, status")
        .eq("user_email", currentUser.email);

      if (!data) return;
      let changed = false;

      data.forEach((o) => {
        if (notify && lastKnownStatuses[o.id] && lastKnownStatuses[o.id] !== o.status) {
          showToast(`Order #${o.id} status changed to ${o.status}`);
          changed = true;
        }
        lastKnownStatuses[o.id] = o.status;
      });

      if (changed && document.getElementById("orders-modal").classList.contains("open")) {
        fetchAndRenderOrders(false);
      }
    }

    async function loadProducts() {
      const { data, error } = await sb
        .from("products")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) {
        document.getElementById("product-grid").innerHTML =
          `<div class="empty-state">Failed to load products: ${esc(error.message)}</div>`;
        return;
      }

      allProducts = data || [];
      buildCategoryFilters();
      window.renderProducts();
    }

    function buildCategoryFilters() {
      const cats = [...new Set(allProducts.map((p) => p.category).filter(Boolean))];
      const container = document.getElementById("category-filters");
      container.innerHTML = `<button class="cat-btn ${selectedCategory === "ALL" ? "active" : ""}" onclick="filterCategory('ALL', this)">All</button>`;
      cats.forEach((cat) => {
        const btn = document.createElement("button");
        btn.className = "cat-btn" + (selectedCategory === cat ? " active" : "");
        btn.textContent = cat;
        btn.onclick = () => window.filterCategory(cat, btn);
        container.appendChild(btn);
      });
    }

    window.filterCategory = function (cat, el) {
      selectedCategory = cat;
      document.querySelectorAll(".cat-btn").forEach((b) => b.classList.remove("active"));
      el.classList.add("active");
      window.renderProducts();
    };

    window.renderProducts = function () {
      const grid = document.getElementById("product-grid");
      const q = document.getElementById("search-input").value.trim().toLowerCase();

      const filtered = allProducts.filter((p) => {
        const matchCat = selectedCategory === "ALL" || p.category === selectedCategory;
        const matchQuery =
          !q ||
          p.name.toLowerCase().includes(q) ||
          (p.category && p.category.toLowerCase().includes(q));
        return matchCat && matchQuery;
      });

      if (!filtered.length) {
        grid.innerHTML = `<div class="empty-state">No products found</div>`;
        return;
      }

      grid.innerHTML = filtered
        .map(
          (p) => `
          <div class="card">
            <div class="card-img-wrap">
              <img src="${esc(p.image_url)}" alt="${esc(p.name)}" loading="lazy" />
            </div>
            <div class="card-body">
              <div class="card-cat">${esc(p.category || "Gear")}</div>
              <div class="card-title">${esc(p.name)}</div>
              <div class="card-footer">
                <div class="price">₹${Number(p.price).toLocaleString("en-IN")}</div>
                <button class="btn btn-primary" onclick="addToCart(${p.id})">Add to Cart</button>
              </div>
            </div>
          </div>`
        )
        .join("");
    };

    function saveCart() {
      localStorage.setItem("sports_store_cart", JSON.stringify(cart));
      updateCartUI();
    }

    window.addToCart = function (productId) {
      const product = allProducts.find((p) => p.id === productId);
      if (!product) return;

      const existing = cart.find((item) => item.id === productId);
      if (existing) {
        existing.qty += 1;
      } else {
        cart.push({ id: product.id, name: product.name, price: Number(product.price), qty: 1 });
      }
      saveCart();
      showToast("Added to cart");
    };

    window.changeQty = function (productId, delta) {
      const item = cart.find((i) => i.id === productId);
      if (!item) return;
      item.qty += delta;
      if (item.qty <= 0) {
        cart = cart.filter((i) => i.id !== productId);
      }
      saveCart();
    };

    function updateCartUI() {
      const count = cart.reduce((sum, i) => sum + i.qty, 0);
      const total = cart.reduce((sum, i) => sum + i.price * i.qty, 0);

      document.getElementById("cart-count").textContent = count;
      document.getElementById("cart-total").textContent = "₹" + total.toLocaleString("en-IN");

      const list = document.getElementById("cart-items");
      if (!cart.length) {
        list.innerHTML = `<div class="empty-state">Your cart is empty</div>`;
        return;
      }

      list.innerHTML = cart
        .map(
          (i) => `
          <div class="cart-item">
            <div class="cart-item-info">
              <h4>${esc(i.name)}</h4>
              <span>₹${i.price.toLocaleString("en-IN")} × ${i.qty}</span>
            </div>
            <div class="qty-controls">
              <button class="qty-btn" onclick="changeQty(${i.id}, -1)">-</button>
              <span>${i.qty}</span>
              <button class="qty-btn" onclick="changeQty(${i.id}, 1)">+</button>
            </div>
          </div>`
        )
        .join("");
    }

    window.toggleCart = function (open) {
      document.getElementById("cart-backdrop").classList.toggle("open", open);
      document.getElementById("cart-drawer").classList.toggle("open", open);
    };

    window.openCheckoutModal = function () {
      if (!cart.length) {
        showToast("Your cart is empty");
        return;
      }

      const count = cart.reduce((sum, i) => sum + i.qty, 0);
      const total = cart.reduce((sum, i) => sum + i.price * i.qty, 0);
      document.getElementById("checkout-item-count").textContent = `${count} item${count > 1 ? "s" : ""}`;
      document.getElementById("checkout-total").textContent = "₹" + total.toLocaleString("en-IN");

      const savedRaw = localStorage.getItem(addrStorageKey());
      const note = document.getElementById("saved-addr-note");

      if (savedRaw) {
        try {
          const saved = JSON.parse(savedRaw);
          document.getElementById("addr-name").value = saved.name || currentUser.user_metadata?.full_name || "";
          document.getElementById("addr-phone").value = saved.phone || "";
          document.getElementById("addr-street").value = saved.street || "";
          document.getElementById("addr-city").value = saved.city || "";
          document.getElementById("addr-pin").value = saved.pin || "";
          note.classList.add("show");
        } catch {
          note.classList.remove("show");
        }
      } else {
        document.getElementById("addr-name").value = currentUser.user_metadata?.full_name || "";
        document.getElementById("addr-phone").value = "";
        document.getElementById("addr-street").value = "";
        document.getElementById("addr-city").value = "";
        document.getElementById("addr-pin").value = "";
        note.classList.remove("show");
      }

      window.toggleCart(false);
      document.getElementById("checkout-modal").classList.add("open");
    };

    window.closeCheckoutModal = function () {
      document.getElementById("checkout-modal").classList.remove("open");
    };

    const checkoutForm = document.getElementById("checkout-form");
    if (checkoutForm) {
      checkoutForm.addEventListener("submit", async (e) => {
        e.preventDefault();
        if (!cart.length) return;

        const btn = document.getElementById("confirm-order-btn");
        btn.disabled = true;
        btn.textContent = "Verifying Account...";

        const accountCheck = await verifyAccountExists(true, false);
        if (!accountCheck.ok) {
          if (accountCheck.networkError) {
            showToast("Network error. Please try again.", true);
            btn.disabled = false;
            btn.textContent = "Confirm & Place Order";
          }
          return;
        }

        const name = document.getElementById("addr-name").value.trim();
        const phone = document.getElementById("addr-phone").value.trim();
        const street = document.getElementById("addr-street").value.trim();
        const city = document.getElementById("addr-city").value.trim();
        const pin = document.getElementById("addr-pin").value.trim();
        const fullAddress = `${street}, ${city} - ${pin}`;

        localStorage.setItem(
          addrStorageKey(),
          JSON.stringify({ name, phone, street, city, pin })
        );

        btn.textContent = "Placing Order...";

        try {
          const itemsSummary = cart.map((i) => `${i.name} (x${i.qty})`).join(", ");
          const total = cart.reduce((sum, i) => sum + i.price * i.qty, 0);

          let { error } = await sb.from("orders").insert({
            user_email: currentUser.email,
            customer_name: name,
            customer_phone: phone,
            shipping_address: fullAddress,
            items: itemsSummary,
            total_price: total,
            status: "Pending"
          });

          if (error && /column/i.test(error.message)) {
            const fallbackItems = `${itemsSummary} || DELIVERY: ${name} | ${phone} | ${fullAddress}`;
            const retry = await sb.from("orders").insert({
              user_email: currentUser.email,
              items: fallbackItems,
              total_price: total,
              status: "Pending"
            });
            error = retry.error;
          }

          if (error) throw error;

          cart = [];
          saveCart();
          window.closeCheckoutModal();
          showToast("Order placed successfully!");
          syncOrderStatusesSilently(false);
        } catch (err) {
          showToast("Order failed: " + (err.message || "Error"), true);
        } finally {
          btn.disabled = false;
          btn.textContent = "Confirm & Place Order";
        }
      });
    }

    function parseOrderDisplay(o) {
      let itemsText = o.items || "";
      let addrText = "";

      if (o.shipping_address || o.customer_phone || o.customer_name) {
        addrText = [o.customer_name, o.customer_phone, o.shipping_address].filter(Boolean).join(" • ");
      } else if (itemsText.includes(" || DELIVERY: ")) {
        const parts = itemsText.split(" || DELIVERY: ");
        itemsText = parts[0];
        addrText = parts[1] || "";
      }
      return { itemsText, addrText };
    }

    async function fetchAndRenderOrders(showLoader = true) {
      const list = document.getElementById("orders-list");
      if (showLoader) {
        list.innerHTML = `<div class="empty-state">Loading orders...</div>`;
      }

      const { data, error } = await sb
        .from("orders")
        .select("*")
        .eq("user_email", currentUser.email)
        .order("created_at", { ascending: false });

      if (error) {
        list.innerHTML = `<div class="empty-state">${esc(error.message)}</div>`;
        return;
      }

      if (!data || !data.length) {
        list.innerHTML = `<div class="empty-state">No orders yet</div>`;
        return;
      }

      data.forEach((o) => (lastKnownStatuses[o.id] = o.status));

      list.innerHTML = data
        .map((o) => {
          const { itemsText, addrText } = parseOrderDisplay(o);
          return `
            <div class="order-card">
              <div class="order-top">
                <span>Order #${o.id}</span>
                <span class="status-pill ${esc(o.status)}">${esc(o.status)}</span>
              </div>
              <div class="order-items">${esc(itemsText)}</div>
              ${addrText ? `<div class="order-address">Delivery: ${esc(addrText)}</div>` : ""}
              <div class="order-total">Total: ₹${Number(o.total_price).toLocaleString("en-IN")}</div>
            </div>`;
        })
        .join("");
    }

    window.openOrdersModal = async function () {
      const check = await verifyAccountExists(true, false);
      if (!check.ok) return;

      document.getElementById("orders-modal").classList.add("open");
      await fetchAndRenderOrders(true);
      clearInterval(ordersPollTimer);
      ordersPollTimer = setInterval(() => fetchAndRenderOrders(false), 3500);
    };

    window.closeOrdersModal = function () {
      document.getElementById("orders-modal").classList.remove("open");
      clearInterval(ordersPollTimer);
    };

    sb.auth.onAuthStateChange((event, session) => {
      if (!session && !isLoggingOut) {
        window.location.replace("login.html");
      }
    });

    (async function bootStore() {
      const check = await verifyAccountExists(false, true);
      if (!check.ok) {
        window.location.replace("login.html");
        return;
      }

      const name = currentUser.user_metadata?.full_name || currentUser.email;
      document.getElementById("user-display").textContent = name;
      document.getElementById("auth-guard").style.display = "none";

      updateCartUI();
      await loadProducts();
      await syncOrderStatusesSilently(false);
      startRealtimeSync();
    })();
  }

  /* =========================================
     3. ADMIN DASHBOARD PAGE (admin.html)
     ========================================= */
  function initAdminPage() {
    let sb = null;
    let cachedProducts = [];
    let realtimeChannel = null;

    function fillCategoryDropdown(selectId, selectedValue = "") {
      const sel = document.getElementById(selectId);
      if (!sel) return;
      const list = [...ADMIN_CATEGORIES];
      if (selectedValue && !list.includes(selectedValue)) {
        list.unshift(selectedValue);
      }

      sel.innerHTML =
        `<option value="" disabled ${!selectedValue ? "selected" : ""}>Select Category</option>` +
        list
          .map(
            (cat) =>
              `<option value="${esc(cat)}" ${cat === selectedValue ? "selected" : ""}>${esc(cat)}</option>`
          )
          .join("");
    }

    function getConfig() {
      return {
        url: localStorage.getItem("sp_supabase_url") || "",
        key: localStorage.getItem("sp_supabase_key") || "",
        imgbb: localStorage.getItem("sp_imgbb_key") || ""
      };
    }

    function initSupabase() {
      const cfg = getConfig();
      if (!cfg.url || !cfg.key) {
        sb = null;
        window.openSettings();
        return false;
      }
      sb = window.supabase.createClient(cfg.url, cfg.key);
      setupAdminRealtime();
      return true;
    }

    function setupAdminRealtime() {
      if (!sb) return;
      if (realtimeChannel) sb.removeChannel(realtimeChannel);

      realtimeChannel = sb
        .channel("admin-live")
        .on("postgres_changes", { event: "*", schema: "public", table: "orders" }, (payload) => {
          loadOrders();
          if (payload.eventType === "INSERT") {
            showToast(`New Order #${payload.new.id} received!`);
          }
        })
        .on("postgres_changes", { event: "*", schema: "public", table: "users" }, () => {
          loadUsers();
        })
        .subscribe();
    }

    window.switchTab = function (name, el) {
      document.querySelectorAll(".tab-btn").forEach((b) => b.classList.remove("active"));
      document.querySelectorAll(".section").forEach((s) => s.classList.remove("active"));
      el.classList.add("active");
      document.getElementById("sec-" + name).classList.add("active");
    };

    window.openSettings = function () {
      const cfg = getConfig();
      document.getElementById("cfg-url").value = cfg.url;
      document.getElementById("cfg-key").value = cfg.key;
      document.getElementById("cfg-imgbb").value = cfg.imgbb;
      document.getElementById("settings-modal").classList.add("open");
    };

    window.closeSettings = function () {
      document.getElementById("settings-modal").classList.remove("open");
    };

    window.saveSettings = function () {
      const url = document.getElementById("cfg-url").value.trim();
      const key = document.getElementById("cfg-key").value.trim();
      const imgbb = document.getElementById("cfg-imgbb").value.trim();

      if (!url || !key) {
        showToast("Supabase URL and Key are required", true);
        return;
      }

      localStorage.setItem("sp_supabase_url", url);
      localStorage.setItem("sp_supabase_key", key);
      localStorage.setItem("sp_imgbb_key", imgbb);
      window.closeSettings();
      if (initSupabase()) {
        window.refreshAll();
        showToast("API keys saved");
      }
    };

    window.deleteSettings = function () {
      if (!confirm("Delete saved API keys?")) return;
      localStorage.removeItem("sp_supabase_url");
      localStorage.removeItem("sp_supabase_key");
      localStorage.removeItem("sp_imgbb_key");
      sb = null;
      window.openSettings();
      showToast("Saved keys deleted");
    };

    function compressToWebP(file) {
      return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = (e) => {
          const img = new Image();
          img.onload = () => {
            const canvas = document.createElement("canvas");
            const maxDim = 900;
            let w = img.width;
            let h = img.height;
            if (w > maxDim || h > maxDim) {
              if (w > h) {
                h = (h * maxDim) / w;
                w = maxDim;
              } else {
                w = (w * maxDim) / h;
                h = maxDim;
              }
            }
            canvas.width = w;
            canvas.height = h;
            canvas.getContext("2d").drawImage(img, 0, 0, w, h);
            const dataUrl = canvas.toDataURL("image/webp", 0.8);
            resolve(dataUrl.split(",")[1]);
          };
          img.onerror = reject;
          img.src = e.target.result;
        };
        reader.onerror = reject;
        reader.readAsDataURL(file);
      });
    }

    async function uploadToImgBB(file) {
      const cfg = getConfig();
      if (!cfg.imgbb) throw new Error("ImgBB API Key is missing in API Settings");

      const base64 = await compressToWebP(file);
      const formData = new FormData();
      formData.append("image", base64);

      const res = await fetch(`https://api.imgbb.com/1/upload?key=${cfg.imgbb}`, {
        method: "POST",
        body: formData
      });
      const json = await res.json();
      if (!json.success) throw new Error(json.error?.message || "ImgBB upload failed");
      return json.data.url;
    }

    const productForm = document.getElementById("product-form");
    if (productForm) {
      productForm.addEventListener("submit", async (e) => {
        e.preventDefault();
        if (!sb) return window.openSettings();

        const btn = document.getElementById("add-prod-btn");
        const name = document.getElementById("p-name").value.trim();
        const category = document.getElementById("p-category").value;
        const price = Number(document.getElementById("p-price").value);
        const file = document.getElementById("p-image").files[0];

        if (!category) return showToast("Please select a category", true);
        if (!file) return showToast("Please select an image", true);

        btn.disabled = true;
        btn.textContent = "Uploading...";

        try {
          const imageUrl = await uploadToImgBB(file);
          const { error } = await sb.from("products").insert({
            name,
            category,
            price,
            image_url: imageUrl
          });
          if (error) throw error;

          e.target.reset();
          fillCategoryDropdown("p-category");
          showToast("Product added");
          await loadProducts();
        } catch (err) {
          showToast(err.message || "Failed to add product", true);
        } finally {
          btn.disabled = false;
          btn.textContent = "Upload & Add Product";
        }
      });
    }

    async function loadProducts() {
      if (!sb) return;
      const grid = document.getElementById("products-grid");
      const { data, error } = await sb
        .from("products")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) {
        grid.innerHTML = `<div class="empty">${esc(error.message)}</div>`;
        return;
      }

      cachedProducts = data || [];
      document.getElementById("count-products").textContent = cachedProducts.length;
      if (!cachedProducts.length) {
        grid.innerHTML = `<div class="empty">No products added yet</div>`;
        return;
      }

      grid.innerHTML = cachedProducts
        .map(
          (p) => `
          <div class="card">
            <img src="${esc(p.image_url)}" alt="${esc(p.name)}" loading="lazy" />
            <div class="card-body">
              <div class="card-meta">${esc(p.category)}</div>
              <div class="card-title">${esc(p.name)}</div>
              <div class="card-price">₹${Number(p.price).toLocaleString("en-IN")}</div>
              <div class="card-actions">
                <span class="card-meta">ID #${p.id}</span>
                <div class="action-btns">
                  <button class="btn" onclick="openEditModal(${p.id})">Edit</button>
                  <button class="btn btn-danger" onclick="deleteProduct(${p.id})">Delete</button>
                </div>
              </div>
            </div>
          </div>`
        )
        .join("");
    }

    window.openEditModal = function (id) {
      const p = cachedProducts.find((item) => item.id === id);
      if (!p) return;
      document.getElementById("edit-id").value = p.id;
      document.getElementById("edit-old-image").value = p.image_url;
      document.getElementById("edit-name").value = p.name;
      fillCategoryDropdown("edit-category", p.category);
      document.getElementById("edit-price").value = p.price;
      document.getElementById("edit-image").value = "";
      document.getElementById("edit-modal").classList.add("open");
    };

    window.closeEditModal = function () {
      document.getElementById("edit-modal").classList.remove("open");
    };

    const editForm = document.getElementById("edit-product-form");
    if (editForm) {
      editForm.addEventListener("submit", async (e) => {
        e.preventDefault();
        if (!sb) return window.openSettings();

        const btn = document.getElementById("save-edit-btn");
        const id = Number(document.getElementById("edit-id").value);
        const name = document.getElementById("edit-name").value.trim();
        const category = document.getElementById("edit-category").value;
        const price = Number(document.getElementById("edit-price").value);
        const newFile = document.getElementById("edit-image").files[0];
        let imageUrl = document.getElementById("edit-old-image").value;

        btn.disabled = true;
        btn.textContent = "Saving...";

        try {
          if (newFile) {
            imageUrl = await uploadToImgBB(newFile);
          }

          const { error } = await sb
            .from("products")
            .update({ name, category, price, image_url: imageUrl })
            .eq("id", id);

          if (error) throw error;

          window.closeEditModal();
          showToast("Product updated");
          await loadProducts();
        } catch (err) {
          showToast(err.message || "Update failed", true);
        } finally {
          btn.disabled = false;
          btn.textContent = "Save Changes";
        }
      });
    }

    window.deleteProduct = async function (id) {
      if (!confirm("Delete this product?")) return;
      const { error } = await sb.from("products").delete().eq("id", id);
      if (error) return showToast(error.message, true);
      showToast("Product deleted");
      loadProducts();
    };

    function parseAdminOrder(o) {
      let itemsText = o.items || "";
      let name = o.customer_name || "";
      let phone = o.customer_phone || "";
      let address = o.shipping_address || "";

      if (!address && itemsText.includes(" || DELIVERY: ")) {
        const parts = itemsText.split(" || DELIVERY: ");
        itemsText = parts[0];
        const info = (parts[1] || "").split(" | ");
        name = info[0] || "";
        phone = info[1] || "";
        address = info[2] || "";
      }

      return { itemsText, name, phone, address };
    }

    async function loadOrders() {
      if (!sb) return;
      const list = document.getElementById("orders-list");
      const { data, error } = await sb
        .from("orders")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) {
        list.innerHTML = `<div class="empty">${esc(error.message)}</div>`;
        return;
      }

      document.getElementById("count-orders").textContent = data.length;
      if (!data.length) {
        list.innerHTML = `<div class="empty">No orders yet</div>`;
        return;
      }

      list.innerHTML = data
        .map((o) => {
          const { itemsText, name, phone, address } = parseAdminOrder(o);
          const hasDelivery = name || phone || address;
          return `
            <div class="order-card">
              <div class="order-info">
                <h4>Order #${o.id} — ${esc(o.user_email)}</h4>
                <p><strong>Items:</strong> ${esc(itemsText)}</p>
                ${
                  hasDelivery
                    ? `<div class="order-address-box">
                         <span>Delivery Address</span>
                         ${name ? `<strong>${esc(name)}</strong>` : ""}${phone ? ` • ${esc(phone)}` : ""}<br/>
                         ${esc(address)}
                       </div>`
                    : ""
                }
                <p><strong>Total: ₹${Number(o.total_price).toLocaleString("en-IN")}</strong></p>
              </div>
              <div class="order-controls">
                <select onchange="updateOrderStatus(${o.id}, this.value)">
                  ${["Pending", "Shipped", "Delivered", "Cancelled"]
                    .map((s) => `<option value="${s}" ${o.status === s ? "selected" : ""}>${s}</option>`)
                    .join("")}
                </select>
                <button class="btn btn-danger" onclick="deleteOrder(${o.id})">Delete</button>
              </div>
            </div>`;
        })
        .join("");
    }

    window.updateOrderStatus = async function (id, status) {
      const { error } = await sb.from("orders").update({ status }).eq("id", id);
      if (error) return showToast(error.message, true);
      showToast(`Order #${id} marked as ${status}`);
    };

    window.deleteOrder = async function (id) {
      if (!confirm("Delete this order?")) return;
      const { error } = await sb.from("orders").delete().eq("id", id);
      if (error) return showToast(error.message, true);
      showToast("Order deleted");
      loadOrders();
    };

    function splitSaltAndHash(raw) {
      if (!raw) return { salt: "None", hash: "-" };
      if (raw.includes(":")) {
        const [salt, hash] = raw.split(":");
        return { salt, hash };
      }
      return { salt: "Legacy (No Salt)", hash: raw };
    }

    async function loadUsers() {
      if (!sb) return;
      const grid = document.getElementById("users-grid");
      const { data, error } = await sb
        .from("users")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) {
        grid.innerHTML = `<div class="empty">${esc(error.message)}</div>`;
        return;
      }

      document.getElementById("count-users").textContent = data.length;
      if (!data.length) {
        grid.innerHTML = `<div class="empty">No registered users yet</div>`;
        return;
      }

      grid.innerHTML = data
        .map((u) => {
          const { salt, hash } = splitSaltAndHash(u.password_hash);
          return `
            <div class="user-card">
              <div class="card-meta">Joined ${new Date(u.created_at).toLocaleDateString()}</div>
              <div class="user-name">${esc(u.full_name)}</div>
              <div class="user-email">${esc(u.email)}</div>
              <div class="crypto-label">Salt (Random 16-Byte)</div>
              <div class="user-salt">${esc(salt)}</div>
              <div class="crypto-label">Salted SHA-256 Hash</div>
              <div class="user-hash">${esc(hash)}</div>
              <div class="card-actions">
                <span class="card-meta">User</span>
                <button class="btn btn-danger" data-email="${esc(u.email)}" onclick="deleteUser(this.dataset.email)">Delete User</button>
              </div>
            </div>`;
        })
        .join("");
    }

    window.deleteUser = async function (email) {
      if (!confirm(`Permanently delete ${email}?`)) return;
      const { data, error } = await sb.rpc("delete_user_by_email", { target_email: email });

      if (error) {
        if (/delete_user_by_email/i.test(error.message)) {
          return showToast("Run the delete_user_by_email SQL in Supabase first", true);
        }
        return showToast(error.message, true);
      }

      if (data && data.auth_deleted > 0) {
        showToast("User permanently deleted (Dashboard & Auth)");
      } else {
        showToast("User deleted from dashboard");
      }
      loadUsers();
    };

    window.refreshAll = async function () {
      if (!sb) return;
      await Promise.all([loadProducts(), loadOrders(), loadUsers()]);
    };

    window.addEventListener("focus", () => {
      if (sb) window.refreshAll();
    });

    fillCategoryDropdown("p-category");
    fillCategoryDropdown("edit-category");

    if (initSupabase()) {
      window.refreshAll();
    }
  }

  /* =========================================
     AUTO-ROUTER BY BODY CLASS
     ========================================= */
  function boot() {
    const cls = document.body.classList;
    if (cls.contains("page-login")) {
      initLoginPage();
    } else if (cls.contains("page-store")) {
      initStorePage();
    } else if (cls.contains("page-admin")) {
      initAdminPage();
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
