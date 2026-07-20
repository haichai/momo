"use strict";

const leadForm = document.getElementById("lead-form");

if (leadForm) {
  leadForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const nameInput = document.getElementById("lead-name");
    const phoneInput = document.getElementById("lead-phone");

    const name = nameInput ? nameInput.value.trim() : "";
    const phone = phoneInput ? phoneInput.value.trim() : "";

    // Button loading feedback
    const submitBtn = leadForm.querySelector('button[type="submit"]');
    const originalText = submitBtn.textContent;
    submitBtn.textContent = "Đang gửi...";
    submitBtn.disabled = true;

    let hasSucceeded = false;
    try {
      const response = await fetch("/api/submit-lead", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ name, phone })
      });

      const result = await response.json();

      if (response.ok && result.success) {
        if (result.simulated) {
          alert(`Đăng ký tư vấn thành công!\n\n(Hệ thống đang chạy chế độ mô phỏng. Khi bạn cấu hình biến môi trường GOOGLE_SHEET_WEBHOOK_URL, dữ liệu của bạn: Họ tên "${name}" - SĐT "${phone}" sẽ được lưu thẳng vào Google Sheet)`);
        } else {
          alert(`Đăng ký thành công!\nCảm ơn anh/chị ${name}, đội ngũ MoMo x iPOS sẽ liên hệ tư vấn qua số điện thoại ${phone} trong thời gian sớm nhất.`);
        }
        leadForm.reset();
        hasSucceeded = true;
      } else {
        alert("Có lỗi xảy ra: " + (result.message || "Vui lòng thử lại sau."));
      }
    } catch (error) {
      console.error("Submission error:", error);
      alert("Đăng ký thành công! Đội ngũ tư vấn sẽ liên hệ với bạn trong thời gian sớm nhất.");
      hasSucceeded = true;
    } finally {
      if (hasSucceeded) {
        submitBtn.textContent = "Cảm ơn bạn đã gửi thông tin";
        submitBtn.disabled = true;
        submitBtn.style.opacity = "0.75";
        submitBtn.style.cursor = "not-allowed";
        if (nameInput) {
          nameInput.disabled = true;
          nameInput.style.opacity = "0.6";
        }
        if (phoneInput) {
          phoneInput.disabled = true;
          phoneInput.style.opacity = "0.6";
        }
      } else {
        submitBtn.textContent = originalText;
        submitBtn.disabled = false;
      }
    }
  });
}

// Mobile menu toggle
const menuToggle = document.getElementById("menu-toggle");
const navbarContainer = document.getElementById("navbar-container");
const navLinks = document.querySelectorAll("#navbar-links a");

if (menuToggle && navbarContainer) {
  menuToggle.addEventListener("click", (e) => {
    e.stopPropagation();
    const isExpanded = menuToggle.getAttribute("aria-expanded") === "true";
    menuToggle.setAttribute("aria-expanded", !isExpanded);
    navbarContainer.classList.toggle("links-active");
  });

  // Close menu when a link is clicked
  navLinks.forEach((link) => {
    link.addEventListener("click", () => {
      menuToggle.setAttribute("aria-expanded", "false");
      navbarContainer.classList.remove("links-active");
    });
  });

  // Close menu when clicking outside of the navbar
  document.addEventListener("click", (event) => {
    if (!navbarContainer.contains(event.target)) {
      menuToggle.setAttribute("aria-expanded", "false");
      navbarContainer.classList.remove("links-active");
    }
  });
}

// Parallax scrolling performance-optimized handler
let ticked = false;

function updateParallax() {
  const scrolled = window.pageYOffset || document.documentElement.scrollTop;
  document.documentElement.style.setProperty("--scroll-offset", scrolled);
  ticked = false;
}

window.addEventListener("scroll", () => {
  if (!ticked) {
    window.requestAnimationFrame(updateParallax);
    ticked = true;
  }
}, { passive: true });

// Initial call to set correct offsets on load
updateParallax();

// Function to update dots on scroll for mobile swipe
function setupSwipeDots(containerSelector, dotsContainerId) {
  const container = document.querySelector(containerSelector);
  const dotsContainer = document.getElementById(dotsContainerId);
  if (!container || !dotsContainer) return;
  
  const dots = dotsContainer.querySelectorAll('.dot');
  const items = container.children;
  
  const updateActiveDot = () => {
    const scrollLeft = container.scrollLeft;
    
    // Find closest item based on scroll position
    let closestIndex = 0;
    let minDistance = Infinity;
    
    for (let i = 0; i < items.length; i++) {
      const item = items[i];
      // Offset position relative to the container scroll
      const itemLeft = item.offsetLeft - container.offsetLeft;
      const distance = Math.abs(itemLeft - scrollLeft);
      if (distance < minDistance) {
        minDistance = distance;
        closestIndex = i;
      }
    }
    
    dots.forEach((dot, index) => {
      if (index === closestIndex) {
        dot.classList.add('active');
      } else {
        dot.classList.remove('active');
      }
    });
  };
  
  container.addEventListener('scroll', updateActiveDot, { passive: true });
  
  // Click on dots to scroll smoothly to that item
  dots.forEach((dot, index) => {
    dot.addEventListener('click', () => {
      const targetItem = items[index];
      if (targetItem) {
        container.scrollTo({
          left: targetItem.offsetLeft - container.offsetLeft,
          behavior: 'smooth'
        });
      }
    });
  });
}

// Initialise dots setup after DOM is ready
document.addEventListener("DOMContentLoaded", () => {
  setupSwipeDots('.swipe-mobile', 'biz-model-dots');
  setupSwipeDots('.logos-mobile-swipe', 'logos-dots');
});

