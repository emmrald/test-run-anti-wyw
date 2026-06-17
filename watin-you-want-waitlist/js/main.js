/* ==========================================================================
   Watin You Want - Waitlist Interactive Logic
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  initScrollReveal();
  initPhoneClock();
  initLiveCounter();
  initWaitlistForm();
});

/* --- Scroll Reveal Animations --- */
function initScrollReveal() {
  const revealElements = document.querySelectorAll('.reveal-fade');
  
  const observerOptions = {
    root: null, // viewport
    rootMargin: '0px',
    threshold: 0.15 // trigger when 15% of element is visible
  };
  
  const observer = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('active');
        // Once revealed, no need to track it anymore
        observer.unobserve(entry.target);
      }
    });
  }, observerOptions);
  
  revealElements.forEach(element => {
    observer.observe(element);
  });
}

/* --- Phone Mockup Clock --- */
function initPhoneClock() {
  const clockElement = document.getElementById('mockup-time');
  if (!clockElement) return;

  function updateClock() {
    const now = new Date();
    let hours = now.getHours();
    let minutes = now.getMinutes();
    
    // Format minutes to always have 2 digits
    minutes = minutes < 10 ? '0' + minutes : minutes;
    
    // 12-hour format or just H:MM
    clockElement.textContent = `${hours}:${minutes}`;
  }

  updateClock();
  // Update time every 30 seconds
  setInterval(updateClock, 30000);
}

/* --- Live Counter Tracker --- */
function initLiveCounter() {
  const counterElement = document.getElementById('live-count');
  if (!counterElement) return;

  // Key in localStorage
  const STORAGE_KEY_COUNT = 'watin_waitlist_total_count';
  const STARTING_COUNT = 1452;

  // Retrieve current count
  let currentCount = localStorage.getItem(STORAGE_KEY_COUNT);
  if (!currentCount) {
    currentCount = STARTING_COUNT;
    localStorage.setItem(STORAGE_KEY_COUNT, currentCount);
  } else {
    currentCount = parseInt(currentCount, 10);
  }

  // Set initial display
  counterElement.textContent = currentCount.toLocaleString();

  // Tick up the counter randomly to simulate live signups
  function tickUp() {
    // Add 1, 2, or 3 signups
    const increment = Math.floor(Math.random() * 3) + 1;
    currentCount += increment;
    localStorage.setItem(STORAGE_KEY_COUNT, currentCount);
    
    // Smooth text swap animation
    counterElement.style.transition = 'transform 0.2s ease, opacity 0.2s ease';
    counterElement.style.transform = 'scale(1.15)';
    counterElement.style.opacity = '0.5';
    
    setTimeout(() => {
      counterElement.textContent = currentCount.toLocaleString();
      counterElement.style.transform = 'scale(1)';
      counterElement.style.opacity = '1';
    }, 200);

    // Schedule next tick between 10 and 25 seconds
    const nextTickMs = (Math.random() * 15 + 10) * 1000;
    setTimeout(tickUp, nextTickMs);
  }

  // Start the ticking sequence in 12 seconds
  setTimeout(tickUp, 12000);
}

/* --- Waitlist Form Logic & Success States --- */
function initWaitlistForm() {
  const form = document.getElementById('waitlist-form');
  const nameInput = document.getElementById('user-name');
  const emailInput = document.getElementById('user-email');
  const submitBtn = document.getElementById('submit-btn');
  const nameError = document.getElementById('name-error');
  const emailError = document.getElementById('email-error');
  
  const successContainer = document.getElementById('waitlist-success');
  const registeredName = document.getElementById('registered-name');
  const queueNumberElement = document.getElementById('queue-number');
  const resetBtn = document.getElementById('reset-form-btn');
  
  const notificationToast = document.getElementById('app-notification-toast');
  const whatsappShare = document.getElementById('share-whatsapp');
  const twitterShare = document.getElementById('share-twitter');

  if (!form) return;

  // LocalStorage keys
  const STORAGE_KEY_REGISTRATIONS = 'watin_waitlist_registrations';
  const STORAGE_KEY_COUNT = 'watin_waitlist_total_count';

  // Input listeners to clear errors on type
  nameInput.addEventListener('input', () => clearError(nameInput, nameError));
  emailInput.addEventListener('input', () => clearError(emailInput, emailError));

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    
    // Validate fields
    const isNameValid = validateName();
    const isEmailValid = validateEmail();
    
    if (!isNameValid || !isEmailValid) {
      return; // Stop submission if invalid
    }
    
    // Add loading indicator to button
    submitBtn.classList.add('loading');
    submitBtn.disabled = true;

    // Simulate Network Request Delay
    setTimeout(() => {
      const nameValue = nameInput.value.trim();
      const emailValue = emailInput.value.trim().toLowerCase();
      
      // Save Registration
      let registrations = JSON.parse(localStorage.getItem(STORAGE_KEY_REGISTRATIONS)) || [];
      
      // Check if email already registered
      let existingUser = registrations.find(u => u.email === emailValue);
      let userPosition;
      
      if (existingUser) {
        userPosition = existingUser.position;
      } else {
        // Increment global counter
        let currentCount = parseInt(localStorage.getItem(STORAGE_KEY_COUNT), 10) || 1452;
        currentCount += 1;
        localStorage.setItem(STORAGE_KEY_COUNT, currentCount);
        
        userPosition = currentCount;
        
        // Save new user
        registrations.push({
          name: nameValue,
          email: emailValue,
          position: userPosition,
          timestamp: new Date().toISOString()
        });
        localStorage.setItem(STORAGE_KEY_REGISTRATIONS, JSON.stringify(registrations));
        
        // Update live counter label immediately
        const counterElement = document.getElementById('live-count');
        if (counterElement) {
          counterElement.textContent = currentCount.toLocaleString();
        }
      }

      // Display ticket number formatted
      queueNumberElement.textContent = `#${userPosition.toLocaleString()}`;
      registeredName.textContent = nameValue;

      // Populate Social Share Links
      const pageUrl = window.location.href;
      const shareText = `I just joined the waitlist for Watin You Want food delivery launching in Warri! Reserve your slot early to get 20% off: ${pageUrl}`;
      
      whatsappShare.href = `https://api.whatsapp.com/send?text=${encodeURIComponent(shareText)}`;
      twitterShare.href = `https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}`;

      // Swap views: hide form, show success
      form.classList.add('hide');
      successContainer.classList.remove('hide');
      
      // Reset button loading state
      submitBtn.classList.remove('loading');
      submitBtn.disabled = false;

      // Visual effects: Trigger Confetti
      startConfetti();

      // Trigger Phone Mockup Notification toast
      triggerNotificationToast(nameValue);

    }, 1200); // 1.2 seconds simulated API wait
  });

  // Reset form to register another email
  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      form.reset();
      successContainer.classList.add('hide');
      form.classList.remove('hide');
      
      // Clear notification toast
      if (notificationToast) {
        notificationToast.classList.remove('show', 'shake');
      }
    });
  }

  // --- Form Validation Helpers ---
  function validateName() {
    const value = nameInput.value.trim();
    if (value.length === 0) {
      showError(nameInput, nameError, 'Please enter your name');
      return false;
    } else if (value.length < 2) {
      showError(nameInput, nameError, 'Name must be at least 2 characters long');
      return false;
    }
    clearError(nameInput, nameError);
    return true;
  }

  function validateEmail() {
    const value = emailInput.value.trim();
    const emailPattern = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    
    if (value.length === 0) {
      showError(emailInput, emailError, 'Please enter your email address');
      return false;
    } else if (!emailPattern.test(value)) {
      showError(emailInput, emailError, 'Please enter a valid email address');
      return false;
    }
    clearError(emailInput, emailError);
    return true;
  }

  function showError(input, errorElement, message) {
    input.style.borderColor = '#c94040';
    errorElement.textContent = message;
    errorElement.classList.add('active');
  }

  function clearError(input, errorElement) {
    input.style.borderColor = '';
    errorElement.classList.remove('active');
    // Clear text after transition finishes
    setTimeout(() => {
      if (!errorElement.classList.contains('active')) {
        errorElement.textContent = '';
      }
    }, 200);
  }

  // --- Phone Notification preview animator ---
  function triggerNotificationToast(userName) {
    if (!notificationToast) return;
    
    // Customize text slightly with user name
    const notifText = notificationToast.querySelector('.notif-text');
    if (notifText) {
      notifText.innerHTML = `Get ready to chop correct food, <strong>${userName}</strong>! Your early access is confirmed.`;
    }

    // Scroll to the notification container so they can see it animate
    const previewSection = document.getElementById('preview');
    if (previewSection) {
      previewSection.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }

    // Slide down notification toast after short delay
    setTimeout(() => {
      notificationToast.classList.add('show');
      
      // Shake the notification slightly to catch eye
      setTimeout(() => {
        notificationToast.classList.add('shake');
      }, 700);

    }, 850);
  }
}

/* --- Premium Canvas Confetti System (No external dependencies) --- */
let confettiInterval;
function startConfetti() {
  const canvas = document.getElementById('confetti-canvas');
  if (!canvas) return;

  const ctx = canvas.getContext('2d');
  let animationFrameId;

  // Set canvas scale to fit viewport
  function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }
  resizeCanvas();
  window.addEventListener('resize', resizeCanvas);

  const colors = [
    '#548A4E', // Accent Green
    '#1F3C33', // Dark Green
    '#E2EDB6', // Lime Cream
    '#FFC107', // Gold/yellow
    '#E91E63', // Bright Pink
    '#00BCD4'  // Teal cyan
  ];

  const particleCount = 150;
  const particles = [];

  // Initialize particles
  for (let i = 0; i < particleCount; i++) {
    particles.push({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height - canvas.height, // start above viewport
      r: Math.random() * 6 + 4, // radius/size
      d: Math.random() * particleCount, // density
      color: colors[Math.floor(Math.random() * colors.length)],
      tilt: Math.random() * 10 - 5,
      tiltAngleIncremental: Math.random() * 0.07 + 0.02,
      tiltAngle: 0
    });
  }

  let duration = 4000; // run for 4 seconds
  let startTime = Date.now();

  function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    let remainingTime = duration - (Date.now() - startTime);
    if (remainingTime <= 0) {
      // Fade out particles slowly at the end
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      window.removeEventListener('resize', resizeCanvas);
      cancelAnimationFrame(animationFrameId);
      return;
    }

    particles.forEach((p, index) => {
      p.tiltAngle += p.tiltAngleIncremental;
      p.y += (Math.cos(p.d) + 3 + p.r / 2) / 2; // gravity fall speed
      p.x += Math.sin(p.tiltAngle) * 1.5; // sway back and forth
      p.tilt = Math.sin(p.tiltAngle - index / 3) * 15;

      // Draw particle (styled like tiny rectangular ribbons)
      ctx.beginPath();
      ctx.lineWidth = p.r * 2;
      ctx.strokeStyle = p.color;
      ctx.moveTo(p.x + p.tilt + p.r, p.y);
      ctx.lineTo(p.x + p.tilt, p.y + p.tilt + p.r);
      ctx.stroke();

      // Recycle particles that fall off bottom screen
      if (p.y > canvas.height) {
        if (remainingTime > 1500) { // only recycle if we have ample time left
          p.x = Math.random() * canvas.width;
          p.y = -20;
          p.tilt = Math.random() * 10 - 5;
        }
      }
    });

    animationFrameId = requestAnimationFrame(draw);
  }

  draw();
}
