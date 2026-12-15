(() => {
  'use strict';

  const toastEl = document.getElementById('toast');
  let toastTimer = null;

  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.hidden = true;
    }, 3000);
  }

  async function copyToClipboard(text) {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }

    const helper = document.createElement('textarea');
    helper.value = text;
    helper.setAttribute('readonly', '');
    helper.style.position = 'fixed';
    helper.style.opacity = '0';
    document.body.appendChild(helper);
    helper.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(helper);
    return ok;
  }

  // Mobile Menu Toggle
  const menuToggle = document.getElementById('menu-toggle');
  const mainNav = document.getElementById('main-nav');
  const navLinks = Array.from(document.querySelectorAll('.nav-link'));

  if (menuToggle && mainNav) {
    menuToggle.addEventListener('click', () => {
      const isOpen = mainNav.classList.toggle('is-open');
      menuToggle.setAttribute('aria-expanded', String(isOpen));
    });

    navLinks.forEach((link) => {
      link.addEventListener('click', () => {
        mainNav.classList.remove('is-open');
        menuToggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  // Highlight Active Section in Sticky Nav
  const sections = navLinks
    .map((link) => {
      const id = link.getAttribute('href');
      return id ? document.querySelector(id) : null;
    })
    .filter(Boolean);

  if ('IntersectionObserver' in window && sections.length) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const activeId = `#${entry.target.id}`;
          navLinks.forEach((link) => {
            link.classList.toggle('is-active', link.getAttribute('href') === activeId);
          });
        });
      },
      { rootMargin: '-35% 0px -55% 0px', threshold: 0 }
    );

    sections.forEach((section) => observer.observe(section));
  }

  // Treatments Filter
  const filterButtons = Array.from(document.querySelectorAll('.filter-btn'));
  const treatmentCards = Array.from(document.querySelectorAll('.treatment-card'));
  const statusEl = document.getElementById('treatments-status');

  const categoryLabels = {
    all: 'all treatment specializations',
    manual: 'Manual & Orthopedic Care',
    sports: 'Sports Rehab',
    cupping: 'Cupping & Dry Needling',
    neuro: 'Neurological & Post-Op Rehab',
    electro: 'Electrotherapy & Ultrasound',
  };

  function applyFilter(filter) {
    let visibleCount = 0;

    treatmentCards.forEach((card) => {
      const matches = filter === 'all' || card.dataset.category === filter;
      card.classList.toggle('is-hidden', !matches);
      if (matches) visibleCount += 1;
    });

    filterButtons.forEach((btn) => {
      const active = btn.dataset.filter === filter;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-selected', String(active));
    });

    if (statusEl) {
      const label = categoryLabels[filter] || filter;
      statusEl.textContent = `Showing ${visibleCount} ${
        visibleCount === 1 ? 'treatment' : 'treatments'
      } in ${label}.`;
    }
  }

  filterButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      applyFilter(btn.dataset.filter || 'all');
    });
  });

  // Treatment Photo Lightbox
  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightbox-img');
  const lightboxTitle = document.getElementById('lightbox-title');
  const lightboxDesc = document.getElementById('lightbox-desc');
  const lightboxClose = document.getElementById('lightbox-close');
  let lastFocusedEl = null;

  function openLightbox(trigger) {
    if (!lightbox || !lightboxImg || !lightboxTitle || !lightboxDesc) return;
    lastFocusedEl = trigger;
    const imgEl = trigger.querySelector('img');
    lightboxImg.src = trigger.dataset.lightboxSrc || '';
    lightboxImg.alt = imgEl ? imgEl.alt : '';
    lightboxTitle.textContent = trigger.dataset.lightboxTitle || '';
    lightboxDesc.textContent = trigger.dataset.lightboxDesc || '';
    lightbox.hidden = false;
    if (lightboxClose) lightboxClose.focus();
  }

  function closeLightbox() {
    if (!lightbox || lightbox.hidden) return;
    lightbox.hidden = true;
    if (lightboxImg) lightboxImg.src = '';
    if (lastFocusedEl) lastFocusedEl.focus();
  }

  document.querySelectorAll('[data-lightbox-src]').forEach((trigger) => {
    trigger.addEventListener('click', () => openLightbox(trigger));
  });

  if (lightboxClose) {
    lightboxClose.addEventListener('click', closeLightbox);
  }

  document.querySelectorAll('[data-close-lightbox]').forEach((el) => {
    el.addEventListener('click', closeLightbox);
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') closeLightbox();
  });

  // Share & Print
  const shareBtn = document.getElementById('share-btn');
  const printBtn = document.getElementById('print-btn');

  if (shareBtn) {
    shareBtn.addEventListener('click', async () => {
      const shareData = {
        title: document.title,
        text: 'FlexPro Physiotherapy — Dr. Kinjal Chaudhari, BPT treatment showcase.',
        url: window.location.href,
      };

      if (navigator.share) {
        try {
          await navigator.share(shareData);
          return;
        } catch (err) {
          if (err && err.name === 'AbortError') return;
        }
      }

      try {
        await copyToClipboard(window.location.href);
        showToast('Portfolio link copied to clipboard.');
      } catch {
        showToast('Copy the page URL from your browser address bar to share.');
      }
    });
  }

  if (printBtn) {
    printBtn.addEventListener('click', () => {
      window.print();
    });
  }

  // Copy Contact Details
  document.querySelectorAll('.copy-btn').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const value = btn.dataset.copy;
      if (!value) return;
      try {
        await copyToClipboard(value);
        showToast(`Copied: ${value}`);
      } catch {
        showToast('Unable to copy automatically.');
      }
    });
  });

  // Static Inquiry Form
  const inquiryForm = document.getElementById('inquiry-form');
  const copySummaryBtn = document.getElementById('copy-summary-btn');
  const emailLink = document.getElementById('contact-email');

  function buildInquiryText() {
    if (!inquiryForm) return null;
    const data = new FormData(inquiryForm);
    const senderName = String(data.get('name') || '').trim();
    const topic = String(data.get('topic') || 'Physiotherapy Inquiry').trim();
    const message = String(data.get('message') || '').trim();

    return {
      subject: `[${topic}] Inquiry from ${senderName || 'Visitor'}`,
      body: `Name: ${senderName || 'N/A'}\nTopic: ${topic}\n\nMessage:\n${message}`,
    };
  }

  if (inquiryForm) {
    inquiryForm.addEventListener('submit', (event) => {
      event.preventDefault();
      const info = buildInquiryText();
      if (!info) return;
      const targetEmail = emailLink ? emailLink.textContent.trim() : 'flexprophysio5@gmail.com';
      window.location.href = `mailto:${encodeURIComponent(targetEmail)}?subject=${encodeURIComponent(
        info.subject
      )}&body=${encodeURIComponent(info.body)}`;
    });
  }

  if (copySummaryBtn && inquiryForm) {
    copySummaryBtn.addEventListener('click', async () => {
      if (!inquiryForm.reportValidity()) return;
      const info = buildInquiryText();
      if (!info) return;
      try {
        await copyToClipboard(`${info.subject}\n\n${info.body}`);
        showToast('Message copied to clipboard.');
      } catch {
        showToast('Unable to copy message.');
      }
    });
  }
})();
