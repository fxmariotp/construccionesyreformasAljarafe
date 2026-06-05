document.addEventListener("DOMContentLoaded", () => {
  
  /* ==========================================================================
     1. EFECTO SCROLL REVEAL (ANTES / DESPUÉS)
     ========================================================================== */
  const heroWrapper = document.querySelector(".hero-sticky-wrapper");
  const scrollIndicator = document.getElementById("scroll-indicator");
  
  const handleHeroScroll = () => {
    if (!heroWrapper) return;
    
    // Obtenemos la posición actual de scroll
    const scrollY = window.scrollY;
    const viewportHeight = window.innerHeight;
    
    // Calculamos el progreso (de 0 a 1) en el rango de los primeros 100vh de scroll
    let progress = scrollY / viewportHeight;
    
    // Clampeamos el progreso entre 0 y 1
    progress = Math.max(0, Math.min(1, progress));
    
    // Convertimos a porcentaje para la propiedad CSS (clip-path)
    const revealPercent = progress * 100;
    
    // Aplicamos la variable CSS al contenedor
    heroWrapper.style.setProperty("--reveal-progress", `${revealPercent}%`);
    
    // Ocultar indicador de scroll cuando el usuario empieza a bajar
    if (progress > 0.15) {
      scrollIndicator.classList.add("hide");
    } else {
      scrollIndicator.classList.remove("hide");
    }
  };

  // Escuchar el evento scroll con alto rendimiento (requestAnimationFrame)
  let scrollTimeout;
  window.addEventListener("scroll", () => {
    if (!scrollTimeout) {
      window.requestAnimationFrame(() => {
        handleHeroScroll();
        handleNavbarState();
        scrollTimeout = null;
      });
      scrollTimeout = true;
    }
  });

  // Ejecución inicial para fijar el estado correcto en la carga
  handleHeroScroll();

  /* ==========================================================================
     2. ESTADO DEL MENÚ DE NAVEGACIÓN (SCROLL & RESPONSIVE)
     ========================================================================== */
  const navbar = document.getElementById("navbar");
  const menuToggle = document.getElementById("menu-toggle");
  const navMenu = document.getElementById("nav-menu");
  const navLinks = document.querySelectorAll(".nav-link");

  const handleNavbarState = () => {
    if (window.scrollY > 60) {
      navbar.classList.add("scrolled");
    } else {
      navbar.classList.remove("scrolled");
    }
  };
  
  handleNavbarState(); // Ejecución inicial

  // Toggle menú móvil
  menuToggle.addEventListener("click", () => {
    navMenu.classList.toggle("active");
    // Animación básica de hamburguesa
    menuToggle.classList.toggle("open");
  });

  // Cerrar menú móvil al hacer click en un enlace
  navLinks.forEach(link => {
    link.addEventListener("click", () => {
      navMenu.classList.remove("active");
      menuToggle.classList.remove("open");
    });
  });

  /* ==========================================================================
     3. INTERSECTION OBSERVER PARA NAVEGACIÓN ACTIVA
     ========================================================================== */
  const sections = document.querySelectorAll("section");
  const observerOptions = {
    root: null,
    rootMargin: "-20% 0px -60% 0px", // Detecta cuando la sección está en el centro
    threshold: 0
  };

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const id = entry.target.getAttribute("id");
        navLinks.forEach(link => {
          if (link.getAttribute("href") === `#${id}`) {
            link.classList.add("active");
          } else {
            link.classList.remove("active");
          }
        });
      }
    });
  }, observerOptions);

  sections.forEach(section => observer.observe(section));

  /* ==========================================================================
     4. CALCULADORA INTERACTIVA DE PRESUPUESTOS
     ========================================================================== */
  const reformaType = document.getElementById("reforma-type");
  const sizeSlider = document.getElementById("size-slider");
  const sliderValue = document.getElementById("slider-value");
  const estimatePrice = document.getElementById("estimate-price");
  const budgetForm = document.getElementById("budget-form");
  const successMsg = document.getElementById("success-msg");
  const formFields = document.getElementById("form-fields");

  // Fórmulas de estimación: Base + (m² * Multiplicador)
  const budgetFormulas = {
    integral: { base: 5000, multiplier: 600 },  // Ej: 80m² * 600 + 5000 = 53.000€
    cocina: { base: 6000, multiplier: 250 },    // Ej: 15m² * 250 + 6000 = 9.750€
    bano: { base: 2500, multiplier: 350 },      // Ej: 6m² * 350 + 2500 = 4.600€
    oficina: { base: 4000, multiplier: 380 },   // Ej: 100m² * 380 + 4000 = 42.000€
    piscina: { base: 10000, multiplier: 300 }   // Ej: 30m² * 300 + 10000 = 19.000€
  };

  const calculateBudget = () => {
    const type = reformaType.value;
    const m2 = parseInt(sizeSlider.value);
    
    // Actualizar valor del texto del slider
    sliderValue.textContent = `${m2} m²`;
    
    const formula = budgetFormulas[type] || budgetFormulas.integral;
    const total = formula.base + (m2 * formula.multiplier);
    
    // Formatear precio en euros (es-ES)
    const formattedPrice = new Intl.NumberFormat("es-ES", {
      style: "currency",
      currency: "EUR",
      maximumFractionDigits: 0
    }).format(total);
    
    estimatePrice.textContent = `~ ${formattedPrice}`;
  };

  // Escuchar cambios
  if (reformaType && sizeSlider) {
    reformaType.addEventListener("change", calculateBudget);
    sizeSlider.addEventListener("input", calculateBudget);
    
    // Cálculo inicial
    calculateBudget();
  }

  // Envío del formulario
  if (budgetForm) {
    budgetForm.addEventListener("submit", (e) => {
      e.preventDefault();
      
      // Aquí se conectaría la API de envío de correo en producción.
      // Simulamos envío y mostramos feedback de éxito.
      formFields.style.opacity = "0";
      setTimeout(() => {
        formFields.style.display = "none";
        successMsg.style.display = "flex";
        successMsg.style.opacity = "0";
        setTimeout(() => {
          successMsg.style.opacity = "1";
          successMsg.style.transition = "opacity 0.4s ease";
        }, 50);
      }, 400);
    });
  }
});
