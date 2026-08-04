"use strict";


/* Mobile navigation ---------------------------------------- */

const menuButton = document.querySelector(
  ".mobile-menu-button"
);

const navigation = document.querySelector(
  "#main-navigation"
);

const navigationLinks = document.querySelectorAll(
  "#main-navigation .nav-link"
);

const mobileBreakpoint = window.matchMedia(
  "(max-width: 600px)"
);

let animationCleanupTimer;


/**
 * Enables menu animation temporarily.
 */
function enableMenuAnimation() {
  if (!navigation) {
    return;
  }

  window.clearTimeout(animationCleanupTimer);

  navigation.classList.add("is-animating");
}


/**
 * Removes the animation class after the transition finishes.
 *
 * This means resizing across the mobile breakpoint does not
 * animate the menu from its desktop state into its hidden state.
 */
function scheduleAnimationCleanup() {
  if (!navigation) {
    return;
  }

  window.clearTimeout(animationCleanupTimer);

  animationCleanupTimer = window.setTimeout(() => {
    navigation.classList.remove("is-animating");
  }, 350);
}


/**
 * Opens the mobile navigation menu.
 */
function openMenu() {
  if (
    !menuButton ||
    !navigation ||
    !mobileBreakpoint.matches
  ) {
    return;
  }

  enableMenuAnimation();

  /*
    Allow the browser to apply the animation class before
    changing the menu to its open state.
  */
  window.requestAnimationFrame(() => {
    navigation.classList.add("is-open");
    menuButton.classList.add("is-open");

    menuButton.setAttribute(
      "aria-expanded",
      "true"
    );

    menuButton.setAttribute(
      "aria-label",
      "Close navigation menu"
    );

    scheduleAnimationCleanup();
  });
}


/**
 * Closes the mobile navigation menu.
 *
 * Setting animate to false closes it immediately. This is used
 * during breakpoint changes to avoid the resize flicker.
 */
function closeMenu(animate = true) {
  if (!menuButton || !navigation) {
    return;
  }

  window.clearTimeout(animationCleanupTimer);

  if (animate && mobileBreakpoint.matches) {
    enableMenuAnimation();
  } else {
    navigation.classList.remove("is-animating");
  }

  navigation.classList.remove("is-open");
  menuButton.classList.remove("is-open");

  menuButton.setAttribute(
    "aria-expanded",
    "false"
  );

  menuButton.setAttribute(
    "aria-label",
    "Open navigation menu"
  );

  if (animate && mobileBreakpoint.matches) {
    scheduleAnimationCleanup();
  }
}


/**
 * Switches between the open and closed states.
 */
function toggleMenu() {
  if (!navigation) {
    return;
  }

  const menuIsOpen =
    navigation.classList.contains("is-open");

  if (menuIsOpen) {
    closeMenu(true);
  } else {
    openMenu();
  }
}


/**
 * Immediately resets the menu when crossing between desktop
 * and mobile layouts.
 */
function handleBreakpointChange() {
  closeMenu(false);
}


if (menuButton && navigation) {
  menuButton.addEventListener(
    "click",
    toggleMenu
  );


  /*
    Close after selecting a page link.
  */
  navigationLinks.forEach((link) => {
    link.addEventListener(
      "click",
      () => closeMenu(true)
    );
  });


  /*
    Close when clicking outside the navbar.
  */
  document.addEventListener(
    "click",
    (event) => {
      const clickedElement =
        event.target instanceof Element
          ? event.target
          : null;

      const clickedInsideNavbar =
        clickedElement?.closest(".navbar-wrapper");

      if (!clickedInsideNavbar) {
        closeMenu(true);
      }
    }
  );


  /*
    Close with the Escape key.
  */
  document.addEventListener(
    "keydown",
    (event) => {
      if (
        event.key === "Escape" &&
        navigation.classList.contains("is-open")
      ) {
        closeMenu(true);
        menuButton.focus();
      }
    }
  );


  /*
    Reset immediately whenever the responsive breakpoint changes.
  */
  if (
    typeof mobileBreakpoint.addEventListener === "function"
  ) {
    mobileBreakpoint.addEventListener(
      "change",
      handleBreakpointChange
    );
  } else {
    /*
      Fallback for older Safari versions.
    */
    mobileBreakpoint.addListener(
      handleBreakpointChange
    );
  }


  /*
    Ensure the menu begins in a clean closed state.
  */
  closeMenu(false);
}



/* Gallery lightbox ----------------------------------------- */

const galleryImageButtons = document.querySelectorAll(
  ".gallery-image-button"
);

const galleryLightbox = document.querySelector(
  ".gallery-lightbox"
);

if (galleryImageButtons.length > 0 && galleryLightbox) {

  const lightboxImage = galleryLightbox.querySelector(
    ".gallery-lightbox-image"
  );

  const lightboxCaption = galleryLightbox.querySelector(
    ".gallery-lightbox-caption"
  );

  const lightboxCloseButton = galleryLightbox.querySelector(
    ".gallery-lightbox-close"
  );

  const lightboxBackground = galleryLightbox.querySelector(
    ".gallery-lightbox-background"
  );

  let previouslyFocusedElement = null;


  /* Open the lightbox */

  function openGalleryLightbox(button) {

    const selectedImage = button.querySelector(
      ".gallery-image"
    );

    const galleryItem = button.closest(
      ".gallery-item"
    );

    const selectedCaption = galleryItem?.querySelector(
      ".gallery-item-caption"
    );

    if (!selectedImage) {
      return;
    }

    previouslyFocusedElement = button;

    lightboxImage.src = selectedImage.src;
    lightboxImage.alt = selectedImage.alt;

    lightboxCaption.textContent =
      selectedCaption?.textContent.trim() || selectedImage.alt;

    galleryLightbox.classList.add("is-open");

    galleryLightbox.setAttribute(
      "aria-hidden",
      "false"
    );

    document.body.classList.add(
      "gallery-lightbox-open"
    );

    lightboxCloseButton.focus();

  }


  /* Close the lightbox */

  function closeGalleryLightbox() {

    galleryLightbox.classList.remove("is-open");

    galleryLightbox.setAttribute(
      "aria-hidden",
      "true"
    );

    document.body.classList.remove(
      "gallery-lightbox-open"
    );

    lightboxImage.src = "";
    lightboxImage.alt = "";

    lightboxCaption.textContent = "";

    if (previouslyFocusedElement) {
      previouslyFocusedElement.focus();
    }

  }


  /* Open the selected gallery image */

  galleryImageButtons.forEach((button) => {

    button.addEventListener("click", () => {
      openGalleryLightbox(button);
    });

  });


  /* Close using the close button */

  lightboxCloseButton.addEventListener(
    "click",
    closeGalleryLightbox
  );


  /* Close by selecting the dimmed background */

  lightboxBackground.addEventListener(
    "click",
    closeGalleryLightbox
  );


  /* Close with the Escape key */

  document.addEventListener("keydown", (event) => {

    const lightboxIsOpen =
      galleryLightbox.classList.contains("is-open");

    if (event.key === "Escape" && lightboxIsOpen) {
      closeGalleryLightbox();
    }

  });

}

