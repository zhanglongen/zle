"use strict";

// 中国移动网页元素设计项目｜24002060418 张珑恩｜姓名缩写 ZLE
const navToggle = document.querySelector(".nav-toggle");
const primaryNav = document.querySelector(".primary-nav");
const navLinks = [...document.querySelectorAll(".nav-link")];
const bottomNavLinks = [...document.querySelectorAll("[data-bottom-nav-link]")];
const pageLinks = [...navLinks, ...bottomNavLinks];
const sections = [...document.querySelectorAll("main > section")];
const supportDialog = document.querySelector(".support-dialog");
const dialogClose = document.querySelector(".dialog-close");
const dialogConfirm = document.querySelector(".dialog-confirm");
const dialogMessage = document.querySelector(".dialog-message");
const supportButton = document.querySelector("[data-open-support]");
const planButtons = [...document.querySelectorAll("[data-plan]")];

function closeNavigation() {
  navToggle.setAttribute("aria-expanded", "false");
  navToggle.querySelector(".sr-only").textContent = "打开导航菜单";
  primaryNav.classList.remove("is-open");
  document.body.classList.remove("nav-open");
}

function openNavigation() {
  navToggle.setAttribute("aria-expanded", "true");
  navToggle.querySelector(".sr-only").textContent = "关闭导航菜单";
  primaryNav.classList.add("is-open");
  document.body.classList.add("nav-open");
}

navToggle.addEventListener("click", () => {
  const isOpen = navToggle.getAttribute("aria-expanded") === "true";
  if (isOpen) {
    closeNavigation();
  } else {
    openNavigation();
  }
});

pageLinks.forEach((link) => {
  link.addEventListener("click", closeNavigation);
});

window.addEventListener("resize", () => {
  if (window.innerWidth > 920) {
    closeNavigation();
  }
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && primaryNav.classList.contains("is-open")) {
    closeNavigation();
    navToggle.focus();
  }
});

if ("IntersectionObserver" in window) {
  const sectionObserver = new IntersectionObserver(
    (entries) => {
      const visibleEntries = entries
        .filter((entry) => entry.isIntersecting)
        .sort((a, b) => b.intersectionRatio - a.intersectionRatio);

      if (!visibleEntries.length) {
        return;
      }

      const activeSection = visibleEntries[0].target;
      pageLinks.forEach((link) => {
        const isActive = link.getAttribute("href") === `#${activeSection.id}`;
        link.classList.toggle("is-active", isActive);
        if (isActive) {
          link.setAttribute("aria-current", "page");
        } else {
          link.removeAttribute("aria-current");
        }
      });
    },
    {
      rootMargin: "-24% 0px -60% 0px",
      threshold: [0, 0.15, 0.35],
    },
  );

  sections.forEach((section) => sectionObserver.observe(section));
}

function showSupportMessage(planName = "") {
  if (planName) {
    dialogMessage.textContent =
      `${planName}为课程项目中的演示套餐，请以中国移动官方渠道公布的资费为准。` +
      "实际业务可拨打 10086 或前往官方营业厅咨询。";
  } else {
    dialogMessage.textContent =
      "课程项目演示页面，实际业务请联系中国移动客服热线 10086 或前往官方营业厅。";
  }

  if (typeof supportDialog.showModal === "function") {
    supportDialog.showModal();
  } else {
    supportDialog.setAttribute("open", "");
  }
}

function hideSupportMessage() {
  if (typeof supportDialog.close === "function") {
    supportDialog.close();
  } else {
    supportDialog.removeAttribute("open");
  }
}

planButtons.forEach((button) => {
  button.addEventListener("click", () => {
    showSupportMessage(button.dataset.plan);
  });
});

supportButton.addEventListener("click", () => showSupportMessage());
dialogClose.addEventListener("click", hideSupportMessage);
dialogConfirm.addEventListener("click", hideSupportMessage);

supportDialog.addEventListener("click", (event) => {
  const bounds = supportDialog.getBoundingClientRect();
  const clickedOutside =
    event.clientX < bounds.left ||
    event.clientX > bounds.right ||
    event.clientY < bounds.top ||
    event.clientY > bounds.bottom;

  if (clickedOutside) {
    hideSupportMessage();
  }
});
