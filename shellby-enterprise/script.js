/* Shellby Enterprise — Interactive Division Tabs, Scope Builder & Quote Brief */

(function () {
  const selectedScope = new Map();

  // DOM Elements
  const menuToggle = document.getElementById("menuToggle");
  const mobileDrawer = document.getElementById("mobileDrawer");
  const divisionTabs = document.querySelectorAll(".division-tab");
  const divisionPanels = document.querySelectorAll(".division-panel");
  const filterPills = document.querySelectorAll(".filter-pill");
  const catalogCards = document.querySelectorAll(".catalog-card");
  const addScopeButtons = document.querySelectorAll(".add-scope-btn");
  const headerScopeCount = document.getElementById("headerScopeCount");
  const catalogScopeCount = document.getElementById("catalogScopeCount");
  const formScopeCount = document.getElementById("formScopeCount");
  const scopePillBtn = document.getElementById("scopePillBtn");
  const selectedScopeList = document.getElementById("selectedScopeList");
  const clearScopeBtn = document.getElementById("clearScopeBtn");
  const quoteForm = document.getElementById("quoteForm");
  const formError = document.getElementById("formError");
  const quoteModal = document.getElementById("quoteModal");
  const closeModalBtn = document.getElementById("closeModalBtn");
  const briefPreview = document.getElementById("briefPreview");
  const copyBriefBtn = document.getElementById("copyBriefBtn");
  const mailtoBriefLink = document.getElementById("mailtoBriefLink");
  const selectedScopeInput = document.getElementById("selectedScopeInput");
  const paymentMethodSelect = document.getElementById("paymentMethod");
  const quoteSubmitBtn = document.getElementById("quoteSubmitBtn");
  const modalTag = document.getElementById("modalTag");
  const quoteModalTitle = document.getElementById("quoteModalTitle");
  const modalIntro = document.getElementById("modalIntro");
  const yearSpan = document.getElementById("currentYear");

  if (yearSpan) {
    yearSpan.textContent = String(new Date().getFullYear());
  }

  // Mobile Menu Toggle
  if (menuToggle && mobileDrawer) {
    menuToggle.addEventListener("click", () => {
      const isExpanded = menuToggle.getAttribute("aria-expanded") === "true";
      menuToggle.setAttribute("aria-expanded", String(!isExpanded));
      mobileDrawer.hidden = isExpanded;
    });

    mobileDrawer.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        menuToggle.setAttribute("aria-expanded", "false");
        mobileDrawer.hidden = true;
      });
    });
  }

  // Division Tab Switching
  function activateDivisionTab(tabName) {
    divisionTabs.forEach((tab) => {
      const isMatch = tab.dataset.tab === tabName;
      tab.classList.toggle("is-active", isMatch);
      tab.setAttribute("aria-selected", String(isMatch));
    });

    divisionPanels.forEach((panel) => {
      const isMatch = panel.id === `panel-${tabName}`;
      panel.classList.toggle("is-active", isMatch);
      panel.hidden = !isMatch;
    });
  }

  divisionTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      activateDivisionTab(tab.dataset.tab);
    });
  });

  // Hero / Footer links that jump directly to a specific division tab
  document.querySelectorAll("[data-select-tab]").forEach((trigger) => {
    trigger.addEventListener("click", () => {
      activateDivisionTab(trigger.dataset.selectTab);
    });
  });

  // Catalog Filtering
  function applyCatalogFilter(filterValue) {
    filterPills.forEach((pill) => {
      pill.classList.toggle("is-active", pill.dataset.filter === filterValue);
    });

    catalogCards.forEach((card) => {
      const show = filterValue === "all" || card.dataset.category === filterValue;
      card.classList.toggle("is-hidden", !show);
    });
  }

  filterPills.forEach((pill) => {
    pill.addEventListener("click", () => {
      applyCatalogFilter(pill.dataset.filter);
    });
  });

  document.querySelectorAll("[data-filter-jump]").forEach((btn) => {
    btn.addEventListener("click", () => {
      applyCatalogFilter(btn.dataset.filterJump);
    });
  });

  // Pre-select division checkbox and scroll to quote form
  function checkDivisionCheckbox(divisionValue) {
    const box = quoteForm?.querySelector(`input[name="divisions"][value="${divisionValue}"]`);
    if (box) {
      box.checked = true;
    }
  }

  document.querySelectorAll("[data-quote-division]").forEach((btn) => {
    btn.addEventListener("click", () => {
      checkDivisionCheckbox(btn.dataset.quoteDivision);
      document.getElementById("quote")?.scrollIntoView({ behavior: "smooth" });
    });
  });

  // Scope Builder State Sync
  function renderScopeState() {
    const count = selectedScope.size;
    if (headerScopeCount) headerScopeCount.textContent = String(count);
    if (catalogScopeCount) catalogScopeCount.textContent = String(count);
    if (formScopeCount) formScopeCount.textContent = String(count);
    if (scopePillBtn) scopePillBtn.classList.toggle("has-items", count > 0);
    if (clearScopeBtn) clearScopeBtn.hidden = count === 0;
    if (selectedScopeInput) {
      selectedScopeInput.value =
        count > 0
          ? Array.from(selectedScope.entries())
              .map(([name, item]) => `${name} [${item.division} | ${item.price}]`)
              .join("; ")
          : "None selected";
    }

    // Update catalog card buttons
    addScopeButtons.forEach((btn) => {
      const itemName = btn.dataset.name;
      const inScope = selectedScope.has(itemName);
      btn.textContent = inScope ? "✓ Added to Scope" : "+ Add to Scope";
      btn.classList.toggle("btn-added", inScope);
      btn.classList.toggle("btn-outline", !inScope);
    });

    // Render selected list inside quote panel
    if (selectedScopeList) {
      selectedScopeList.innerHTML = "";
      if (count === 0) {
        const emptyLi = document.createElement("li");
        emptyLi.className = "scope-empty";
        emptyLi.textContent =
          "No catalog items selected yet — choose divisions on the right or add items from the Scope Builder above.";
        selectedScopeList.appendChild(emptyLi);
        return;
      }

      selectedScope.forEach((item, itemName) => {
        const li = document.createElement("li");
        li.className = "scope-item-row";

        const label = document.createElement("span");
        label.textContent = `${itemName} (${item.price})`;

        const removeBtn = document.createElement("button");
        removeBtn.type = "button";
        removeBtn.setAttribute("aria-label", `Remove ${itemName} from scope`);
        removeBtn.textContent = "×";
        removeBtn.addEventListener("click", () => {
          selectedScope.delete(itemName);
          renderScopeState();
        });

        li.appendChild(label);
        li.appendChild(removeBtn);
        selectedScopeList.appendChild(li);
      });
    }
  }

  addScopeButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const itemName = btn.dataset.name;
      const division = btn.dataset.division;
      const price = btn.dataset.price || "Custom quote";

      if (selectedScope.has(itemName)) {
        selectedScope.delete(itemName);
      } else {
        selectedScope.set(itemName, { division, price });
        checkDivisionCheckbox(division);
      }
      renderScopeState();
    });
  });

  clearScopeBtn?.addEventListener("click", () => {
    selectedScope.clear();
    renderScopeState();
  });

  scopePillBtn?.addEventListener("click", () => {
    document.getElementById("quote")?.scrollIntoView({ behavior: "smooth" });
  });

  // Payment Method Card Actions (Copy Details & Select in Form)
  document.querySelectorAll(".copy-payment-btn").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const textToCopy = btn.dataset.copyText || "";
      const originalLabel = btn.textContent;
      try {
        await navigator.clipboard.writeText(textToCopy);
        btn.textContent = "Copied!";
        setTimeout(() => {
          btn.textContent = originalLabel;
        }, 2000);
      } catch {
        btn.textContent = "Copy manually";
      }
    });
  });

  document.querySelectorAll(".select-payment-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const method = btn.dataset.paymentMethod;
      if (paymentMethodSelect && method) {
        paymentMethodSelect.value = method;
      }
      document.getElementById("quote")?.scrollIntoView({ behavior: "smooth" });
    });
  });

  // Form Submission & Formatted Brief Modal (with Netlify Forms AJAX + local fallback)
  function openModal(briefText, subjectLine, submittedToNetlify) {
    if (!quoteModal || !briefPreview || !mailtoBriefLink) return;
    if (modalTag) {
      modalTag.textContent = submittedToNetlify ? "REQUEST SENT" : "BRIEF PREPARED";
    }
    if (quoteModalTitle) {
      quoteModalTitle.textContent = submittedToNetlify
        ? "Thank you — your Shellby Enterprise request has been submitted."
        : "Thank you — your Shellby Enterprise inquiry is ready.";
    }
    if (modalIntro) {
      modalIntro.textContent = submittedToNetlify
        ? "Your quote request has been received via Netlify Forms. A copy of your submitted brief is below for your records."
        : "Review your formatted request summary below. In local preview (before deploying to Netlify), you can copy this brief or open it in your email client.";
    }
    briefPreview.textContent = briefText;
    mailtoBriefLink.href = `mailto:shellbyenterprise@gmail.com?subject=${encodeURIComponent(
      subjectLine
    )}&body=${encodeURIComponent(briefText)}`;
    quoteModal.hidden = false;
    closeModalBtn?.focus();
  }

  function closeModal() {
    if (quoteModal) quoteModal.hidden = true;
  }

  closeModalBtn?.addEventListener("click", closeModal);
  quoteModal?.addEventListener("click", (e) => {
    if (e.target === quoteModal) closeModal();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && quoteModal && !quoteModal.hidden) {
      closeModal();
    }
  });

  copyBriefBtn?.addEventListener("click", async () => {
    if (!briefPreview) return;
    try {
      await navigator.clipboard.writeText(briefPreview.textContent);
      copyBriefBtn.textContent = "Copied!";
      setTimeout(() => {
        copyBriefBtn.textContent = "Copy Brief to Clipboard";
      }, 2000);
    } catch {
      copyBriefBtn.textContent = "Select & Copy Above";
    }
  });

  quoteForm?.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!formError) return;

    const formData = new FormData(quoteForm);
    const clientName = String(formData.get("clientName") || "").trim();
    const companyName = String(formData.get("companyName") || "").trim();
    const clientEmail = String(formData.get("email") || "").trim();
    const clientPhone = String(formData.get("clientPhone") || "").trim();
    const timeline = String(formData.get("timeline") || "");
    const budgetBand = String(formData.get("budgetBand") || "");
    const paymentMethod = String(formData.get("paymentMethod") || "Bank Transfer");
    const projectDetails = String(formData.get("projectDetails") || "").trim();
    const divisions = formData.getAll("divisions").map(String);

    if (!clientName || !clientEmail || !clientEmail.includes("@")) {
      formError.textContent = "Please provide your full name and a valid work email address.";
      formError.hidden = false;
      return;
    }

    if (divisions.length === 0) {
      formError.textContent = "Please select at least one Shellby Enterprise division.";
      formError.hidden = false;
      return;
    }

    if (!projectDetails) {
      formError.textContent = "Please include brief details about your supply list or website goals.";
      formError.hidden = false;
      return;
    }

    formError.hidden = true;

    const scopeLines =
      selectedScope.size > 0
        ? Array.from(selectedScope.entries())
            .map(([name, item]) => `  - ${name} [${item.division} | ${item.price}]`)
            .join("\n")
        : "  - None pre-selected from catalog";

    const briefText = [
      "SHELLBY ENTERPRISE — PROJECT / SUPPLY QUOTE BRIEF",
      "=================================================",
      `Contact:   ${clientName}${companyName ? ` (${companyName})` : ""}`,
      `Email:     ${clientEmail}`,
      `Phone:     ${clientPhone || "Not provided"}`,
      `Divisions: ${divisions.join(", ")}`,
      `Timeline:  ${timeline}`,
      `Budget:    ${budgetBand}`,
      `Payment:   ${paymentMethod}`,
      "",
      "Selected Scope Items:",
      scopeLines,
      "",
      "Project / Supply Details:",
      projectDetails,
    ].join("\n");

    const subjectLine = `Quote Inquiry: ${divisions.join(" + ")} — ${companyName || clientName}`;
    let submittedToNetlify = false;

    if (quoteSubmitBtn) {
      quoteSubmitBtn.disabled = true;
      quoteSubmitBtn.textContent = "Submitting...";
    }

    try {
      const response = await fetch("/", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams(formData).toString(),
      });
      if (response.ok) {
        submittedToNetlify = true;
      }
    } catch {
      submittedToNetlify = false;
    } finally {
      if (quoteSubmitBtn) {
        quoteSubmitBtn.disabled = false;
        quoteSubmitBtn.textContent = "Submit Quote Request";
      }
    }

    openModal(briefText, subjectLine, submittedToNetlify);
  });

  renderScopeState();
})();
