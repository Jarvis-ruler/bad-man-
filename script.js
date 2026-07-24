document.addEventListener('DOMContentLoaded', () => {
    // ==========================================================================
    // Loader Overlay Percentage Simulation
    // ==========================================================================
    const loader = document.getElementById('loader');
    const loaderProgress = document.getElementById('loader-progress');
    const loaderPercent = document.getElementById('loader-percent');
    
    let percent = 0;
    const interval = setInterval(() => {
        percent += Math.floor(Math.random() * 8) + 4; // Randomized increment speed
        if (percent >= 100) {
            percent = 100;
            clearInterval(interval);
            setTimeout(() => {
                loader.style.opacity = '0';
                loader.style.visibility = 'hidden';
                // Trigger ScrollTrigger calculations after loader clears
                if (typeof ScrollTrigger !== 'undefined') {
                    ScrollTrigger.refresh();
                }
            }, 600);
        }
        loaderPercent.textContent = `${percent}%`;
        loaderProgress.style.width = `${percent}%`;
    }, 45);


    // ==========================================================================
    // 0. Smooth Scrolling (Lenis) Integration
    // ==========================================================================
    let lenis;
    if (typeof Lenis !== 'undefined') {
        lenis = new Lenis({
            duration: 1.0, // Silky and highly responsive scroll
            easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
            smoothWheel: true,
            touchMultiplier: 1.5,
        });

        // Sync with GSAP ScrollTrigger
        if (typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') {
            lenis.on('scroll', ScrollTrigger.update);
            ScrollTrigger.addEventListener('refresh', () => lenis.resize());

            gsap.ticker.add((time) => {
                lenis.raf(time * 1000);
            });
            gsap.ticker.lagSmoothing(0);
        } else {
            const raf = (time) => {
                lenis.raf(time);
                requestAnimationFrame(raf);
            };
            requestAnimationFrame(raf);
        }
    }


    // ==========================================================================
    // 1. Theme Toggle Logic
    // ==========================================================================
    const themeBtn = document.getElementById('theme-btn');
    const currentTheme = localStorage.getItem('theme') || 'dark';
    
    document.documentElement.setAttribute('data-theme', currentTheme);

    themeBtn.addEventListener('click', () => {
        const theme = document.documentElement.getAttribute('data-theme');
        const newTheme = theme === 'light' ? 'dark' : 'light';
        document.documentElement.setAttribute('data-theme', newTheme);
        localStorage.setItem('theme', newTheme);
        
        // Re-align colors for physics canvas elements
        setTimeout(() => {
            updatePhysicsColors();
        }, 100);
    });


    // ==========================================================================
    // 2. Navbar Scrolling Glassmorphism Toggle
    // ==========================================================================
    const header = document.getElementById('main-header');
    const handleNavbarScroll = () => {
        if (!header) return;
        if (window.scrollY > 40) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }
    };


    // ==========================================================================
    // 3. Hero Image Mouse Parallax Effect
    // ==========================================================================
    const imagePane = document.getElementById('image-pane');
    const profileImg = document.getElementById('profile-img');
    
    if (imagePane && profileImg) {
        imagePane.addEventListener('mousemove', (e) => {
            if (window.scrollY > 20) return; // Stop calculations on scroll past hero
            const rect = imagePane.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            
            // Map coordinates: center is (0,0), translate scale [-15px, 15px]
            const xOffset = ((x / rect.width) - 0.5) * -15;
            const yOffset = ((y / rect.height) - 0.5) * -15;
            
            profileImg.style.transform = `scale(1.06) translate(${xOffset}px, ${yOffset}px)`;
        });
        
        imagePane.addEventListener('mouseleave', () => {
            if (window.scrollY > 20) return;
            profileImg.style.transform = 'scale(1.02) translate(0px, 0px)';
        });
    }


    // ==========================================================================
    // 4. Interactive Hero Quote Splintering (Splits text to letters)
    // ==========================================================================
    const quoteContainer = document.getElementById('interactive-quote');
    if (quoteContainer) {
        const text = quoteContainer.textContent.trim();
        quoteContainer.textContent = '';
        const words = text.split(' ');
        
        words.forEach((wordText, wIndex) => {
            const wordSpan = document.createElement('span');
            wordSpan.className = 'quote-word';
            
            const chars = wordText.split('');
            chars.forEach((charText) => {
                const charSpan = document.createElement('span');
                charSpan.className = 'quote-char';
                charSpan.textContent = charText;
                
                charSpan.addEventListener('mouseenter', () => {
                    triggerGlow(charSpan);
                });
                
                wordSpan.appendChild(charSpan);
            });
            
            quoteContainer.appendChild(wordSpan);
            
            if (wIndex < words.length - 1) {
                const spaceSpan = document.createElement('span');
                spaceSpan.innerHTML = '&nbsp;';
                quoteContainer.appendChild(spaceSpan);
            }
        });

        // Touch event swipe support for mobile layouts
        quoteContainer.addEventListener('touchmove', (e) => {
            const touch = e.touches[0];
            const element = document.elementFromPoint(touch.clientX, touch.clientY);
            if (element && element.classList.contains('quote-char')) {
                triggerGlow(element);
            }
        }, { passive: true });
    }

    function triggerGlow(element) {
        element.classList.add('hovered');
        setTimeout(() => {
            element.classList.remove('hovered');
        }, 900);
    }

    // ==========================================================================
    // 5. Mobile Menu Toggle Logic
    // ==========================================================================
    const menuToggleBtn = document.getElementById('menu-toggle-btn');
    const mobileMenuDrawer = document.getElementById('mobile-menu-drawer');
    const mobileNavLinks = document.querySelectorAll('.mobile-nav-link');
    
    if (menuToggleBtn && mobileMenuDrawer) {
        menuToggleBtn.addEventListener('click', () => {
            menuToggleBtn.classList.toggle('active');
            mobileMenuDrawer.classList.toggle('active');
            
            // Toggle scroll lock on body to prevent scrolling when drawer is open
            if (mobileMenuDrawer.classList.contains('active')) {
                document.body.style.overflow = 'hidden';
            } else {
                document.body.style.overflow = '';
            }
        });
        
        mobileNavLinks.forEach(link => {
            link.addEventListener('click', () => {
                menuToggleBtn.classList.remove('active');
                mobileMenuDrawer.classList.remove('active');
                document.body.style.overflow = '';
            });
        });
    }


    // ==========================================================================
    // 6. Manifesto Section Staggered Mask Scroll Reveal
    // ==========================================================================
    const manifestoText = document.getElementById('manifesto-text-reveal');
    if (manifestoText) {
        const text = manifestoText.textContent.trim();
        manifestoText.textContent = '';
        const words = text.split(/\s+/);
        
        words.forEach((wordText) => {
            const maskSpan = document.createElement('span');
            maskSpan.className = 'word-mask';
            
            const innerSpan = document.createElement('span');
            innerSpan.className = 'word-inner';
            innerSpan.textContent = wordText;
            
            maskSpan.appendChild(innerSpan);
            manifestoText.appendChild(maskSpan);
        });
        
        if (typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') {
            gsap.registerPlugin(ScrollTrigger);
            const revealWords = manifestoText.querySelectorAll('.word-inner');
            
            gsap.to(revealWords, {
                scrollTrigger: {
                    trigger: '#manifesto-text-reveal',
                    start: 'top 85%',
                    end: 'bottom 45%',
                    scrub: 1.0,
                },
                y: '0%',
                rotation: 0,
                opacity: 1,
                stagger: 0.01,
                ease: 'power1.out'
            });
        }
    }


    // ==========================================================================
    // ScrollTrigger Media Queries Configuration (Pinning only active on Desktop/Tablet)
    // ==========================================================================
    const techWords = document.querySelectorAll('.tech-word');
    
    // Splinter Quote Page text into word spans for scroll sweeps
    const quoteRevealText = document.getElementById('quote-reveal-text');
    if (quoteRevealText) {
        const words = quoteRevealText.textContent.trim().split(/\s+/);
        quoteRevealText.innerHTML = words.map(word => `<span class="quote-word">${word}</span>`).join(' ');
    }

    if (typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') {
        gsap.registerPlugin(ScrollTrigger);
        
        let mm = gsap.matchMedia();
        
        // Desktop & Tablet (min-width: 769px) Configuration
        mm.add("(min-width: 769px)", () => {
            // 7. Projects Horizontal Scroll
            const projectsSection = document.querySelector('.projects-section');
            const projectsTrack = document.getElementById('projects-horizontal-track');
            if (projectsSection && projectsTrack) {
                gsap.to(projectsTrack, {
                    x: () => -(projectsTrack.scrollWidth - window.innerWidth),
                    ease: 'none',
                    scrollTrigger: {
                        trigger: '.projects-section',
                        start: 'top top',
                        end: () => `+=${projectsTrack.scrollWidth - window.innerWidth}`,
                        scrub: 1.0,
                        pin: true,
                        invalidateOnRefresh: true,
                    }
                });
            }

            // 8. Services Sticky Highlighter
            const servicesSection = document.querySelector('.services-section');
            const serviceItems = document.querySelectorAll('.service-item');
            if (servicesSection && serviceItems.length > 0) {
                const servicesTl = gsap.timeline({
                    scrollTrigger: {
                        trigger: '.services-section',
                        start: 'top top',
                        end: () => `+=${window.innerHeight * 1.8}`,
                        scrub: 1.0,
                        pin: true,
                        invalidateOnRefresh: true,
                    }
                });
                
                serviceItems.forEach((item, index) => {
                    servicesTl.to(item, {
                        opacity: 1.0,
                        scale: 1.0,
                        duration: 0.5,
                        onStart: () => item.classList.add('is-active'),
                        onReverseComplete: () => item.classList.remove('is-active'),
                    })
                    .to({}, { duration: 0.8 })
                    .to(item, {
                        opacity: 0.15,
                        scale: 0.97,
                        duration: 0.5,
                        onStart: () => {
                            if (index < serviceItems.length - 1) {
                                item.classList.remove('is-active');
                            }
                        },
                        onReverseComplete: () => {
                            if (index < serviceItems.length - 1) {
                                item.classList.add('is-active');
                            }
                        }
                    });
                });
            }

            // 9. Quote Section Animations (Word sweep)
            const quoteSection = document.getElementById('quote-page');
            const quoteRevealText = document.getElementById('quote-reveal-text');
            if (quoteSection && quoteRevealText) {
                const quoteWords = quoteSection.querySelectorAll('.quote-word');
                const quoteTl = gsap.timeline({
                    scrollTrigger: {
                        trigger: quoteSection,
                        start: 'top top',
                        end: () => `+=${window.innerHeight * 1.5}`,
                        scrub: 0.6,
                        pin: true,
                        invalidateOnRefresh: true
                    }
                });
                
                quoteWords.forEach((word) => {
                    quoteTl.to(word, {
                        opacity: 1.0,
                        color: '#ff5800',
                        duration: 0.35
                    })
                    .to(word, {
                        color: document.documentElement.getAttribute('data-theme') === 'light' ? '#0b0c10' : '#12131a',
                        opacity: 0.8,
                        duration: 0.35
                    });
                });
            }

            // 10. Tech Stack Rows marquee sliding
            const techSection = document.getElementById('tech');
            const techRow1 = document.getElementById('tech-row-1');
            const techRow2 = document.getElementById('tech-row-2');
            if (techSection && techRow1 && techRow2) {
                const techTl = gsap.timeline({
                    scrollTrigger: {
                        trigger: techSection,
                        start: 'top top',
                        end: () => `+=${window.innerHeight * 1.2}`,
                        scrub: 1.0,
                        pin: true,
                        invalidateOnRefresh: true
                    }
                });
                
                techTl.to(techRow1, {
                    x: () => -(techRow1.scrollWidth - techRow1.parentElement.offsetWidth) * 0.5,
                    ease: 'none'
                }, 0);
                
                techTl.fromTo(techRow2, 
                    { x: () => -(techRow2.scrollWidth - techRow2.parentElement.offsetWidth) * 0.5 },
                    { x: 0, ease: 'none' }, 
                    0
                );
            }
        });

        // Common Entrance Animations (Desktop, Tablet & Mobile)
        gsap.from('.projects-header-left > *, .projects-title', {
            scrollTrigger: {
                trigger: '.projects-section',
                start: 'top 80%',
                toggleActions: 'play none none none'
            },
            y: 30,
            opacity: 0,
            duration: 0.8,
            stagger: 0.1,
            ease: 'power3.out'
        });
        
        gsap.from('.project-card', {
            scrollTrigger: {
                trigger: '.projects-section',
                start: 'top 75%',
                toggleActions: 'play none none none'
            },
            y: 45,
            opacity: 0,
            duration: 1.0,
            stagger: 0.12,
            ease: 'power3.out',
            clearProps: 'all'
        });
    }

    // 10b. High-speed Text Scramble / Decrypt Animation on Hover
    if (techWords.length > 0) {
        techWords.forEach(word => {
            const originalText = word.getAttribute('data-word');
            const scrambleChars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ#$@*!';
            
            word.addEventListener('mouseenter', () => {
                let iterations = 0;
                if (word.scrambleInterval) clearInterval(word.scrambleInterval);
                
                word.scrambleInterval = setInterval(() => {
                    word.textContent = originalText
                        .split('')
                        .map((char, index) => {
                            if (index < iterations) {
                                return originalText[index];
                            }
                            return scrambleChars[Math.floor(Math.random() * scrambleChars.length)];
                        })
                        .join('');
                    
                    if (iterations >= originalText.length) {
                        clearInterval(word.scrambleInterval);
                        word.textContent = originalText;
                    }
                    iterations += 1/2; // High-speed step resolution
                }, 20);
            });
            
            word.addEventListener('mouseleave', () => {
                if (word.scrambleInterval) clearInterval(word.scrambleInterval);
                word.textContent = originalText;
            });
        });
    }


    // ==========================================================================
    // 11. Core Pillars Staggered Entrance
    // ==========================================================================
    const certSection = document.getElementById('pillars');
    const certItems = document.querySelectorAll('.cert-item');
    
    if (certSection && certItems.length > 0) {
        if (typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') {
            gsap.registerPlugin(ScrollTrigger);
            
            gsap.from(certItems, {
                scrollTrigger: {
                    trigger: certSection,
                    start: 'top bottom-=100',
                    toggleActions: 'play none none none'
                },
                y: 35,
                opacity: 0,
                duration: 0.8,
                stagger: 0.12,
                ease: 'power3.out'
            });
        }
    }


    // ==========================================================================
    // 12. Matter.js Physics Gravity Playground
    // ==========================================================================
    const physicsContainer = document.getElementById('physics-container');
    let engine, render, runner, bodies = [];
    
    const words = [
        'Bad Man', 'Web Dev', 'App Dev', 'Interior', 'Inventory', 
        'Auto Billing', 'AI Tools', 'GSAP', 'Lenis', 'Autopilot', 
        'Security', 'Database', 'Scale', 'Next.js', 'Flutter', 'Automation'
    ];
    const baseColors = ['#ff5800', '#00f2fe', '#9d4edd', '#ff9f1c', '#ff5800', '#4ecdc4', '#ff6b6b'];

    function initPhysics() {
        if (!physicsContainer || typeof Matter === 'undefined') return;
        
        const { Engine, Render, Runner, Bodies, Composite, Mouse, MouseConstraint, Events } = Matter;
        
        engine = Engine.create({
            gravity: { y: 0.8 }
        });
        
        const containerWidth = physicsContainer.clientWidth;
        const containerHeight = physicsContainer.clientHeight;
        
        render = Render.create({
            element: physicsContainer,
            engine: engine,
            options: {
                width: containerWidth,
                height: containerHeight,
                wireframes: false,
                background: 'transparent',
                pixelRatio: Math.min(window.devicePixelRatio, 2)
            }
        });
        
        Render.run(render);
        
        runner = Runner.create();
        Runner.run(runner, engine);
        
        // Setup enclosure boundaries
        const wallThickness = 60;
        const wallOptions = { isStatic: true, render: { visible: false } };
        const ground = Bodies.rectangle(containerWidth / 2, containerHeight + wallThickness / 2, containerWidth * 2, wallThickness, wallOptions);
        const leftWall = Bodies.rectangle(-wallThickness / 2, containerHeight / 2, wallThickness, containerHeight * 2, wallOptions);
        const rightWall = Bodies.rectangle(containerWidth + wallThickness / 2, containerHeight / 2, wallThickness, containerHeight * 2, wallOptions);
        
        Composite.add(engine.world, [ground, leftWall, rightWall]);
        
        const isDark = document.documentElement.getAttribute('data-theme') !== 'light';
        
        words.forEach((word, index) => {
            const width = word.length * 8.5 + 34; // Dynamic width based on word length
            const height = 38;
            
            const x = Math.random() * (containerWidth - 160) + 80;
            const y = -60 - (index * 45);
            
            const pillColor = baseColors[index % baseColors.length];
            
            const body = Bodies.rectangle(x, y, width, height, {
                restitution: 0.5,
                friction: 0.08,
                frictionAir: 0.015,
                chamfer: { radius: 18 }, // Pill rounding
                render: {
                    fillStyle: pillColor,
                    strokeStyle: isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.08)',
                    lineWidth: 1
                }
            });
            
            body.labelText = word;
            body.textColor = '#ffffff';
            bodies.push(body);
        });
        
        Composite.add(engine.world, bodies);
        
        // Drag Interaction
        const mouse = Mouse.create(render.canvas);
        const mouseConstraint = MouseConstraint.create(engine, {
            mouse: mouse,
            constraint: {
                stiffness: 0.15,
                render: { visible: false }
            }
        });
        
        Composite.add(engine.world, mouseConstraint);
        render.mouse = mouse;
        
        // Draw Text Labels on Canvas
        Events.on(render, 'afterRender', () => {
            const context = render.context;
            context.font = '800 13px "Space Grotesk", sans-serif';
            context.textAlign = 'center';
            context.textBaseline = 'middle';
            
            bodies.forEach(body => {
                context.save();
                context.translate(body.position.x, body.position.y);
                context.rotate(body.angle);
                context.fillStyle = body.textColor;
                context.fillText(body.labelText, 0, 0);
                context.restore();
            });
        });
        
        // Window Resize Handling
        window.addEventListener('resize', () => {
            const newWidth = physicsContainer.clientWidth;
            const newHeight = physicsContainer.clientHeight;
            
            render.canvas.width = newWidth;
            render.canvas.height = newHeight;
            render.options.width = newWidth;
            render.options.height = newHeight;
            
            Matter.Body.setPosition(ground, { x: newWidth / 2, y: newHeight + wallThickness / 2 });
            Matter.Body.setPosition(rightWall, { x: newWidth + wallThickness / 2, y: newHeight / 2 });
        });
    }

    function updatePhysicsColors() {
        if (bodies.length === 0) return;
        const isDark = document.documentElement.getAttribute('data-theme') !== 'light';
        
        bodies.forEach(body => {
            body.render.strokeStyle = isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.08)';
        });
    }

    initPhysics();


    // ==========================================================================
    // 13. Service Selection and Mail Redirection (Form Submissions)
    // ==========================================================================
    const servicePills = document.querySelectorAll('.service-pill');
    const sendMailBtn = document.getElementById('send-mail-btn');
    const clientEmailInput = document.getElementById('client-email');
    
    servicePills.forEach(pill => {
        pill.addEventListener('click', () => {
            pill.classList.toggle('selected');
        });
    });
    
    if (sendMailBtn && clientEmailInput) {
        sendMailBtn.addEventListener('click', () => {
            const emailVal = clientEmailInput.value.trim();
            
            // Form Validation
            if (!emailVal || !emailVal.includes('@')) {
                clientEmailInput.focus();
                clientEmailInput.style.borderColor = '#ff3333';
                setTimeout(() => {
                    clientEmailInput.style.borderColor = '';
                }, 1500);
                return;
            }
            
            const selectedPills = document.querySelectorAll('.service-pill.selected');
            const selectedServices = Array.from(selectedPills)
                .map(pill => pill.getAttribute('data-service'))
                .join(', ');
                
            const recipient = 'contact@badmanengineering.com';
            const subject = encodeURIComponent('Bespoke Engineering Solutions Request - ' + emailVal);
            
            const bodyMessage = `Hello Bad Man Engineering Team,\n\nWe are looking to commission engineering assets for our business.\n\n` +
                `Corporate Contact: ${emailVal}\n` +
                `Requested Services: ${selectedServices || 'None selected'}\n\n` +
                `Please get in touch to schedule a technical alignment call.\n\nBest regards,\n`;
                
            const body = encodeURIComponent(bodyMessage);
            window.location.href = `mailto:${recipient}?subject=${subject}&body=${body}`;
        });
    }


    // ==========================================================================
    // 14. Word-by-Word Text Reveal and Vanish Loop
    // ==========================================================================
    const revealTextElement = document.getElementById('word-reveal-text');
    if (revealTextElement && typeof gsap !== 'undefined') {
        const sentences = [
            "ELIMINATE OPERATIONAL FRICTION AND SCALE RAPIDLY",
            "WE BUILD AUTOMATED CLIENT ASSETS THAT STAND THE TEST OF TIME",
            "PREMIUM SOFTWARE INTERIOR FLOWS AND MACHINE COGNITION"
        ];
        
        let currentIndex = 0;
        
        function animateNextSentence() {
            const sentence = sentences[currentIndex];
            const words = sentence.split(' ');
            
            revealTextElement.innerHTML = '';
            words.forEach(word => {
                const span = document.createElement('span');
                span.textContent = word;
                revealTextElement.appendChild(span);
            });
            
            const spans = revealTextElement.querySelectorAll('span');
            
            const tl = gsap.timeline({
                onComplete: () => {
                    currentIndex = (currentIndex + 1) % sentences.length;
                    animateNextSentence();
                }
            });
            
            // Staggered reveal
            tl.to(spans, {
                opacity: 1,
                y: 0,
                duration: 0.4,
                stagger: 0.1,
                ease: 'power2.out'
            });
            
            // Hold active
            tl.to({}, { duration: 1.2 });
            
            // Staggered exit
            tl.to(spans, {
                opacity: 0,
                y: -20,
                duration: 0.25,
                stagger: 0.08,
                ease: 'power2.in'
            });
        }
        
        animateNextSentence();
    }


    // ==========================================================================
    // 15. Live Footer Clock
    // ==========================================================================
    const footerClock = document.getElementById('footer-clock');
    if (footerClock) {
        function updateFooterClock() {
            const now = new Date();
            let hours = now.getHours();
            const minutes = String(now.getMinutes()).padStart(2, '0');
            const seconds = String(now.getSeconds()).padStart(2, '0');
            const ampm = hours >= 12 ? 'PM' : 'AM';
            hours = hours % 12;
            hours = hours ? hours : 12; // 0 becomes 12
            const formattedHours = String(hours).padStart(2, '0');
            
            footerClock.textContent = `${formattedHours}:${minutes}:${seconds} ${ampm}`;
        }
        setInterval(updateFooterClock, 1000);
        updateFooterClock();
    }


    // ==========================================================================
    // 16. Custom Animated Cursor
    // ==========================================================================
    const cursorDot = document.getElementById('cursor-dot');
    const cursorRing = document.getElementById('cursor-ring');
    
    if (cursorDot && cursorRing && typeof gsap !== 'undefined') {
        const dotX = gsap.quickTo(cursorDot, "x", { duration: 0.05, ease: "none" });
        const dotY = gsap.quickTo(cursorDot, "y", { duration: 0.05, ease: "none" });
        const ringX = gsap.quickTo(cursorRing, "x", { duration: 0.35, ease: "power3.out" });
        const ringY = gsap.quickTo(cursorRing, "y", { duration: 0.35, ease: "power3.out" });
        
        window.addEventListener('mousemove', (e) => {
            dotX(e.clientX - 4);
            dotY(e.clientY - 4);
            ringX(e.clientX - 20);
            ringY(e.clientY - 20);
        });
        
        // Hover state trigger
        const hoverSelector = 'a, button, .service-pill, .quote-char, .project-card, .footer-link, .theme-toggle, input';
        
        document.addEventListener('mouseover', (e) => {
            if (e.target.closest(hoverSelector)) {
                document.body.classList.add('cursor-hover');
            } else {
                document.body.classList.remove('cursor-hover');
            }
        });
        
        // Window edge visibility triggers
        document.addEventListener('mouseleave', () => {
            cursorDot.style.opacity = '0';
            cursorRing.style.opacity = '0';
        });
        document.addEventListener('mouseenter', () => {
            cursorDot.style.opacity = '1';
            cursorRing.style.opacity = '1';
        });
    }

    if (lenis) {
        lenis.on('scroll', handleNavbarScroll);
    } else {
        window.addEventListener('scroll', handleNavbarScroll, { passive: true });
    }
    
    handleNavbarScroll();
});
