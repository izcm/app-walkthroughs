// demo-only CSS: injected into the app during the walkthrough, and into the playground
export const WALKTHROUGH_CSS = `
  @import url("https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@400;500;600;700&family=Inter:wght@300;400;500;600;700&family=Newsreader:ital,opsz,wght@0,6..72,200..800;1,6..72,200..800&display=swap");

  .walkthrough-outline {
    outline: 2px solid var(--accent);
    outline-offset: -2px;
  }

  @keyframes walkthrough-border-flash {
    0%,
    100% {
      outline-color: transparent;
    }

    50% {
      outline-color: var(--accent);
    }
  } 

  .walkthrough-flash {
   animation: walkthrough-border-flash 1s ease-in-out infinite;
  }

  .walkthrough-text {
    position: fixed;
    z-index: 1000000; /* above the overlays */
    transform: translate(-50%, -50%);
    max-width: min(40rem, 90vw);
    padding: 1.5rem 2rem;
    background: var(--raised);
    border: 2px solid var(--accent);
    border-left-width: 8px;
    border-radius: 12px;
    box-shadow:
      0 0 0 6px color-mix(in srgb, var(--accent) 20%, transparent),
    color: var(--fg);
    text-align: center;
    font-size: 2rem;
    font-weight: 600;
    line-height: 1.3;
    animation: fadeIn 0.3s ease-out;
  }

  .walkthrough-section {
    z-index: 1000000; /* above the backdrop overlay */
    max-width: none;
    padding: 2.5rem 4rem;
    border-left-width: 2px;
    border-radius: 24px;
    font-size: 4rem;
    font-weight: 800;
    letter-spacing: 0.04em;
    text-transform: uppercase;
  }

  .fade-in {
    animation: fadeIn 0.5s ease-in forwards;
  }

  @keyframes fadeIn {
    from {
      opacity: 0;
    }
    to {
      opacity: 1;
    }
  }

  .fade-out {
    animation: fadeOut 0.5s ease-out forwards;
  }

  @keyframes fadeOut {
    from {
      opacity: 1;
    }
    to {
      opacity: 0;
    }
  }

  .slide-in-up {
    animation: slideInUp 0.6s ease-out forwards;
  }

  @keyframes slideInUp {
    from {
      transform: translateY(100vh);
    }
    to {
      transform: translateY(0);
    }
  }

  .slide-in-left {
    animation: slideInLeft 0.6s ease-out forwards;
  }

  @keyframes slideInLeft {
    from {
      transform: translateX(-100vw);
    }
    to {
      transform: translateX(0);
    }
  }

  .slide-out-right {
    animation: slideOutRight 0.6s ease-in forwards;
  }

  /* keeps walkthrough-text's -50% centering on y */
  @keyframes slideOutRight {
    from {
      transform: translate(-50%, -50%);
    }
    to {
      transform: translate(100vw, -50%);
    }
  }
`;
