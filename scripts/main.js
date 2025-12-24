// Simple modal handling for the site
let _lastFocusedElement = null;

function openModal(id) {
  const modal = document.getElementById(id);
  if (!modal) return;
  console.log('openModal called:', id);
  _lastFocusedElement = document.activeElement;
  modal.classList.add('open');
  modal.setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden';
  // Focus management & trap
  const panel = modal.querySelector('.modal-panel');
  if (panel) {
    // find focusable elements inside the modal
    const focusable = panel.querySelectorAll('a[href], button, textarea, input, select, [tabindex]:not([tabindex="-1"])');
    panel.__focusable = Array.prototype.slice.call(focusable).filter((el) => !el.disabled && el.offsetParent !== null);
    // focus first focusable or panel itself
    if (panel.__focusable.length) panel.__focusable[0].focus(); else panel.focus();

    // trap Tab inside modal
    panel.__trapHandler = function(e) {
      if (e.key !== 'Tab') return;
      const first = panel.__focusable[0];
      const last = panel.__focusable[panel.__focusable.length - 1];
      if (!first) { e.preventDefault(); return; }
      if (e.shiftKey) {
        if (document.activeElement === first) { e.preventDefault(); last.focus(); }
      } else {
        if (document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    };
    panel.addEventListener('keydown', panel.__trapHandler);
  }
}

function closeModal(id) {
  const modal = document.getElementById(id);
  if (!modal) return;
  console.log('closeModal called:', id);
  // remove trap handler if present
  const panel = modal.querySelector('.modal-panel');
  if (panel && panel.__trapHandler) {
    panel.removeEventListener('keydown', panel.__trapHandler);
    delete panel.__trapHandler;
    delete panel.__focusable;
  }
  modal.classList.remove('open');
  modal.setAttribute('aria-hidden', 'true');
  document.body.style.overflow = '';
  // restore focus
  if (_lastFocusedElement && typeof _lastFocusedElement.focus === 'function') {
    _lastFocusedElement.focus();
    _lastFocusedElement = null;
  }
}

// Close on backdrop click or close button
document.addEventListener('click', (e) => {
  // Backdrop click
  if (e.target.matches('.modal-backdrop') || e.target.matches('.modal')) {
    e.stopPropagation();
    const modal = e.target.closest('.modal');
    if (modal) closeModal(modal.id);
    return;
  }
  // Close button
  if (e.target.matches('.modal-close')) {
    const modal = e.target.closest('.modal');
    if (modal) closeModal(modal.id);
  }
});

// Close on Escape
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    document.querySelectorAll('.modal.open').forEach(m => closeModal(m.id));
  }
});

// Make elements with .clickable-card keyboard accessible via Enter
document.addEventListener('DOMContentLoaded', () => {
  document.querySelectorAll('.clickable-card').forEach(el => {
    el.addEventListener('keydown', (e) => { if (e.key === 'Enter') el.click(); });
  });
  // Delegate clicks on [data-open-modal] links/buttons to open modals (fallback to inline handlers)
  document.body.addEventListener('click', (e) => {
    const opener = e.target.closest('[data-open-modal]');
    if (opener) {
      e.preventDefault();
      const id = opener.getAttribute('data-open-modal');
      if (id) openModal(id);
    }
  });

  // Highlight cards when navigated to via footer anchors
  const HIGHLIGHT_DURATION = 2000;

  function highlightCardById(id) {
    const el = document.getElementById(id);
    if (!el) return;
    el.classList.remove('card-highlight');
    // remove any existing badge
    const existing = el.querySelector('.card-badge');
    if (existing) existing.remove();
    // force reflow to restart animation
    void el.offsetWidth;
    el.classList.add('card-highlight');
    // focus the card for keyboard users
    if (typeof el.focus === 'function') el.focus();

    // create bilingual badge
    const labelEs = el.getAttribute('data-label-es') || (el.querySelector('h3') ? el.querySelector('h3').innerText : '');
    const labelEn = el.getAttribute('data-label-en') || '';
    const badge = document.createElement('div');
    badge.className = 'card-badge';
    if (labelEn) badge.innerHTML = `${labelEs}<br><small>${labelEn}</small>`; else badge.textContent = labelEs;
    el.appendChild(badge);
    // show badge
    setTimeout(() => badge.classList.add('visible'), 10);
    // cleanup after animation
    setTimeout(() => {
      badge.classList.remove('visible');
      el.classList.remove('card-highlight');
      setTimeout(() => badge.remove(), 300);
    }, HIGHLIGHT_DURATION);
  }

  // Listen for footer anchor clicks that target cards (href="#card-...")
  document.body.addEventListener('click', (e) => {
    const a = e.target.closest('a[href^="#card-"]');
    if (!a) return;
    // allow default navigation to occur, then highlight
    const href = a.getAttribute('href');
    if (!href) return;
    const id = href.replace('#', '');
    // Wait a bit for browser to scroll to the anchor
    setTimeout(() => highlightCardById(id), 200);
  });

  // Also handle direct hash navigation (back/forward/bookmark)
  window.addEventListener('hashchange', () => {
    const hash = window.location.hash.replace('#', '');
    if (hash && hash.startsWith('card-')) highlightCardById(hash);
  });
  // --- i18n: simple client-side translations (EN/ES) ---
  const TRANSLATIONS = {
    en: {
      'html-lang': 'en',
      'title': 'Dataforge | Software Solutions & Artificial Intelligence',
      'meta-description': 'Dataforge — Software Solutions Powered by Artificial Intelligence.',
      'nav-services': 'Services',
      'nav-about': 'About',
      'nav-contact': 'Contact',
      'header-cta': 'Tell us about your project',
      'lang-toggle-label': 'Switch language',
      'hero-title': 'Software Solutions <br><span class="text-gradient">Powered by AI</span>',
      'hero-subtitle': 'We design and build custom software and products that take your business to the next level. We forge intelligence, scale futures.',
      'hero-btn-primary': 'Tell us about your project',
      'hero-btn-secondary': 'Our Services',
      'section-title': 'Our Services',
      'section-desc': 'Integration of artificial intelligence and custom development to optimize processes.',
      'card-ai-title': 'Applied AI',
      'card-ai-desc': 'Intelligent automation and predictive models that optimize decisions and multiply operational efficiency.',
      'card-dev-title': 'Software Development',
      'card-dev-desc': 'We design and build custom Web & Mobile solutions aligned to market demands using modern cloud technologies.',
      'card-cloud-title': 'Cloud Scalability',
      'card-cloud-desc': 'Solutions designed to grow with you, integrating new technologies and scaling resources with agility.',
      'card-genai-title': 'Gen AI & Agents',
      'card-genai-desc': 'Design and deploy generative AI systems and autonomous agents that automate workflows and surface insights.',
      'card-link': 'View details →',
        'about-title': 'About Us',
        'about-desc': 'More than vendors — your strategic technology partner.',
        'feature-exp-title': 'Technical Expertise',
        'feature-exp-desc': 'Deep experience in AI, Cloud, Mobile and Web to build high-performance products.',
        'feature-customer-title': 'Customer-Centered',
        'feature-customer-desc': 'We prioritize your vision, collaborating closely from discovery to deployment.',
        'feature-scale-title': 'Total Scalability',
        'feature-scale-desc': 'Our solutions grow with you while maintaining agility in a dynamic market.',
        'feature-data-title': 'Data',
        'feature-data-desc': 'Data strategy & operations: quality, cataloging and compliance to power analytics and models in production.',
        'feature-innovation-title': 'Constant Innovation',
        'feature-innovation-desc': 'Leading in AI, IoT and Cloud Computing to deliver real business value.',
        'feature-support-title': 'End-to-End Support',
        'feature-support-desc': 'Support from strategy and design through maintenance and sustainability.',
        'cta-title': 'Let’s build the future of your business together',
        'cta-desc': 'Ready to take your company to the next level with Artificial Intelligence?',
        'contact-name-placeholder': 'Your name',
        'contact-email-placeholder': 'Your email address',
        'contact-message-placeholder': 'Tell us briefly about your project...',
        'contact-submit': 'Send Message',
      'modal-ai-title': 'Artificial Intelligence',
      'modal-ai-intro': 'We turn complex data into simple decisions. Our AI suite is designed to automate routine tasks and empower strategic outcomes.',
      'modal-ai-list': '<ul><li><strong>Machine Learning:</strong> Algorithms that learn from historical data to predict trends.</li><li><strong>Natural Language Processing (NLP):</strong> Chatbots and virtual assistants that understand your customers.</li><li><strong>Computer Vision:</strong> Automated image and video analysis for quality control and safety.</li><li><strong>Robotic Process Automation (RPA):</strong> Software robots handling repetitive tasks 24/7.</li></ul>',
      'modal-ai-cta': 'Request AI quote',
      'modal-dev-title': 'Software Development',
      'modal-dev-intro': 'Clean code, solid architecture, and user-centered design. We build software that drives your business.',
      'modal-dev-list': '<ul><li><strong>Full-Stack Web Development:</strong> Fast, secure progressive web apps (PWAs).</li><li><strong>Mobile Apps (iOS & Android):</strong> Native and hybrid experiences with React Native and Flutter.</li><li><strong>Legacy Modernization:</strong> Updating legacy systems to modern technologies without data loss.</li><li><strong>APIs & Integrations:</strong> Connecting CRMs, ERPs and payment systems into unified ecosystems.</li></ul>',
      'modal-dev-cta': 'Start Project',
      'modal-cloud-title': 'Cloud Scalability',
      'modal-cloud-intro': 'We design scalable, resilient and cost-optimized cloud architectures to handle growth and traffic spikes without downtime.',
      'modal-cloud-list': '<ul><li><strong>Scalable Architecture:</strong> Microservices, queues and autoscaling patterns.</li><li><strong>Containerization & Orchestration:</strong> Docker, Kubernetes and CI/CD.</li><li><strong>Cost Optimization:</strong> Right-sizing, spot instances and savings policies.</li><li><strong>Resilience & Observability:</strong> Monitoring, centralized logs and disaster recovery.</li></ul>',
      'modal-cloud-cta': 'Request evaluation',
      'modal-genai-title': 'Gen AI & Agents',
      'modal-genai-intro': 'We design and operationalize generative AI systems and autonomous agents that automate tasks, augment teams, and drive measurable business outcomes.',
      'modal-genai-list': '<ul><li><strong>Custom LLM Solutions:</strong> Fine-tuning, RAG, embeddings and prompt engineering.</li><li><strong>Autonomous Agents:</strong> Orchestrated multi-step agents and tool integration.</li><li><strong>LLMOps & Monitoring:</strong> Model versioning, performance monitoring and cost control.</li><li><strong>Safety & Alignment:</strong> Guardrails, human-in-the-loop and audit logs.</li><li><strong>Integration & UX:</strong> Conversational interfaces and workflow embedding.</li></ul>',
      'modal-genai-cta': 'Request evaluation',
      'about-title': 'About Us',
      'about-desc': 'More than a vendor, we are your strategic technology partner.',
      'feature-exp-title': 'Technical Expertise',
      'feature-exp-desc': 'Deep knowledge in AI, Cloud, Mobile and Web solutions to build high-performance products.',
      'feature-customer-title': 'Customer-Focused',
      'feature-customer-desc': 'We prioritize your vision and work closely from discovery to deployment.',
      'feature-scale-title': 'Scalability',
      'feature-scale-desc': 'Our solutions grow with you while maintaining agility in a dynamic market.',
      'feature-data-title': 'Data',
      'feature-data-desc': 'Data strategy and operations: quality, cataloging and compliance to drive analytics and production models.',
      'feature-innovation-title': 'Continuous Innovation',
      'feature-innovation-desc': 'At the forefront of AI, IoT and Cloud Computing to deliver real business value.',
      'feature-support-title': 'Comprehensive Support',
      'feature-support-desc': 'Support from strategy and design through maintenance and sustainability.',
      'cta-title': 'Let\'s build the future of your business together',
      'cta-desc': 'Ready to take your company to the next level with Artificial Intelligence?',
      'contact-name-placeholder': 'Your name',
      'contact-email-placeholder': 'Your email address',
      'contact-message-placeholder': 'Tell us briefly about your project...',
      'contact-submit': 'Send Message',
      'footer-tagline': 'Software Solutions Powered by Artificial Intelligence.',
      'footer-company': 'COMPANY',
      'footer-about': 'About',
      'footer-services-link': 'Services',
      'footer-contact': 'Contact us',
      'footer-services': 'SERVICES',
      'footer-ai': 'Artificial Intelligence',
      'footer-genai': 'Gen AI & Agents',
      'footer-dev': 'Web & Mobile Development',
      'footer-cloud': 'Cloud Scalability',
      'newsletter-title': 'Innovation in your inbox',
      'newsletter-placeholder': 'Your email address',
      'newsletter-cta': 'SUBSCRIBE',
      'copyright': '© 2025 Dataforge. All rights reserved.'
    }
    ,
    es: {
      'html-lang': 'es',
      'title': 'Dataforge | Soluciones de Software e Inteligencia Artificial',
      'meta-description': 'Dataforge — Soluciones de Software Potenciadas por Inteligencia Artificial.',
      'nav-services': 'Servicios',
      'nav-about': 'Nosotros',
      'nav-contact': 'Contacto',
      'header-cta': 'Cuéntanos tu Caso',
      'lang-toggle-label': 'Cambiar idioma',
      'hero-title': 'Soluciones de Software <br><span class="text-gradient">Potenciadas por IA</span>',
      'hero-subtitle': 'Creamos y diseñamos soluciones y productos de software a la medida que llevan a tu negocio al siguiente nivel. Forjamos inteligencia, escalamos futuros.',
      'hero-btn-primary': 'Cuéntanos tu Caso',
      'hero-btn-secondary': 'Nuestros Servicios',
      'section-title': 'Nuestros Servicios',
      'section-desc': 'Integración de inteligencia artificial y desarrollo a medida para optimizar procesos.',
      'card-ai-title': 'Inteligencia Artificial Aplicada',
      'card-ai-desc': 'Automatización inteligente y modelos predictivos que optimizan decisiones y multiplican la eficiencia operativa.',
      'card-dev-title': 'Desarrollo de Software',
      'card-dev-desc': 'Diseñamos y construimos soluciones a medida (Web & Mobile) alineadas a las demandas del mercado, utilizando tecnologías cloud de vanguardia.',
      'card-cloud-title': 'Escalabilidad Cloud',
      'card-cloud-desc': 'Soluciones diseñadas para crecer contigo, integrando nuevas tecnologías y escalando recursos con agilidad.',
      'card-genai-title': 'Gen AI y Agentes',
      'card-genai-desc': 'Diseñamos e implementamos soluciones de IA generativa y agentes autónomos que automatizan flujos de trabajo, generan insights y se integran con tus plataformas.',
      'card-link': 'Ver detalles →',
      'modal-ai-title': 'Inteligencia Artificial',
      'modal-ai-intro': 'Transformamos datos complejos en decisiones simples. Nuestra suite de soluciones de IA está diseñada para automatizar lo rutinario y potenciar lo estratégico.',
      'modal-ai-list': '<ul><li><strong>Machine Learning:</strong> Algoritmos que aprenden de tus datos históricos para predecir tendencias futuras.</li><li><strong>Procesamiento de Lenguaje Natural (NLP):</strong> Chatbots y asistentes virtuales que entienden a tus clientes como humanos.</li><li><strong>Visión por Computadora:</strong> Análisis automatizado de imágenes y video para control de calidad y seguridad.</li><li><strong>Automatización Robótica (RPA):</strong> Robots de software que se encargan de las tareas repetitivas 24/7.</li></ul>',
      'modal-ai-cta': 'Cotizar Solución de IA',
      'modal-dev-title': 'Desarrollo de Software',
      'modal-dev-intro': 'Código limpio, arquitectura sólida y diseño centrado en el usuario. Creamos el software que impulsa tu negocio.',
      'modal-dev-list': '<ul><li><strong>Desarrollo Web Full-Stack:</strong> Aplicaciones web progresivas (PWA) rápidas y seguras.</li><li><strong>Apps Móviles (iOS y Android):</strong> Experiencias nativas e híbridas con React Native y Flutter.</li><li><strong>Modernización de Legacy:</strong> Actualizamos tus sistemas antiguos a tecnologías modernas sin perder datos.</li><li><strong>API & Integraciones:</strong> Conectamos tus herramientas favoritas (CRM, ERP, Pagos) en un ecosistema unificado.</li></ul>',
      'modal-dev-cta': 'Iniciar Proyecto',
      'modal-cloud-title': 'Escalabilidad Cloud',
      'modal-cloud-intro': 'Diseñamos arquitecturas en la nube escalables, resilientes y optimizadas en costos para soportar crecimiento y picos de tráfico sin interrupciones.',
      'modal-cloud-list': '<ul><li><strong>Arquitectura escalable:</strong> Microservicios, colas y patrones de diseño para autoscaling eficiente.</li><li><strong>Contenerización & Orquestación:</strong> Docker, Kubernetes y despliegue continuo para ciclos rápidos de entrega.</li><li><strong>Optimización de costos:</strong> Right-sizing, instancias spot y políticas de ahorro para reducir gasto en la nube.</li><li><strong>Resiliencia y observabilidad:</strong> Monitoreo, logs centralizados, alertas y planes de recuperación ante desastres.</li></ul>',
      'modal-cloud-cta': 'Solicitar evaluación',
      'modal-genai-title': 'Gen AI y Agentes',
      'modal-genai-intro': 'Diseñamos y operacionalizamos sistemas de IA generativa y agentes autónomos que automatizan tareas, potencian equipos y generan resultados de negocio medibles.',
      'modal-genai-list': '<ul><li><strong>Soluciones LLM a medida:</strong> Fine-tuning, generación aumentada por recuperación (RAG), embeddings y prompt engineering para salidas fiables.</li><li><strong>Agentes autónomos:</strong> Agentes orquestados en múltiples pasos, integración de herramientas (APIs, bases de datos, servicios de terceros) y automatización de tareas.</li><li><strong>LLMOps y monitorización:</strong> Versionado de modelos, monitorización de rendimiento, control de costes y observabilidad para sistemas en producción.</li><li><strong>Seguridad y alineamiento:</strong> Barreras, filtrado de contenido, controles humano-en-el-bucle y registros de auditoría para despliegues conformes.</li><li><strong>Integración y UX:</strong> Interfaces conversacionales, embedding en flujos de trabajo e integraciones de sistemas para ofrecer experiencias útiles.</li></ul>',
      'modal-genai-cta': 'Solicitar una evaluación',
      'footer-tagline': 'Soluciones de Software Potenciadas por Inteligencia Artificial.',
      'footer-company': 'EMPRESA',
      'footer-about': 'Nosotros',
      'footer-services-link': 'Servicios',
      'footer-contact': 'Contáctanos',
      'footer-services': 'SERVICIOS',
      'footer-ai': 'Inteligencia Artificial',
      'footer-genai': 'Gen AI y Agentes',
      'footer-dev': 'Desarrollo Web & Mobile',
      'footer-cloud': 'Escalabilidad Cloud',
      'newsletter-title': 'Innovación en tu bandeja',
      'newsletter-placeholder': 'Tu correo electrónico',
      'newsletter-cta': 'SUSCRIBIRSE',
      'contact-name-placeholder': 'Nombre',
      'contact-email-placeholder': 'Correo Electrónico',
      'contact-message-placeholder': 'Cuéntanos brevemente sobre tu proyecto...',
      'contact-submit': 'Enviar Mensaje',
      'copyright': '© 2025 Dataforge. Todos los derechos reservados.'
    }
  };

  function applyLocale(locale) {
    if (!TRANSLATIONS[locale]) return;
    const map = TRANSLATIONS[locale];
    // set document title and meta description
    if (map.title) document.title = map.title;
    const meta = document.querySelector('meta[name="description"]');
    if (meta && map['meta-description']) meta.setAttribute('content', map['meta-description']);
    // set html lang
    document.documentElement.lang = map['html-lang'] || locale;
    document.querySelectorAll('[data-i18n]').forEach(el => {
      const key = el.getAttribute('data-i18n');
      if (!map[key]) return;
      const old = el.innerHTML;
      // primary update using innerHTML (supports small HTML fragments)
      el.innerHTML = map[key];
      // Normalize and compare to detect if update had effect; if not, fallback to textContent
      const normalizedOld = (old || '').trim().replace(/\s+/g, ' ');
      const normalizedNew = (el.innerHTML || '').trim().replace(/\s+/g, ' ');
      if (normalizedOld === normalizedNew) {
        // If innerHTML didn't change, try textContent fallback
        const beforeText = el.textContent || '';
        el.textContent = map[key];
        const afterText = el.textContent || '';
        if (beforeText === afterText) {
          console.log('[i18n] NOTICE: element for', key, 'did not change (innerHTML and textContent unchanged)');
        } else {
          console.log('[i18n] FALLBACK textContent set', key, 'from', beforeText, 'to', afterText);
        }
      } else {
        console.log('[i18n] set', key, 'from', old, 'to', map[key]);
      }
    });
    document.querySelectorAll('[data-i18n-html]').forEach(el => {
      const key = el.getAttribute('data-i18n-html');
      if (map[key]) {
        const old = el.innerHTML;
        el.innerHTML = map[key];
        console.log('[i18n] set-html', key, 'from', old, 'to', map[key]);
      }
    });
    document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
      const key = el.getAttribute('data-i18n-placeholder');
      if (map[key]) {
        const old = el.getAttribute('placeholder');
        el.setAttribute('placeholder', map[key]);
        console.log('[i18n] set-placeholder', key, 'from', old, 'to', map[key]);
      }
    });
    // update toggle text & aria
    const toggle = document.getElementById('lang-toggle');
    if (toggle) {
      if (locale === 'en') { toggle.innerText = 'ES'; toggle.setAttribute('aria-pressed', 'true'); }
      else { toggle.innerText = 'EN'; toggle.setAttribute('aria-pressed', 'false'); }
      if (map['lang-toggle-label']) toggle.setAttribute('aria-label', map['lang-toggle-label']);
    }
    // store
    localStorage.setItem('df_locale', locale);
    // keep in-memory default and current in sync and log for debugging
    try { defaultLocale = locale; } catch(e) { /* defaultLocale may be const in older builds */ }
    currentLocale = locale;
    console.log('[i18n] applied locale:', locale);
    // quick snapshot for debugging
    try {
      const sample = {
        title: document.title,
        htmlLang: document.documentElement.lang,
        cta: (document.querySelector('[data-i18n="cta-title"]') || {}).innerText,
        hero: (document.querySelector('[data-i18n="hero-title"]') || {}).innerText
      };
      console.log('[i18n] sample after apply:', sample);
    } catch (e) { /* ignore snapshot errors */ }

    // Explicitly ensure critical sections are updated (debug / fallback)
    const criticalKeys = ['about-title','about-desc','cta-title','cta-desc'];
    criticalKeys.forEach(k => {
      const elems = document.querySelectorAll('[data-i18n="' + k + '"]');
      if (!elems || elems.length === 0) {
        console.log('[i18n] WARNING: no elements found for key', k);
        return;
      }
      elems.forEach((el) => {
        const before = el.innerHTML;
        const val = map[k];
        if (val) el.innerHTML = val;
        const after = el.innerHTML;
        if (before === after) {
          // Only attempt replacement if we actually have a translation value to apply
          if (!val) {
            console.log('[i18n] SKIP replacement for', k, '- no translation available for this locale');
          } else {
            console.log('[i18n] NOTICE: element for', k, 'did not change (value remains same) — attempting node replace');
            // fallback: replace the element node to force update
            try {
              const newEl = el.cloneNode(false); // copy attributes
              newEl.innerHTML = val;
              el.parentNode.replaceChild(newEl, el);
              console.log('[i18n] REPLACED node for', k, 'with new content:', newEl.innerHTML);
            } catch (e) {
              console.log('[i18n] ERROR replacing node for', k, e);
            }
          }
        } else {
          console.log('[i18n] UPDATED critical', k, 'from', before, 'to', after);
        }
      });
    });

    // Verify placeholders for contact fields + newsletter
    const placeholderKeys = ['contact-name-placeholder','contact-email-placeholder','contact-message-placeholder','newsletter-placeholder'];
    placeholderKeys.forEach(k => {
      const els = document.querySelectorAll('[data-i18n-placeholder="' + k + '"]');
      if (!els || els.length === 0) { console.log('[i18n] WARNING: no placeholder elems for', k); return; }
      els.forEach(el => {
        const before = el.getAttribute('placeholder');
        const val = map[k];
        if (val) el.setAttribute('placeholder', val);
        const after = el.getAttribute('placeholder');
        if (before === after) console.log('[i18n] NOTICE placeholder for', k, 'unchanged'); else console.log('[i18n] UPDATED placeholder', k, 'from', before, 'to', after);
      });
    });

    // Post-apply recheck: retry placeholders and critical text after a short delay to handle browser race conditions
    (function retryChecks(maxAttempts = 2, delay = 80) {
      let attempts = 0;
      function run() {
        attempts += 1;
        const mismatchedPlaceholders = [];
        placeholderKeys.forEach(k => {
          const els = document.querySelectorAll('[data-i18n-placeholder="' + k + '"]');
          els.forEach(el => {
            const expected = map[k];
            if (expected && el.placeholder !== expected) {
              el.setAttribute('placeholder', expected);
              try { el.placeholder = expected; } catch(e) {}
              // repaint trick
              void el.offsetHeight;
              mismatchedPlaceholders.push(k);
              console.log('[i18n] RETRY: set placeholder', k, 'to', expected);
            }
          });
        });

        const mismatchedCritical = [];
        const criticalKeys = ['about-title','about-desc','cta-title','cta-desc'];
        criticalKeys.forEach(k => {
          const expected = map[k];
          if (!expected) return;
          document.querySelectorAll('[data-i18n="' + k + '"]').forEach(el => {
            const current = (el.innerText || '').trim();
            if (current !== expected.trim()) {
              try { el.innerHTML = expected; } catch(e) { /* ignore */ }
              if ((el.innerText || '').trim() !== expected.trim()) {
                // Last resort: replace node
                try {
                  const newEl = el.cloneNode(false);
                  newEl.innerHTML = expected;
                  el.parentNode.replaceChild(newEl, el);
                  console.log('[i18n] RETRY: replaced node for', k);
                  mismatchedCritical.push(k);
                } catch (e) { console.log('[i18n] RETRY ERROR replacing', k, e); }
              } else {
                console.log('[i18n] RETRY: updated text for', k);
                mismatchedCritical.push(k);
              }
            }
          });
        });

        if ((mismatchedPlaceholders.length || mismatchedCritical.length) && attempts < maxAttempts) {
          setTimeout(run, delay);
        } else {
          if (mismatchedPlaceholders.length || mismatchedCritical.length) console.log('[i18n] post-apply retry completed, fixed:', {placeholders: mismatchedPlaceholders, critical: mismatchedCritical});
          else console.log('[i18n] post-apply check: all critical placeholders and texts are correct');
        }
      }
      setTimeout(run, delay);
    })();

    // Extra diagnostics & safe reapply for placeholders (detect visible vs attribute mismatch)
    placeholderKeys.forEach(k => {
      const els = document.querySelectorAll('[data-i18n-placeholder="' + k + '"]');
      els.forEach(el => {
        try {
          const attr = el.getAttribute('placeholder');
          const prop = el.placeholder;
          const value = el.value;
          console.log('[i18n] DEBUG placeholder', k, 'tag=', el.tagName, 'attr=', attr, 'prop=', prop, 'value=', value ? '(non-empty)' : '(empty)');

          // If the placeholder property doesn't match the expected translation, set it explicitly
          if (map[k] && prop !== map[k]) {
            el.placeholder = map[k];
            console.log('[i18n] set placeholder property for', k, 'to', map[k]);
          }

          // If the input's current value equals the old placeholder (which may have been translated into the value),
          // clear it to reveal the placeholder. Only do this when the value exactly equals the previous attribute to avoid
          // wiping user-entered content.
          if (value && attr && value === attr) {
            el.value = '';
            console.log('[i18n] cleared input value for', k, 'to reveal placeholder');
          }
          // Force a repaint/reflow to ensure browser updates the rendered placeholder
          try {
            // Toggle attribute briefly to force native UI refresh
            el.setAttribute('placeholder', '');
            void el.offsetHeight; // reflow
            el.setAttribute('placeholder', map[k] || '');
            // Also toggle display as a stronger repaint trigger (preserve inline style)
            const prevDisplay = el.style.display;
            el.style.display = 'none';
            void el.offsetHeight;
            el.style.display = prevDisplay || '';
            console.log('[i18n] forced repaint for placeholder', k);
          } catch (e) {
            console.log('[i18n] ERROR forcing repaint for', k, e);
          }
          // Extra newsletter-specific hint: if this is the newsletter input, log surrounding form state
          if (k === 'newsletter-placeholder') {
            try {
              const form = el.closest('form');
              console.log('[i18n] newsletter element form present=', !!form, 'method=', form ? form.method : '(none)', 'valueAttr=', el.getAttribute('value'));
            } catch (e) {
              console.log('[i18n] ERROR newsletter extra debug', e);
            }
          }
        } catch (e) {
          console.log('[i18n] ERROR in placeholder diagnostics for', k, e);
        }
      });
    });
  }

  // initialize locale
  const saved = localStorage.getItem('df_locale');
  let defaultLocale = saved || (navigator.language && navigator.language.startsWith('en') ? 'en' : 'es');
  // track the active locale in memory
  let currentLocale = null;
  console.debug('[i18n] initial locale:', defaultLocale);
  applyLocale(defaultLocale);

  // delegated toggle handler (survives element replacement)
  document.body.addEventListener('click', (e) => {
    const toggle = e.target.closest('#lang-toggle');
    if (!toggle) return;
    const current = currentLocale || localStorage.getItem('df_locale') || document.documentElement.lang || defaultLocale;
    const next = current === 'en' ? 'es' : 'en';
    console.debug('[i18n] toggle from', current, 'to', next);
    applyLocale(next);
  });
});
