// Register GSAP plugins
gsap.registerPlugin(ScrollTrigger);

// ================== LENIS SMOOTH SCROLL ==================
const lenis = new Lenis({
    duration: 1.2,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    direction: 'vertical',
    gestureDirection: 'vertical',
    smooth: true,
    mouseMultiplier: 1,
    smoothTouch: false,
    touchMultiplier: 2,
});
function raf(time) { lenis.raf(time); requestAnimationFrame(raf); }
requestAnimationFrame(raf);

// ================== PRELOADER ==================
window.addEventListener('load', () => {
    const tl = gsap.timeline();
    tl.to(".preloader-progress", { opacity: 0, duration: 0.5, delay: 2 })
      .to(".preloader-logo", { opacity: 0, y: -50, duration: 0.5 }, "-=0.2")
      .to(".preloader", { yPercent: -100, duration: 1, ease: "power4.inOut" })
      .add(() => document.body.classList.remove('loading'))
      .from(".hero-title span", { y: 100, opacity: 0, duration: 1.2, stagger: 0.2, ease: "power4.out" }, "-=0.5")
      .from(".delay-1", { y: 30, opacity: 0, duration: 1, ease: "power3.out" }, "-=0.8")
      .from(".delay-2", { y: 30, opacity: 0, duration: 1, ease: "power3.out" }, "-=0.8");
});

// ================== CUSTOM CURSOR ==================
const cursorDot = document.querySelector('.cursor-dot');
const cursorGlow = document.querySelector('.cursor-glow');

window.addEventListener('mousemove', (e) => {
    gsap.to(cursorDot, { x: e.clientX, y: e.clientY, duration: 0.1 });
    gsap.to(cursorGlow, { x: e.clientX, y: e.clientY, duration: 0.5, ease: "power2.out" });
});

document.querySelectorAll('a, button, .menu-card').forEach(el => {
    el.addEventListener('mouseenter', () => {
        gsap.to(cursorGlow, { scale: 2, backgroundColor: 'rgba(212, 175, 55, 0.1)', duration: 0.3 });
    });
    el.addEventListener('mouseleave', () => {
        gsap.to(cursorGlow, { scale: 1, backgroundColor: 'transparent', duration: 0.3 });
    });
});

// ================== NAVBAR SCROLL ==================
const navbar = document.querySelector('.navbar');
window.addEventListener('scroll', () => {
    if (window.scrollY > 50) navbar.classList.add('scrolled');
    else navbar.classList.remove('scrolled');
});

// ================== THREE.JS LUXURY PARTICLES ==================
const initThreeJS = () => {
    const container = document.getElementById('canvas-container');
    if(!container) return;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.appendChild(renderer.domElement);

    // Create golden particles
    const particlesGeometry = new THREE.BufferGeometry();
    const particlesCount = 300;
    const posArray = new Float32Array(particlesCount * 3);

    for(let i = 0; i < particlesCount * 3; i++) {
        posArray[i] = (Math.random() - 0.5) * 20; // Spread wide
    }

    particlesGeometry.setAttribute('position', new THREE.BufferAttribute(posArray, 3));

    // Custom circle texture for particles
    const canvas = document.createElement('canvas');
    canvas.width = 16; canvas.height = 16;
    const context = canvas.getContext('2d');
    const gradient = context.createRadialGradient(8, 8, 0, 8, 8, 8);
    gradient.addColorStop(0, 'rgba(212,175,55,1)');
    gradient.addColorStop(1, 'rgba(212,175,55,0)');
    context.fillStyle = gradient;
    context.fillRect(0,0,16,16);
    const texture = new THREE.CanvasTexture(canvas);

    const material = new THREE.PointsMaterial({
        size: 0.08,
        map: texture,
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false
    });

    const particlesMesh = new THREE.Points(particlesGeometry, material);
    scene.add(particlesMesh);

    camera.position.z = 5;

    // Mouse interaction
    let mouseX = 0; let mouseY = 0;
    document.addEventListener('mousemove', (e) => {
        mouseX = e.clientX / window.innerWidth - 0.5;
        mouseY = e.clientY / window.innerHeight - 0.5;
    });

    const clock = new THREE.Clock();

    const animate = () => {
        requestAnimationFrame(animate);
        const elapsedTime = clock.getElapsedTime();

        particlesMesh.rotation.y = elapsedTime * 0.05;
        particlesMesh.rotation.x = elapsedTime * 0.02;

        // Subtle parallax with mouse
        camera.position.x += (mouseX * 0.5 - camera.position.x) * 0.05;
        camera.position.y += (-mouseY * 0.5 - camera.position.y) * 0.05;
        camera.lookAt(scene.position);

        renderer.render(scene, camera);
    }
    animate();

    window.addEventListener('resize', () => {
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(window.innerWidth, window.innerHeight);
    });
};
initThreeJS();

// ================== GSAP ANIMATIONS ==================

// Hero Parallax Image
gsap.to(".hero-img", {
    scrollTrigger: {
        trigger: ".hero",
        start: "top top",
        end: "bottom top",
        scrub: true
    },
    y: 200,
    ease: "none"
});

// Parallax Elements
gsap.utils.toArray('.parallax-img img').forEach(img => {
    gsap.to(img, {
        scrollTrigger: {
            trigger: img.parentElement,
            start: "top bottom",
            end: "bottom top",
            scrub: true
        },
        y: 50,
        ease: "none"
    });
});

// Animated Counters
const counters = document.querySelectorAll('.counter');
counters.forEach(counter => {
    ScrollTrigger.create({
        trigger: counter,
        start: "top 85%",
        once: true,
        onEnter: () => {
            const target = parseFloat(counter.getAttribute('data-target'));
            const isFloat = counter.classList.contains('float-num');
            gsap.to(counter, {
                innerHTML: target,
                duration: 2,
                ease: "power2.out",
                snap: { innerHTML: isFloat ? 0.1 : 1 },
                onUpdate: function() {
                    if(isFloat) counter.innerHTML = Number(this.targets()[0].innerHTML).toFixed(1);
                }
            });
        }
    });
});

// Horizontal Menu Scroll
const menuCarousel = document.querySelector('.menu-carousel');
if(menuCarousel && window.innerWidth > 992) {
    gsap.to(menuCarousel, {
        x: () => -(menuCarousel.scrollWidth - window.innerWidth + 200),
        ease: "none",
        scrollTrigger: {
            trigger: ".menu-showcase",
            start: "top top",
            end: "+=1500",
            scrub: 1,
            pin: true
        }
    });
}

// Experience Cards Fade In
gsap.utils.toArray('.exp-card').forEach((card, i) => {
    gsap.from(card, {
        scrollTrigger: {
            trigger: card,
            start: "top 85%"
        },
        y: 50,
        opacity: 0,
        duration: 1,
        ease: "power3.out"
    });
});

// Magnetic Buttons
document.querySelectorAll('.magnetic-btn').forEach(btn => {
    btn.addEventListener('mousemove', (e) => {
        const rect = btn.getBoundingClientRect();
        const x = (e.clientX - rect.left - rect.width / 2) * 0.3;
        const y = (e.clientY - rect.top - rect.height / 2) * 0.3;
        gsap.to(btn, { x, y, duration: 0.3, ease: 'power2.out' });
    });
    btn.addEventListener('mouseleave', () => {
        gsap.to(btn, { x: 0, y: 0, duration: 0.8, ease: 'elastic.out(1, 0.3)' });
    });
});
