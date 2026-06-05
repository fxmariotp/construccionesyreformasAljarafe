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

  /* ==========================================================================
     INTEGRACIÓN LOCAL DEL CRM (PERSISTENCIA DE LEADS)
     ========================================================================== */
  const saveLead = (leadData) => {
    try {
      const leads = JSON.parse(localStorage.getItem("aljarafe_leads") || "[]");
      const newLead = {
        id: 'LEAD-' + Math.floor(1000 + Math.random() * 9000),
        date: new Date().toISOString(),
        status: 'Nuevo', // Nuevo, Contactado, Visita Agendada, Presupuesto Aceptado, Rechazado
        notes: '',
        ...leadData
      };
      leads.unshift(newLead);
      localStorage.setItem("aljarafe_leads", JSON.stringify(leads));
      console.log("Lead guardado con éxito:", newLead);
    } catch (e) {
      console.error("Error al guardar lead en LocalStorage:", e);
    }
  };

  // Envío del formulario
  if (budgetForm) {
    budgetForm.addEventListener("submit", (e) => {
      e.preventDefault();
      
      const nameVal = document.getElementById("name").value.trim();
      const phoneVal = document.getElementById("phone").value.trim();
      const emailVal = document.getElementById("email").value.trim();
      const typeVal = reformaType.value;
      const sizeVal = parseInt(sizeSlider.value);
      const commentsVal = document.getElementById("comments").value.trim();
      
      // Calcular estimación
      const formula = budgetFormulas[typeVal] || budgetFormulas.integral;
      const total = formula.base + (sizeVal * formula.multiplier);
      
      // Guardar lead
      saveLead({
        name: nameVal,
        phone: phoneVal,
        email: emailVal,
        type: typeVal,
        size: sizeVal,
        price: total,
        comments: commentsVal,
        source: "Calculadora"
      });
      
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

  /* ==========================================================================
     5. LÓGICA DEL CHATBOT INTERACTIVO (ALJARAFEBOT)
     ========================================================================== */
  const chatBubble = document.getElementById("chat-bubble");
  const chatWindow = document.getElementById("chat-window");
  const chatCloseBtn = document.getElementById("chat-close-btn");
  const chatMessages = document.getElementById("chat-messages");
  const chatOptions = document.getElementById("chat-options");
  const chatInputForm = document.getElementById("chat-input-form");
  const chatUserInput = document.getElementById("chat-user-input");
  const chatBadge = document.querySelector(".chat-badge");

  let chatOpened = false;
  let chatState = {
    step: "init", // init, reform_type, reform_size, lead_name, lead_phone, call_name, call_phone, question_text, question_contact, finished
    data: {
      type: "",
      size: 80,
      name: "",
      phone: "",
      contact: "",
      question: ""
    }
  };

  // Mostrar el badge informativo a los 4 segundos
  setTimeout(() => {
    if (!chatOpened && chatBadge) {
      chatBadge.classList.add("visible");
    }
  }, 4000);

  // Abrir / Cerrar Chat
  const toggleChat = (show) => {
    chatOpened = true;
    if (chatBadge) chatBadge.classList.remove("visible");
    
    if (show) {
      chatWindow.classList.add("active");
      chatBubble.style.transform = "scale(0) rotate(-90deg)"; // Esconder burbuja suavemente
      
      // Cargar primer mensaje si es la primera vez
      if (chatMessages.children.length === 0) {
        initChatFlow();
      }
      
      // Auto-focus en desktop
      if (window.innerWidth > 768) {
        setTimeout(() => chatUserInput.focus(), 300);
      }
    } else {
      chatWindow.classList.remove("active");
      chatBubble.style.transform = "scale(1) rotate(0deg)"; // Mostrar burbuja
    }
  };

  if (chatBubble && chatCloseBtn) {
    chatBubble.addEventListener("click", () => toggleChat(true));
    chatCloseBtn.addEventListener("click", () => toggleChat(false));
  }

  // Helper: Añadir Mensaje
  const addChatMsg = (text, sender) => {
    const msgDiv = document.createElement("div");
    msgDiv.classList.add("chat-msg", sender);
    
    // Parsear negrita básica markdown
    let formattedText = text.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
    msgDiv.innerHTML = formattedText;
    
    chatMessages.appendChild(msgDiv);
    chatMessages.scrollTop = chatMessages.scrollHeight;
  };

  // Helper: Mostrar Indicador de Escritura
  let typingIndicator = null;
  const showTyping = () => {
    if (typingIndicator) return;
    
    typingIndicator = document.createElement("div");
    typingIndicator.classList.add("chat-typing");
    typingIndicator.innerHTML = "<span></span><span></span><span></span>";
    
    chatMessages.appendChild(typingIndicator);
    chatMessages.scrollTop = chatMessages.scrollHeight;
  };

  const removeTyping = () => {
    if (typingIndicator) {
      typingIndicator.remove();
      typingIndicator = null;
    }
  };

  // Helper: Enviar respuesta simulada del bot
  const botReply = async (text, options = [], delayMs = 1000) => {
    showTyping();
    await new Promise(resolve => setTimeout(resolve, delayMs));
    removeTyping();
    addChatMsg(text, "bot");
    renderOptions(options);
  };

  // Helper: Renderizar Opciones Rápidas
  const renderOptions = (options) => {
    chatOptions.innerHTML = "";
    if (!options || options.length === 0) return;

    options.forEach(opt => {
      const btn = document.createElement("button");
      btn.classList.add("chat-option-btn");
      btn.textContent = opt.text;
      btn.addEventListener("click", () => handleUserAction(opt.text, opt.value));
      chatOptions.appendChild(btn);
    });
  };

  // Inicializar conversación
  const initChatFlow = async () => {
    chatState.step = "init";
    await botReply("¡Hola! 👋 Soy AljarafeBot, el asistente virtual de **Construcciones y Reformas Aljarafe**.", [], 600);
    await botReply("Estoy aquí para ayudarte a estimar tu reforma o resolver tus dudas. ¿Qué te gustaría hacer hoy?", [
      { text: "📱 Estimar un presupuesto", value: "estimate" },
      { text: "📞 Solicitar llamada telefónica", value: "call_me" },
      { text: "💬 Hacer una pregunta", value: "question" }
    ], 800);
  };

  // Manejar acciones del usuario (desde botones rápidos o texto libre)
  const handleUserAction = async (userText, value) => {
    // Añadir el mensaje del usuario al chat
    addChatMsg(userText, "user");
    chatOptions.innerHTML = ""; // Limpiar opciones

    // Retardo sutil antes de que responda el Bot
    await new Promise(resolve => setTimeout(resolve, 300));

    const step = chatState.step;
    
    if (step === "init") {
      if (value === "estimate") {
        chatState.step = "reform_type";
        await botReply("¡Excelente elección! Vamos a calcular una estimación. ¿Qué tipo de obra tienes en mente?", [
          { text: "🏠 Reforma Integral", value: "integral" },
          { text: "🍳 Reforma de Cocina", value: "cocina" },
          { text: "🛁 Reforma de Baño", value: "bano" },
          { text: "🏢 Local u Oficina", value: "oficina" },
          { text: "🏊 Piscina / Exterior", value: "piscina" }
        ]);
      } else if (value === "call_me") {
        chatState.step = "call_name";
        await botReply("¡Perfecto! Te llamamos nosotros. Para empezar, ¿cómo te llamas?");
      } else if (value === "question") {
        chatState.step = "question_text";
        await botReply("Cuéntanos, ¿cuál es tu consulta? Escríbela a continuación:");
      } else {
        // Respuesta comodín
        await botReply("Por favor, selecciona una de las opciones rápidas de arriba para continuar.", [
          { text: "📱 Estimar un presupuesto", value: "estimate" },
          { text: "📞 Solicitar llamada telefónica", value: "call_me" },
          { text: "💬 Hacer una pregunta", value: "question" }
        ]);
      }
    } 
    
    // FLUJO ESTIMACIÓN DE PRESUPUESTO
    else if (step === "reform_type") {
      chatState.data.type = value || "integral";
      chatState.step = "reform_size";
      await botReply("Entendido. ¿De cuántos metros cuadrados (m²) es aproximadamente el espacio a reformar?", [
        { text: "Menos de 40 m²", value: "30" },
        { text: "Entre 40 y 80 m²", value: "60" },
        { text: "Entre 80 y 130 m²", value: "100" },
        { text: "Más de 130 m²", value: "160" }
      ]);
    } 
    else if (step === "reform_size") {
      const sizeVal = parseInt(value || userText.replace(/[^0-9]/g, "")) || 80;
      chatState.data.size = sizeVal;
      chatState.step = "lead_name";
      await botReply(`¡Estupendo! ${sizeVal} m² registrados. Para poder calcular la cotización y agendar una visita técnica gratuita, ¿cuál es tu nombre?`);
    } 
    else if (step === "lead_name") {
      chatState.data.name = userText;
      chatState.step = "lead_phone";
      await botReply(`Gracias, **${userText}**. ¿A qué número de teléfono te podemos llamar para concretar los detalles?`);
    } 
    else if (step === "lead_phone") {
      chatState.data.phone = userText;
      chatState.step = "finished";
      
      // Realizar el cálculo usando la fórmula de la calculadora
      const type = chatState.data.type;
      const m2 = chatState.data.size;
      const formula = budgetFormulas[type] || budgetFormulas.integral;
      const total = formula.base + (m2 * formula.multiplier);
      
      const formattedPrice = new Intl.NumberFormat("es-ES", {
        style: "currency",
        currency: "EUR",
        maximumFractionDigits: 0
      }).format(total);

      // Encontrar el texto del tipo de reforma para el mensaje final
      let typeText = "Reforma Integral";
      if (reformaType) {
        const option = Array.from(reformaType.options).find(o => o.value === type);
        if (option) typeText = option.text;
      }

      await botReply("¡Cálculo completado! 🎉");
      await botReply(`Para una **${typeText}** de **${m2} m²**, el presupuesto estimado es de aproximadamente **${formattedPrice}**.`);
      await botReply(`Un técnico de **Construcciones y Reformas Aljarafe** se pondrá en contacto contigo al **${chatState.data.phone}** en menos de 24 horas para darte un asesoramiento y presupuesto final exacto sin compromiso. ¡Muchas gracias, ${chatState.data.name}!`);
      
      // Guardar lead desde el chatbot
      saveLead({
        name: chatState.data.name,
        phone: chatState.data.phone,
        email: "",
        type: type,
        size: m2,
        price: total,
        comments: "Presupuesto calculado desde el Asistente Virtual",
        source: "Chatbot"
      });
      
      // Rellenar dinámicamente el formulario real de la web
      const nameInput = document.getElementById("name");
      const phoneInput = document.getElementById("phone");
      const sizeInput = document.getElementById("size-slider");
      const typeSelect = document.getElementById("reforma-type");
      
      if (nameInput) nameInput.value = chatState.data.name;
      if (phoneInput) phoneInput.value = chatState.data.phone;
      if (typeSelect) {
        typeSelect.value = type;
        if (typeof calculateBudget === "function") calculateBudget();
      }
      if (sizeInput) {
        sizeInput.value = m2;
        if (typeof calculateBudget === "function") calculateBudget();
      }
      
      // Mostrar botón de reinicio
      await botReply("¿Quieres realizar otra consulta?", [
        { text: "🔄 Volver al inicio", value: "restart" }
      ]);
    }

    // FLUJO LLAMADA DIRECTA
    else if (step === "call_name") {
      chatState.data.name = userText;
      chatState.step = "call_phone";
      await botReply(`Un placer, **${userText}**. ¿Cuál es tu teléfono de contacto?`);
    }
    else if (step === "call_phone") {
      chatState.data.phone = userText;
      chatState.step = "finished";
      
      // Guardar lead desde el chatbot (solicitud de llamada)
      saveLead({
        name: chatState.data.name,
        phone: chatState.data.phone,
        email: "",
        type: "integral",
        size: 0,
        price: 0,
        comments: "Solicitud de llamada directa desde el Asistente Virtual",
        source: "Chatbot"
      });

      await botReply("¡Perfecto! Hemos registrado tu solicitud de llamada.");
      await botReply(`Un especialista de nuestro equipo te llamará al **${chatState.data.phone}** en las próximas horas laborables. ¡Muchas gracias!`);
      
      // Autorellenar formulario
      const nameInput = document.getElementById("name");
      const phoneInput = document.getElementById("phone");
      if (nameInput) nameInput.value = chatState.data.name;
      if (phoneInput) phoneInput.value = chatState.data.phone;

      // Mostrar botón de reinicio
      await botReply("¿Quieres realizar otra consulta?", [
        { text: "🔄 Volver al inicio", value: "restart" }
      ]);
    }

    // FLUJO PREGUNTA TÉCNICA
    else if (step === "question_text") {
      chatState.data.question = userText;
      chatState.step = "question_contact";
      await botReply("De acuerdo, tomamos nota de tu consulta. ¿A qué teléfono o correo te enviamos la respuesta?");
    }
    else if (step === "question_contact") {
      chatState.data.contact = userText;
      chatState.step = "finished";
      
      // Guardar lead desde el chatbot (consulta o pregunta)
      saveLead({
        name: "Consulta Virtual",
        phone: userText.includes("@") ? "" : userText,
        email: userText.includes("@") ? userText : "",
        type: "integral",
        size: 0,
        price: 0,
        comments: `Pregunta: "${chatState.data.question}"`,
        source: "Chatbot"
      });

      await botReply("¡Recibido! Procesando tu consulta...");
      await botReply(`Nos pondremos en contacto contigo a través de **${chatState.data.contact}** lo antes posible para responder a tu duda. ¡Gracias por escribirnos!`);
      
      // Autorellenar comentarios del formulario
      const commentsInput = document.getElementById("comments");
      if (commentsInput) commentsInput.value = `Consulta desde el Chatbot: "${chatState.data.question}" | Contacto: ${chatState.data.contact}`;

      // Mostrar botón de reinicio
      await botReply("¿Quieres realizar otra consulta?", [
        { text: "🔄 Volver al inicio", value: "restart" }
      ]);
    }
    
    // REINICIO
    else if (step === "finished") {
      if (value === "restart" || userText.toLowerCase().includes("inicio") || userText.toLowerCase().includes("volver")) {
        chatState.step = "init";
        chatState.data = { type: "", size: 80, name: "", phone: "", contact: "", question: "" };
        chatMessages.innerHTML = "";
        initChatFlow();
      } else {
        await botReply("He terminado de procesar tu solicitud. ¿Te gustaría volver a empezar?", [
          { text: "🔄 Volver al inicio", value: "restart" }
        ]);
      }
    }
  };

  // Enviar mensaje manual por texto
  if (chatInputForm) {
    chatInputForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const text = chatUserInput.value.trim();
      if (!text) return;
      
      chatUserInput.value = "";
      
      // Procesar texto libre en base al paso actual
      handleUserAction(text);
    });
  }
});
