// Enhanced ShadeLA Interactive Script
document.addEventListener('DOMContentLoaded', () => {
  
  // ===== SMOOTH SCROLLING =====
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function(e) {
      const href = this.getAttribute('href');
      if (href && href.startsWith('#') && href.length > 1) {
        e.preventDefault();
        const target = document.querySelector(href);
        if (target) {
          const headerOffset = 80;
          const elementPosition = target.getBoundingClientRect().top;
          const offsetPosition = elementPosition + window.pageYOffset - headerOffset;
          
          window.scrollTo({
            top: offsetPosition,
            behavior: 'smooth'
          });
        }
      }
    });
  });

  // ===== HEADER SCROLL EFFECT =====
  const header = document.querySelector('.site-header');
  let lastScroll = 0;
  
  window.addEventListener('scroll', () => {
    const currentScroll = window.pageYOffset;
    
    if (currentScroll > 100) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
    
    lastScroll = currentScroll;
  });

  // ===== ANIMATED COUNTER FOR STATS =====
  const animateValue = (element, start, end, duration) => {
    const range = end - start;
    const increment = range / (duration / 16); // 60fps
    let current = start;
    
    const timer = setInterval(() => {
      current += increment;
      if (current >= end) {
        element.textContent = end.toLocaleString();
        clearInterval(timer);
      } else {
        element.textContent = Math.floor(current).toLocaleString();
      }
    }, 16);
  };

  // Trigger counter animation when stats come into view
  const observerOptions = {
    threshold: 0.5,
    rootMargin: '0px'
  };

  const statsObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting && !entry.target.classList.contains('animated')) {
        entry.target.classList.add('animated');
        
        const valueElement = entry.target.querySelector('.stat-value');
        const dataValue = valueElement.getAttribute('data-value');
        
        if (dataValue) {
          const targetValue = parseInt(dataValue);
          animateValue(valueElement, 0, targetValue, 2000);
        }
      }
    });
  }, observerOptions);

  document.querySelectorAll('[data-animate]').forEach(stat => {
    statsObserver.observe(stat);
  });

  // ===== FADE-IN ANIMATIONS =====
  const fadeObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
      }
    });
  }, {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
  });

  document.querySelectorAll('[data-fade-in]').forEach(el => {
    fadeObserver.observe(el);
  });

  // ===== TIMELINE ANIMATIONS =====
  const timelineObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry, index) => {
      if (entry.isIntersecting) {
        setTimeout(() => {
          entry.target.classList.add('visible');
        }, index * 200);
      }
    });
  }, {
    threshold: 0.2
  });

  document.querySelectorAll('[data-timeline]').forEach(el => {
    timelineObserver.observe(el);
  });

  // ===== CARD HOVER EFFECTS =====
  document.querySelectorAll('[data-card-hover]').forEach(card => {
    card.addEventListener('mouseenter', function() {
      this.style.transform = 'translateY(-8px) scale(1.02)';
    });
    
    card.addEventListener('mouseleave', function() {
      this.style.transform = 'translateY(0) scale(1)';
    });
  });

  // ===== 3D TILT EFFECT FOR INTERVENTIONS =====
  document.querySelectorAll('[data-tilt]').forEach(card => {
    card.addEventListener('mousemove', function(e) {
      const rect = this.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      
      const centerX = rect.width / 2;
      const centerY = rect.height / 2;
      
      const rotateX = (y - centerY) / 10;
      const rotateY = (centerX - x) / 10;
      
      this.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-8px)`;
    });
    
    card.addEventListener('mouseleave', function() {
      this.style.transform = 'perspective(1000px) rotateX(0) rotateY(0) translateY(0)';
    });
  });

  // ===== SCROLL TO TOP BUTTON =====
  const scrollTopBtn = document.getElementById('scroll-top');
  
  window.addEventListener('scroll', () => {
    if (window.pageYOffset > 500) {
      scrollTopBtn.classList.add('visible');
    } else {
      scrollTopBtn.classList.remove('visible');
    }
  });
  
  scrollTopBtn.addEventListener('click', () => {
    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  });

  // ===== MOBILE MENU TOGGLE =====
  const menuToggle = document.querySelector('.menu-toggle');
  const mainNav = document.querySelector('.main-nav');
  
  if (menuToggle && mainNav) {
    menuToggle.addEventListener('click', () => {
      mainNav.classList.toggle('active');
      menuToggle.classList.toggle('active');
      
      // Animate menu toggle icon
      const spans = menuToggle.querySelectorAll('span');
      if (menuToggle.classList.contains('active')) {
        spans[0].style.transform = 'rotate(45deg) translateY(7px)';
        spans[1].style.opacity = '0';
        spans[2].style.transform = 'rotate(-45deg) translateY(-7px)';
      } else {
        spans[0].style.transform = 'none';
        spans[1].style.opacity = '1';
        spans[2].style.transform = 'none';
      }
    });
    
    // Close menu when clicking nav links
    mainNav.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        mainNav.classList.remove('active');
        menuToggle.classList.remove('active');
        
        const spans = menuToggle.querySelectorAll('span');
        spans[0].style.transform = 'none';
        spans[1].style.opacity = '1';
        spans[2].style.transform = 'none';
      });
    });
  }

  // ===== PDF LINK CONFIGURATION =====
  const pdfLink = document.getElementById('download-pdf');
  if (pdfLink) {
    // Update this filename to match your actual PDF file
    pdfLink.href = 'Shade LA_ Transforming Urban Heat Islands in South Los Angeles Census Tracts 5351.01, 2430, 2382, and 2240.10 through Equitable Shade Structures and Regenerative Design.pdf';
    pdfLink.target = '_blank';
  }

  // ===== PARALLAX EFFECT FOR HERO =====
  const hero = document.querySelector('.hero');
  if (hero) {
    window.addEventListener('scroll', () => {
      const scrolled = window.pageYOffset;
      const parallaxElements = hero.querySelectorAll('.heat-wave');
      
      parallaxElements.forEach((el, index) => {
        const speed = 0.5 + (index * 0.2);
        el.style.transform = `translateY(${scrolled * speed}px)`;
      });
    });
  }

  // ===== ACTIVE NAV LINK HIGHLIGHTING =====
  const sections = document.querySelectorAll('section[id]');
  const navLinks = document.querySelectorAll('.nav-link');
  
  window.addEventListener('scroll', () => {
    let current = '';
    
    sections.forEach(section => {
      const sectionTop = section.offsetTop;
      const sectionHeight = section.clientHeight;
      
      if (window.pageYOffset >= sectionTop - 200) {
        current = section.getAttribute('id');
      }
    });
    
    navLinks.forEach(link => {
      link.classList.remove('active');
      if (link.getAttribute('href') === `#${current}`) {
        link.classList.add('active');
      }
    });
  });

  // ===== ADD SUBTLE ENTRANCE ANIMATIONS TO ALL SECTIONS =====
  const sectionObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.style.opacity = '1';
        entry.target.style.transform = 'translateY(0)';
      }
    });
  }, {
    threshold: 0.1,
    rootMargin: '0px 0px -100px 0px'
  });

  document.querySelectorAll('.section').forEach(section => {
    section.style.opacity = '0';
    section.style.transform = 'translateY(30px)';
    section.style.transition = 'opacity 0.8s ease, transform 0.8s ease';
    sectionObserver.observe(section);
  });

  // ===== EASTER EGG: CLICK LOGO FOR SURPRISE =====
  let clickCount = 0;
  const brand = document.querySelector('.brand');
  
  if (brand) {
    brand.addEventListener('click', () => {
      clickCount++;
      
      if (clickCount === 5) {
        // Create confetti effect
        createConfetti();
        clickCount = 0;
        
        // Show message
        const message = document.createElement('div');
        message.textContent = '🌳 Thanks for exploring ShadeLA! 🌳';
        message.style.cssText = `
          position: fixed;
          top: 50%;
          left: 50%;
          transform: translate(-50%, -50%);
          background: var(--coral);
          color: white;
          padding: 24px 48px;
          border-radius: 16px;
          font-size: 1.5rem;
          font-weight: bold;
          z-index: 1000;
          box-shadow: 0 16px 48px rgba(0,0,0,0.3);
          animation: fade-in-up 0.5s ease;
        `;
        document.body.appendChild(message);
        
        setTimeout(() => {
          message.style.opacity = '0';
          message.style.transform = 'translate(-50%, -50%) scale(0.8)';
          message.style.transition = 'all 0.5s ease';
          setTimeout(() => message.remove(), 500);
        }, 2000);
      }
    });
  }

  // ===== CONFETTI FUNCTION =====
  function createConfetti() {
    const colors = ['#FF6B4A', '#4A90E2', '#48BB78', '#F6AD55'];
    const confettiCount = 50;
    
    for (let i = 0; i < confettiCount; i++) {
      const confetti = document.createElement('div');
      confetti.style.cssText = `
        position: fixed;
        width: 10px;
        height: 10px;
        background: ${colors[Math.floor(Math.random() * colors.length)]};
        left: ${Math.random() * 100}vw;
        top: -10px;
        opacity: 1;
        border-radius: ${Math.random() > 0.5 ? '50%' : '0'};
        z-index: 1000;
        pointer-events: none;
      `;
      document.body.appendChild(confetti);
      
      const duration = 2000 + Math.random() * 1000;
      const rotation = Math.random() * 360;
      
      confetti.animate([
        { transform: `translateY(0) rotate(0deg)`, opacity: 1 },
        { transform: `translateY(100vh) rotate(${rotation}deg)`, opacity: 0 }
      ], {
        duration: duration,
        easing: 'cubic-bezier(0.25, 0.46, 0.45, 0.94)'
      }).onfinish = () => confetti.remove();
    }
  }

  // ===== PERFORMANCE: REDUCE MOTION FOR USERS WHO PREFER IT =====
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  
  if (prefersReducedMotion.matches) {
    document.querySelectorAll('*').forEach(el => {
      el.style.animation = 'none';
      el.style.transition = 'none';
    });
  }

  console.log('🌳 ShadeLA Enhanced - Loaded successfully!');
});
