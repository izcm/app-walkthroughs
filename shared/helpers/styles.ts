// demo-only CSS: injected into the app during the walkthrough, and into the playground
export const WALKTHROUGH_CSS = `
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
    z-index: 10000;
    transform: translate(-50%, -50%);
    max-width: min(40rem, 90vw);
    padding: 1.5rem 2rem;
    background: var(--raised);
    border: 2px solid var(--accent);
    border-left-width: 8px;
    border-radius: 12px;
    box-shadow:
      0 0 0 6px color-mix(in srgb, var(--accent) 20%, transparent),
      0 20px 50px rgba(0, 0, 0, 0.35);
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
`;
