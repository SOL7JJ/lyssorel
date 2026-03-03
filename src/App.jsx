import React, { useEffect, useMemo, useRef, useState } from 'react';

const FORMSPREE_URL = 'https://formspree.io/f/mqedlrnk';
const PLACEHOLDER_IMAGE =
  'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///ywAAAAAAQABAAACAUwAOw==';
const LOGO_SRC = '/logo.JPG';
const HEADER_IMAGE_SRC = '/elyssorel.jpg';
const GUITAR_IMAGE_SRC = '/me.jpg';
const PIANO_IMAGE_SRC = '/me2.jpg';
const MUSIC_THEORY_IMAGE_SRC = '/me3.jpg';
const SHORT_VIDEO_SRC = '/JE TAIME CHORUS.mp4';
const LONG_VIDEO_SRC = "/JET'AIME.mp4";

function App() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [isHeroVideoOpen, setIsHeroVideoOpen] = useState(false);
  const [activeTab, setActiveTab] = useState(1);
  const [currentSlide, setCurrentSlide] = useState(0);
  const [toastMessage, setToastMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [chatInput, setChatInput] = useState('');
  const [isChatLoading, setIsChatLoading] = useState(false);
  const [chatError, setChatError] = useState('');
  const [chatMessages, setChatMessages] = useState([
    {
      role: 'assistant',
      content: 'Hi! I can help with concerts, songwriting, piano or guitar composition, and availability.',
    },
  ]);

  const headerRef = useRef(null);
  const navRef = useRef(null);
  const section1Ref = useRef(null);
  const section2Ref = useRef(null);
  const section3Ref = useRef(null);
  const section4Ref = useRef(null);
  const formRef = useRef(null);
  const chatBodyRef = useRef(null);
  const heroVideoFullscreenRef = useRef(null);

  const slides = useMemo(
    () => [
      {
        header: 'Powerful live performance',
        text: 'Elys Sorel brought deep emotion and energy on stage. The audience was fully engaged from start to finish.',
        name: 'Private Client',
        location: 'London, UK',
      },
      {
        header: 'Top-tier songwriting collaboration',
        text: 'Excellent writing sessions, strong melodies, and clear artistic direction. The songs felt authentic and memorable.',
        name: 'Creative Director',
        location: 'Remote',
      },
      {
        header: 'Professional and reliable',
        text: 'Reliable, musical, and highly creative. From composition to final performance, the quality was outstanding.',
        name: 'Brand Team',
        location: 'London, UK',
      },
    ],
    []
  );

  const currentYear = new Date().getFullYear();
  const maxSlide = slides.length;

  const openModal = (event) => {
    if (event) event.preventDefault();
    setIsModalOpen(true);
    if (typeof window.gtag === 'function') {
      window.gtag('event', 'book_lesson_click');
    }
  };

  const closeModal = () => {
    setIsModalOpen(false);
  };

  const openHeroVideo = () => {
    setIsHeroVideoOpen(true);
  };

  const closeHeroVideo = () => {
    setIsHeroVideoOpen(false);
  };

  const showSuccessMessage = () => {
    setToastMessage('Thanks! Your message has been sent.');
    window.setTimeout(() => setToastMessage(''), 3000);
  };

  const scrollToSection = (sectionRef, event) => {
    if (event) event.preventDefault();
    sectionRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const nextSlide = () => {
    setCurrentSlide((prev) => (prev === maxSlide - 1 ? 0 : prev + 1));
  };

  const prevSlide = () => {
    setCurrentSlide((prev) => (prev === 0 ? maxSlide - 1 : prev - 1));
  };

  const handleFormSubmit = async (event) => {
    event.preventDefault();

    if (!formRef.current) return;

    setIsSubmitting(true);

    try {
      const formData = new FormData(formRef.current);
      const response = await fetch(FORMSPREE_URL, {
        method: 'POST',
        body: formData,
        headers: { Accept: 'application/json' },
      });

      if (!response.ok) {
        window.alert('Sorry, something went wrong. Please try again.');
        return;
      }

      if (typeof window.gtag === 'function') {
        window.gtag('event', 'generate_lead', {
          event_category: 'engagement',
          event_label: 'booking_form',
        });
      }

      formRef.current.reset();
      closeModal();
      showSuccessMessage();
    } catch (_error) {
      window.alert('Network error. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleNavHover = (event, opacity) => {
    const target = event.target;
    if (!target.classList.contains('nav__link')) return;

    const navEl = navRef.current;
    if (!navEl) return;

    const links = navEl.querySelectorAll('.nav__link');
    const logoEl = navEl.querySelector('img');

    links.forEach((link) => {
      if (link !== target) link.style.opacity = opacity;
    });

    if (logoEl) logoEl.style.opacity = opacity;
  };

  const handleChatSubmit = async (event) => {
    event.preventDefault();

    const userMessage = chatInput.trim();
    if (!userMessage || isChatLoading) return;

    const nextMessages = [...chatMessages, { role: 'user', content: userMessage }];
    setChatMessages(nextMessages);
    setChatInput('');
    setChatError('');
    setIsChatLoading(true);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: nextMessages.map((message) => ({
            role: message.role,
            content: message.content,
          })),
        }),
      });

      const raw = await response.text();
      let data = {};
      if (raw) {
        try {
          data = JSON.parse(raw);
        } catch (_parseError) {
          data = {};
        }
      }

      if (!response.ok || !data.reply) {
        let errorMessage = data.error || 'Unable to get an answer right now.';

        if (response.status === 404) {
          errorMessage = 'Chat endpoint not found. On local machine, run with "vercel dev".';
        } else if (response.status === 429) {
          errorMessage = 'Too many requests right now. Please wait a moment and try again.';
        } else if (response.status === 500 && String(data.error || '').includes('OPENAI_API_KEY')) {
          errorMessage = 'Chat is not configured yet (missing OPENAI_API_KEY on the server).';
        }

        throw new Error(errorMessage);
      }

      setChatMessages((prev) => [...prev, { role: 'assistant', content: data.reply }]);
    } catch (error) {
      setChatError(error?.message || 'Sorry, chat is temporarily unavailable. Please use the contact form.');
    } finally {
      setIsChatLoading(false);
    }
  };

  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.key === 'Escape' && isHeroVideoOpen) {
        closeHeroVideo();
      }

      if (event.key === 'Escape' && isModalOpen) {
        closeModal();
      }

      if (event.key === 'ArrowLeft') {
        prevSlide();
      }

      if (event.key === 'ArrowRight') {
        nextSlide();
      }
    };

    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [isHeroVideoOpen, isModalOpen, maxSlide]);

  useEffect(() => {
    if (!isHeroVideoOpen) return;
    const videoEl = heroVideoFullscreenRef.current;
    if (!videoEl) return;

    videoEl.currentTime = 0;
    videoEl.muted = false;
    const playPromise = videoEl.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch(() => {});
    }
  }, [isHeroVideoOpen]);

  useEffect(() => {
    const headerEl = headerRef.current;
    const navEl = navRef.current;
    if (!headerEl || !navEl) return;

    const navHeight = navEl.getBoundingClientRect().height;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) {
          navEl.classList.add('sticky');
        } else {
          navEl.classList.remove('sticky');
        }
      },
      {
        root: null,
        threshold: 0,
        rootMargin: `-${navHeight}px`,
      }
    );

    observer.observe(headerEl);

    return () => {
      observer.disconnect();
    };
  }, []);

  useEffect(() => {
    const sections = Array.from(document.querySelectorAll('.section'));
    if (!sections.length) return;

    sections.forEach((section) => section.classList.add('section--hidden'));

    const observer = new IntersectionObserver(
      (entries, obs) => {
        const [entry] = entries;
        if (!entry.isIntersecting) return;

        entry.target.classList.remove('section--hidden');
        obs.unobserve(entry.target);
      },
      {
        root: null,
        threshold: 0.15,
      }
    );

    sections.forEach((section) => observer.observe(section));

    return () => {
      observer.disconnect();
    };
  }, []);

  useEffect(() => {
    const targets = Array.from(document.querySelectorAll('img[data-src]'));
    if (!targets.length) return;

    const observer = new IntersectionObserver(
      (entries, obs) => {
        const [entry] = entries;
        if (!entry.isIntersecting) return;

        const image = entry.target;
        const source = image.getAttribute('data-src');

        if (source) {
          image.src = source;
          image.addEventListener(
            'load',
            () => {
              image.classList.remove('lazy-img');
            },
            { once: true }
          );
        }

        obs.unobserve(image);
      },
      {
        root: null,
        threshold: 0,
        rootMargin: '200px',
      }
    );

    targets.forEach((target) => observer.observe(target));

    return () => {
      observer.disconnect();
    };
  }, []);

  useEffect(() => {
    const navEl = navRef.current;
    if (!navEl) return;

    return () => {
      navEl.querySelectorAll('.nav__link').forEach((link) => {
        link.style.opacity = '';
      });
      const logoEl = navEl.querySelector('img');
      if (logoEl) logoEl.style.opacity = '';
    };
  }, []);

  useEffect(() => {
    if (!isChatOpen) return;
    const chatBodyEl = chatBodyRef.current;
    if (!chatBodyEl) return;

    chatBodyEl.scrollTop = chatBodyEl.scrollHeight;
  }, [chatMessages, isChatLoading, isChatOpen]);

  return (
    <>
      <header className="header" ref={headerRef}>
        <nav
          className="nav"
          ref={navRef}
          onMouseOver={(event) => handleNavHover(event, 0.5)}
          onMouseOut={(event) => handleNavHover(event, 1)}
        >
          <img
            src={LOGO_SRC}
            alt="Elys Sorel logo"
            className="nav__logo"
            id="logo"
            data-version-number="3.0"
          />

          <ul className="nav__links">
            <li className="nav__item">
              <a className="nav__link" href="#section--1" onClick={(event) => scrollToSection(section1Ref, event)}>
                Music
              </a>
            </li>
            <li className="nav__item">
              <a className="nav__link" href="#section--2" onClick={(event) => scrollToSection(section2Ref, event)}>
                About
              </a>
            </li>
            <li className="nav__item">
              <a className="nav__link" href="#section--3" onClick={(event) => scrollToSection(section3Ref, event)}>
                Testimonials
              </a>
            </li>
            <li className="nav__item">
              <a className="nav__link" href="#section--4" onClick={(event) => scrollToSection(section4Ref, event)}>
                Videos
              </a>
            </li>
            <li className="nav__item">
              <a className="nav__link nav__link--btn btn--show-modal" href="#" onClick={openModal}>
                Book now
              </a>
            </li>
          </ul>
        </nav>

        <div className="header__title">
          <h1>
            Live music by <span className="highlight">Elys Sorel</span>
            <br />
            with soul and intention
          </h1>

          <h4>Singer-songwriter, pianist, and guitarist available for concerts, songwriting, and composition.</h4>

          <button className="btn--text btn--scroll-to" onClick={(event) => scrollToSection(section1Ref, event)}>
            Explore music ↓
          </button>

          <button className="hero-video" onClick={openHeroVideo} aria-label="Open video with sound">
            <video
              className="header__img"
              src={SHORT_VIDEO_SRC}
              poster={HEADER_IMAGE_SRC}
              autoPlay
              muted
              loop
              playsInline
              preload="metadata"
              aria-hidden="true"
            />
            <span className="hero-video__hint">Click video to play with sound</span>
          </button>
        </div>
      </header>

      <section className="section" id="section--1" ref={section1Ref}>
        <div className="section__title">
          <h2 className="section__description">Music</h2>
          <h3 className="section__header">Performances, songwriting, and original compositions.</h3>
        </div>

        <div className="features">
          <img src={PLACEHOLDER_IMAGE} data-src={GUITAR_IMAGE_SRC} alt="Live music performance" className="features__img lazy-img" />

          <div className="features__feature">
            <div className="features__icon">
              <span>🎨</span>
            </div>
            <h5 className="features__header">Live Concerts</h5>
            <p>
              Available for concerts, festivals, private events, and curated live sessions. Expect a soulful,
              high-quality performance that connects with the audience.
            </p>
          </div>

          <div className="features__feature">
            <div className="features__icon">
              <span>🖼️</span>
            </div>
            <h5 className="features__header">Songwriting</h5>
            <p>
              Original songwriting and co-writing sessions tailored to your artistic vision. Strong toplines, lyrics,
              and musical identity for singles, EPs, or full projects.
            </p>
          </div>

          <img src={PLACEHOLDER_IMAGE} data-src={PIANO_IMAGE_SRC} alt="Piano and guitar composition" className="features__img lazy-img" />

          <img src={PLACEHOLDER_IMAGE} data-src={MUSIC_THEORY_IMAGE_SRC} alt="Studio performance" className="features__img lazy-img" />

          <div className="features__feature">
            <div className="features__icon">
              <span>✨</span>
            </div>
            <h5 className="features__header">Piano & Guitar Composition</h5>
            <p>
              Tailored piano and guitar compositions for artists, film, content, and live productions. Melodic,
              emotional, and production-ready musical pieces.
            </p>
          </div>
        </div>
      </section>

      <section className="section" id="section--2" ref={section2Ref}>
        <div className="section__title">
          <h2 className="section__description">About</h2>
          <h3 className="section__header">
            Independent artist. Visual storyteller. Thoughtful, detail-led creative process.
          </h3>
        </div>

        <div className="operations">
          <div className="operations__tab-container">
            <button
              className={`btn operations__tab operations__tab--1 ${activeTab === 1 ? 'operations__tab--active' : ''}`}
              data-tab="1"
              onClick={() => setActiveTab(1)}
            >
              <span>01</span>Style
            </button>

            <button
              className={`btn operations__tab operations__tab--2 ${activeTab === 2 ? 'operations__tab--active' : ''}`}
              data-tab="2"
              onClick={() => setActiveTab(2)}
            >
              <span>02</span>Process
            </button>

            <button
              className={`btn operations__tab operations__tab--3 ${activeTab === 3 ? 'operations__tab--active' : ''}`}
              data-tab="3"
              onClick={() => setActiveTab(3)}
            >
              <span>03</span>Services
            </button>
          </div>

          <div className={`operations__content operations__content--1 ${activeTab === 1 ? 'operations__content--active' : ''}`}>
            <div className="operations__icon operations__icon--1">
              <span>✅</span>
            </div>
            <h5 className="operations__header">Expressive, clean, and story-driven</h5>
            <p>
              I sing French pop, romantic ballad, soul, and afrobeat, with a warm, expressive delivery. My style
              blends emotion, melody, and stage presence to create a strong connection with every audience.
            </p>
          </div>

          <div className={`operations__content operations__content--2 ${activeTab === 2 ? 'operations__content--active' : ''}`}>
            <div className="operations__icon operations__icon--2">
              <span>🎶</span>
            </div>
            <h5 className="operations__header">Concept, iteration, and delivery</h5>
            <p>
              Every project starts with a creative brief, followed by writing/composition sessions, then delivery of
              polished music ready for stage, studio, or release.
            </p>
          </div>

          <div className={`operations__content operations__content--3 ${activeTab === 3 ? 'operations__content--active' : ''}`}>
            <div className="operations__icon operations__icon--3">
              <span>👤</span>
            </div>
            <h5 className="operations__header">Commissions and collaborations</h5>
            <p>
              Available in Paris, London, Bruxelles, Switzerland, Quebec, and West Africa, plus international remote
              collaborations for concerts, songwriting, piano and guitar composition, including all French
              Caribbean territories and French islands worldwide.
            </p>
          </div>
        </div>
      </section>

      <section className="section" id="section--3" ref={section3Ref}>
        <div className="section__title section__title--testimonials">
          <h2 className="section__description">Testimonials</h2>
          <h3 className="section__header">What clients say about working together</h3>
        </div>

        <div className="slider">
          {slides.map((slide, index) => (
            <div
              className="slide"
              key={slide.header}
              style={{ transform: `translateX(${100 * (index - currentSlide)}%)` }}
            >
              <div className="testimonial">
                <h5 className="testimonial__header">{slide.header}</h5>
                <blockquote className="testimonial__text">{slide.text}</blockquote>
                <address className="testimonial__author">
                  <img src={LOGO_SRC} alt="Client" className="testimonial__photo" />
                  <h6 className="testimonial__name">{slide.name}</h6>
                  <p className="testimonial__location">{slide.location}</p>
                </address>
              </div>
            </div>
          ))}

          <button className="slider__btn slider__btn--left" onClick={prevSlide} aria-label="Previous testimonial">
            &larr;
          </button>
          <button className="slider__btn slider__btn--right" onClick={nextSlide} aria-label="Next testimonial">
            &rarr;
          </button>

          <div className="dots">
            {slides.map((_, index) => (
              <button
                key={`dot-${index}`}
                className={`dots__dot ${index === currentSlide ? 'dots__dot--active' : ''}`}
                data-slide={index}
                onClick={() => setCurrentSlide(index)}
                aria-label={`Go to testimonial ${index + 1}`}
              />
            ))}
          </div>
        </div>
      </section>

      <section className="section" id="section--4" ref={section4Ref}>
        <div className="section__title">
          <h2 className="section__description">Videos</h2>
          <h3 className="section__header">Live performance and studio moments.</h3>
        </div>
        <div className="videos">
          <video className="videos__item" src={LONG_VIDEO_SRC} controls preload="metadata" playsInline />
        </div>
      </section>

      <section className="section section--sign-up">
        <div className="section__title">
          <h3 className="section__header">Ready to book Elys Sorel? Share your event or music project details.</h3>
        </div>
        <button className="btn btn--show-modal" onClick={openModal}>
          Book now
        </button>
      </section>

      <footer className="footer">
        <ul className="footer__nav">
          <li className="footer__item">
            <a className="footer__link" href="#section--1" onClick={(event) => scrollToSection(section1Ref, event)}>
              Music
            </a>
          </li>
          <li className="footer__item">
            <a className="footer__link" href="#section--2" onClick={(event) => scrollToSection(section2Ref, event)}>
              About
            </a>
          </li>
          <li className="footer__item">
            <a className="footer__link" href="#section--3" onClick={(event) => scrollToSection(section3Ref, event)}>
              Testimonials
            </a>
          </li>
          <li className="footer__item">
            <a className="footer__link" href="#section--4" onClick={(event) => scrollToSection(section4Ref, event)}>
              Videos
            </a>
          </li>
          <li className="footer__item">
            <a className="footer__link btn--show-modal" href="#" onClick={openModal}>
              Book now
            </a>
          </li>
        </ul>

        <p className="footer__copyright">
          &copy; <span id="year">{currentYear}</span> -{' '}
          <a className="footer__link" target="_blank" rel="noreferrer" href="https://jjai.dev">
            jjai.dev
          </a>
          .
        </p>
      </footer>

      <div className={`modal ${isModalOpen ? '' : 'hidden'}`} role="dialog" aria-modal="true" aria-hidden={!isModalOpen}>
        <button className="btn--close-modal" onClick={closeModal} aria-label="Close contact modal">
          &times;
        </button>

        <h2 className="modal__header">
          Book Elys Sorel <br />
          in just <span className="highlight">10 seconds</span>
        </h2>

        <form className="modal__form" id="bookingForm" action={FORMSPREE_URL} method="POST" onSubmit={handleFormSubmit} ref={formRef}>
          <label htmlFor="firstName">First Name</label>
          <input id="firstName" type="text" name="firstName" required />

          <label htmlFor="lastName">Last Name</label>
          <input id="lastName" type="text" name="lastName" required />

          <label htmlFor="email">Email Address</label>
          <input id="email" type="email" name="email" required />

          <label htmlFor="instrument">Booking type</label>
          <select id="instrument" name="instrument" required defaultValue="">
            <option value="" disabled>
              Select booking type
            </option>
            <option value="Concert Booking">Concert Booking</option>
            <option value="Songwriting Session">Songwriting Session</option>
            <option value="Composition Request">Composition Request</option>
          </select>

          <label htmlFor="lessonType">Service</label>
          <select id="lessonType" name="lessonType" required defaultValue="">
            <option value="" disabled>
              Select a service
            </option>
            <option value="Live Performance">Live Performance</option>
            <option value="Songwriting">Songwriting</option>
            <option value="Piano Composition">Piano Composition</option>
            <option value="Guitar Composition">Guitar Composition</option>
          </select>

          <label htmlFor="message">Message</label>
          <textarea
            id="message"
            name="message"
            rows="4"
            placeholder="Share your event date, location, project brief, timeline, and budget range..."
            required
          />

          <input type="hidden" name="_subject" value="New booking enquiry - Elys Sorel" />
          <input type="text" name="_gotcha" style={{ display: 'none' }} tabIndex={-1} autoComplete="off" />

          <button className="btn" type="submit" disabled={isSubmitting}>
            {isSubmitting ? 'Sending...' : 'Next step ->'}
          </button>
        </form>
      </div>

      <div className={`overlay ${isModalOpen ? '' : 'hidden'}`} onClick={closeModal} aria-hidden={!isModalOpen} />

      {toastMessage ? <div className="success-message">{toastMessage}</div> : null}

      {isHeroVideoOpen ? (
        <div className="video-lightbox" role="dialog" aria-modal="true" aria-label="Fullscreen video player">
          <button className="video-lightbox__close" onClick={closeHeroVideo} aria-label="Close video">
            &times;
          </button>
          <video
            ref={heroVideoFullscreenRef}
            className="video-lightbox__video"
            src={SHORT_VIDEO_SRC}
            controls
            playsInline
            preload="metadata"
          />
          <button className="video-lightbox__backdrop" onClick={closeHeroVideo} aria-label="Close video" />
        </div>
      ) : null}

      <button
        className="chatbot-toggle"
        onClick={() => setIsChatOpen((prev) => !prev)}
        aria-expanded={isChatOpen}
        aria-controls="chatbot-panel"
      >
        {isChatOpen ? 'Close chat' : 'Ask a question'}
      </button>

      {isChatOpen ? (
        <section className="chatbot-panel" id="chatbot-panel" aria-label="Website assistant">
          <header className="chatbot-header">
            <h3>Booking Assistant</h3>
          </header>

          <div className="chatbot-body" ref={chatBodyRef}>
            {chatMessages.map((message, index) => (
              <p key={`${message.role}-${index}`} className={`chatbot-message chatbot-message--${message.role}`}>
                {message.content}
              </p>
            ))}

            {isChatLoading ? <p className="chatbot-message chatbot-message--assistant">Typing...</p> : null}
            {chatError ? <p className="chatbot-error">{chatError}</p> : null}
          </div>

          <form className="chatbot-form" onSubmit={handleChatSubmit}>
            <input
              type="text"
              value={chatInput}
              onChange={(event) => setChatInput(event.target.value)}
              placeholder="Ask about concerts, songwriting, or composition..."
              aria-label="Type your message"
              maxLength={500}
            />
            <button type="submit" disabled={isChatLoading}>
              Send
            </button>
          </form>
        </section>
      ) : null}
    </>
  );
}

export default App;
