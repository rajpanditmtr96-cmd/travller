document.addEventListener('DOMContentLoaded', () => {
    // 0. Mobile Navigation Menu Toggle
    const mobileMenuBtn = document.getElementById('mobileMenuBtn');
    const mainNav = document.getElementById('mainNav');

    function closeMobileNav() {
        if (mainNav && mainNav.classList.contains('open')) {
            mainNav.classList.remove('open');
            if (mobileMenuBtn) {
                mobileMenuBtn.setAttribute('aria-expanded', 'false');
                const icon = mobileMenuBtn.querySelector('i');
                if (icon) icon.className = 'fa-solid fa-bars';
            }
        }
    }

    if (mobileMenuBtn && mainNav) {
        mobileMenuBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            const isOpen = mainNav.classList.toggle('open');
            mobileMenuBtn.setAttribute('aria-expanded', String(isOpen));
            const icon = mobileMenuBtn.querySelector('i');
            if (icon) {
                icon.className = isOpen ? 'fa-solid fa-xmark' : 'fa-solid fa-bars';
            }
        });

        document.addEventListener('click', (e) => {
            if (mainNav.classList.contains('open') && !mainNav.contains(e.target) && !mobileMenuBtn.contains(e.target)) {
                closeMobileNav();
            }
        });
    }

    // 1. Navigation Active Link Toggle & Smooth Scroll
    const navLinks = document.querySelectorAll('nav a');
    navLinks.forEach(link => {
        link.addEventListener('click', function (e) {
            const href = this.getAttribute('href');
            if (href === '#') {
                e.preventDefault();
            }
            navLinks.forEach(item => item.classList.remove('active'));
            this.classList.add('active');
            closeMobileNav();
        });
    });

    // 2. Continuous Sliding Sequence (Ticker) Setup
    const container = document.querySelector('.sequence-container');
    const originalSequence = document.querySelector('.sequence');

    if (container && originalSequence) {
        if (container.querySelectorAll('.sequence').length < 2) {
            const clone = originalSequence.cloneNode(true);
            clone.setAttribute('aria-hidden', 'true');
            container.appendChild(clone);
        }

        const setTickerState = (state) => {
            container.querySelectorAll('.sequence').forEach(seq => {
                seq.style.animationPlayState = state;
            });
        };

        container.addEventListener('mouseenter', () => setTickerState('paused'));
        container.addEventListener('mouseleave', () => setTickerState('running'));
        container.addEventListener('touchstart', () => setTickerState('paused'), { passive: true });
        container.addEventListener('touchend', () => setTickerState('running'), { passive: true });
    }

    // 3. Curated Destinations Slider (Dynamic Pagination + Touch Swipe)
    const destTrack = document.getElementById('destinationsTrack');
    const destViewport = document.querySelector('.destinations-viewport');
    const prevDestBtn = document.getElementById('prevDestBtn');
    const nextDestBtn = document.getElementById('nextDestBtn');
    const destDotsContainer = document.getElementById('destSliderDots');
    const destWrapper = document.querySelector('.destinations-slider-wrapper');

    if (destTrack) {
        let currentSlidePage = 0;
        let autoSlideTimer = null;

        function getCardsPerPage() {
            if (window.innerWidth <= 768) return 1;
            if (window.innerWidth <= 1100) return 2;
            return 3;
        }

        function getTotalPages() {
            const cards = destTrack.querySelectorAll('.yatra-card');
            const perPage = getCardsPerPage();
            return Math.max(1, Math.ceil(cards.length / perPage));
        }

        function renderDots(totalPages) {
            if (!destDotsContainer) return;
            const existingDots = destDotsContainer.querySelectorAll('.dot');
            if (existingDots.length === totalPages) return;

            destDotsContainer.innerHTML = '';
            for (let i = 0; i < totalPages; i++) {
                const dot = document.createElement('button');
                dot.type = 'button';
                dot.className = 'dot' + (i === currentSlidePage ? ' active' : '');
                dot.setAttribute('data-page', String(i));
                dot.setAttribute('aria-label', `Destination page ${i + 1}`);
                dot.addEventListener('click', () => {
                    currentSlidePage = i;
                    updateDestSlider();
                    resetAutoSlide();
                });
                destDotsContainer.appendChild(dot);
            }
        }

        function updateDestSlider() {
            const cards = destTrack.querySelectorAll('.yatra-card');
            if (cards.length === 0) return;

            const perPage = getCardsPerPage();
            const totalPages = getTotalPages();

            if (currentSlidePage >= totalPages) {
                currentSlidePage = 0;
            }

            renderDots(totalPages);

            const targetIndex = Math.min(currentSlidePage * perPage, cards.length - 1);
            const targetCard = cards[targetIndex];
            const offset = targetCard.offsetLeft - cards[0].offsetLeft;

            destTrack.style.transform = `translateX(-${offset}px)`;

            if (destDotsContainer) {
                destDotsContainer.querySelectorAll('.dot').forEach((dot, index) => {
                    dot.classList.toggle('active', index === currentSlidePage);
                });
            }
        }

        function nextSlide() {
            const totalPages = getTotalPages();
            currentSlidePage = (currentSlidePage + 1) % totalPages;
            updateDestSlider();
        }

        function prevSlide() {
            const totalPages = getTotalPages();
            currentSlidePage = (currentSlidePage - 1 + totalPages) % totalPages;
            updateDestSlider();
        }

        if (nextDestBtn) {
            nextDestBtn.addEventListener('click', () => {
                nextSlide();
                resetAutoSlide();
            });
        }

        if (prevDestBtn) {
            prevDestBtn.addEventListener('click', () => {
                prevSlide();
                resetAutoSlide();
            });
        }

        // Mobile touch swipe support
        if (destViewport) {
            let touchStartX = 0;
            destViewport.addEventListener('touchstart', (e) => {
                touchStartX = e.changedTouches[0].screenX;
            }, { passive: true });

            destViewport.addEventListener('touchend', (e) => {
                const touchEndX = e.changedTouches[0].screenX;
                const diff = touchStartX - touchEndX;
                if (Math.abs(diff) > 45) {
                    if (diff > 0) {
                        nextSlide();
                    } else {
                        prevSlide();
                    }
                    resetAutoSlide();
                }
            }, { passive: true });
        }

        function startAutoSlide() {
            if (autoSlideTimer) clearInterval(autoSlideTimer);
            autoSlideTimer = setInterval(nextSlide, 5000);
        }

        function resetAutoSlide() {
            if (autoSlideTimer) clearInterval(autoSlideTimer);
            startAutoSlide();
        }

        if (destWrapper) {
            destWrapper.addEventListener('mouseenter', () => {
                if (autoSlideTimer) clearInterval(autoSlideTimer);
            });

            destWrapper.addEventListener('mouseleave', () => {
                startAutoSlide();
            });
        }

        window.addEventListener('resize', () => {
            updateDestSlider();
        });

        updateDestSlider();
        startAutoSlide();
    }

    // 4. Facility Section Pagination (1 / 2)
    const facilityPrevBtn = document.getElementById('facilityPrevBtn');
    const facilityNextBtn = document.getElementById('facilityNextBtn');
    const facilityCurrentPage = document.getElementById('facilityCurrentPage');
    const facilityTitle = document.getElementById('facilityTitle');
    const facilityDesc = document.getElementById('facilityDesc');
    const facilityFeatures = document.getElementById('facilityFeatures');

    if (facilityPrevBtn && facilityNextBtn && facilityCurrentPage) {
        const facilityData = [
            {
                page: 1,
                title: 'Finest Safety Systems',
                desc: 'Finest Safety Systems employs state-of-the-art technology and rigorous safety measures to safeguard your experience at every step of your tour. From meticulously maintained vehicles to highly trained staff, they prioritize your well-being without compromising on the quality of your adventure.',
                features: [
                    'Travel Alerts and Registration',
                    'Health and Medical Security',
                    'Travel Documentation',
                    'Money and Payment',
                    'Transportation Security',
                    'Local Knowledge Guide'
                ]
            },
            {
                page: 2,
                title: 'Comprehensive Tour Assistance',
                desc: 'Our comprehensive tour assistance guarantees 24/7 on-ground support, emergency medical protocols, verified heritage accommodations, and personalized concierge care across all tour circuits in India.',
                features: [
                    '24/7 Helpline Support',
                    'Verified Star Accommodations',
                    'Emergency First-Aid Response',
                    'Transparent Booking Costs',
                    'Multilingual Concierge',
                    'Dedicated Route Manager'
                ]
            }
        ];

        let activeFacilityIndex = 0;

        function updateFacilityContent(index) {
            const data = facilityData[index];
            if (!data) return;

            facilityCurrentPage.textContent = data.page;

            if (facilityTitle && facilityDesc && facilityFeatures) {
                facilityTitle.style.opacity = '0';
                facilityDesc.style.opacity = '0';
                facilityFeatures.style.opacity = '0';

                setTimeout(() => {
                    facilityTitle.textContent = data.title;
                    facilityDesc.textContent = data.desc;
                    facilityFeatures.innerHTML = data.features.map(feat => `
                        <div class="facility-feature-item">
                            <span class="facility-bullet"></span>
                            <span>${feat}</span>
                        </div>
                    `).join('');

                    facilityTitle.style.opacity = '1';
                    facilityDesc.style.opacity = '1';
                    facilityFeatures.style.opacity = '1';
                }, 200);
            }
        }

        facilityNextBtn.addEventListener('click', () => {
            activeFacilityIndex = (activeFacilityIndex + 1) % facilityData.length;
            updateFacilityContent(activeFacilityIndex);
        });

        facilityPrevBtn.addEventListener('click', () => {
            activeFacilityIndex = (activeFacilityIndex - 1 + facilityData.length) % facilityData.length;
            updateFacilityContent(activeFacilityIndex);
        });
    }

    // 5. Adventure Activities Interactive Switcher
    const adventureCards = document.querySelectorAll('.adventure-card');
    const advBadge = document.getElementById('advBadge');
    const advTitle = document.getElementById('advTitle');
    const advDesc = document.getElementById('advDesc');
    const advBullets = document.getElementById('advBullets');
    const advPhoto1 = document.getElementById('advPhoto1');
    const advPhoto2 = document.getElementById('advPhoto2');

    const adventureData = {
        paragliding: {
            badge: 'Paragliding',
            title: 'Horizon Dance: Unique Paragliding Perspectives.',
            desc: "Experience freedom in flight, soaring gracefully over landscapes, feeling the wind's embrace on an exhilarating paragliding escapade. Adventure awaits above!",
            bullets: ['Glide Experience', 'Scenic Views', 'Safety Measures', 'Adventurous Spirit'],
            photo1: 'https://images.unsplash.com/photo-1516592673884-4a382d1124c2?auto=format&fit=crop&w=800&q=80',
            photo2: 'https://images.unsplash.com/photo-1507035895480-2b3156c31fc8?auto=format&fit=crop&w=800&q=80'
        },
        ziplining: {
            badge: 'Zip Lining',
            title: 'Treetop Rush: High-Speed Zip Lining Thrills.',
            desc: 'Glide across breathtaking canyons, lush forest canopies, and roaring rivers. Feel the pure rush of adrenaline suspended high above nature’s wonders.',
            bullets: ['Canopy Speed', 'Valley Overlook', 'Dual Cable Safety', 'Trained Guides'],
            photo1: 'https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?auto=format&fit=crop&w=800&q=80',
            photo2: 'https://images.unsplash.com/photo-1508873696983-2df5293cb32f?auto=format&fit=crop&w=800&q=80'
        },
        bungee: {
            badge: 'Bungee Jumping',
            title: 'Defy Gravity: Ultimate Freefall Adrenaline.',
            desc: 'Take the ultimate leap of faith from towering cliffs and suspension bridges. Experience the unmatched euphoria of free-falling into pure wilderness.',
            bullets: ['High Altitude Jumps', 'Certified Gear', 'Extreme Thrill', 'Jump Master Guided'],
            photo1: 'https://images.unsplash.com/photo-1502680390469-be75c86b636f?auto=format&fit=crop&w=800&q=80',
            photo2: 'https://images.unsplash.com/photo-1517649763962-0c623266ddc0?auto=format&fit=crop&w=800&q=80'
        },
        skiing: {
            badge: 'Ski Touring',
            title: 'Powder Trails: Untamed Alpine Ski Escapes.',
            desc: 'Traverse untouched powder slopes, rugged mountain ridges, and serene alpine meadows. An exhilarating winter adventure for bold snow explorers.',
            bullets: ['Deep Powder Snow', 'High Alpine Routes', 'Pro Avalanche Gear', 'Spectacular Summits'],
            photo1: 'https://images.unsplash.com/photo-1551698618-1dfe5d97d256?auto=format&fit=crop&w=800&q=80',
            photo2: 'https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?auto=format&fit=crop&w=800&q=80'
        },
        rafting: {
            badge: 'Rafting',
            title: 'Wild Currents: White Water River Expeditions.',
            desc: 'Conquer raging river rapids, navigating roaring white-water gorges with skilled guides. Team up to ride the unstoppable power of nature.',
            bullets: ['Grade IV Rapids', 'River Gorge Views', 'Safety Helmets & Vests', 'Expert River Guides'],
            photo1: 'https://images.unsplash.com/photo-1530866495561-507c9faab2ed?auto=format&fit=crop&w=800&q=80',
            photo2: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=800&q=80'
        },
        surfing: {
            badge: 'Surfing',
            title: 'Ocean Rhythm: Riding Majestic Coastal Waves.',
            desc: 'Catch the swell of the open ocean, carving through pristine turquoise barrels under tropical sun. Embrace the soul and balance of the waves.',
            bullets: ['Consistent Swells', 'Warm Waters', 'Board Rentals', 'Scenic Coastlines'],
            photo1: 'https://images.unsplash.com/photo-1502680390469-be75c86b636f?auto=format&fit=crop&w=800&q=80',
            photo2: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=800&q=80'
        }
    };

    if (adventureCards.length > 0 && advBadge && advTitle && advDesc && advBullets) {
        adventureCards.forEach(card => {
            card.addEventListener('click', function () {
                const activityKey = this.getAttribute('data-activity');
                const data = adventureData[activityKey];
                if (!data) return;

                adventureCards.forEach(c => c.classList.remove('active'));
                this.classList.add('active');

                advBadge.style.opacity = '0';
                advTitle.style.opacity = '0';
                advDesc.style.opacity = '0';
                advBullets.style.opacity = '0';
                if (advPhoto1) advPhoto1.style.opacity = '0';
                if (advPhoto2) advPhoto2.style.opacity = '0';

                setTimeout(() => {
                    advBadge.textContent = data.badge;
                    advTitle.textContent = data.title;
                    advDesc.textContent = data.desc;
                    advBullets.innerHTML = data.bullets.map(bullet => `
                        <div class="adventure-bullet-item">
                            <span class="adventure-dot"></span>
                            <span>${bullet}</span>
                        </div>
                    `).join('');

                    if (advPhoto1) {
                        advPhoto1.src = data.photo1;
                        advPhoto1.alt = data.title;
                    }
                    if (advPhoto2) {
                        advPhoto2.src = data.photo2;
                        advPhoto2.alt = data.title;
                    }

                    advBadge.style.opacity = '1';
                    advTitle.style.opacity = '1';
                    advDesc.style.opacity = '1';
                    advBullets.style.opacity = '1';
                    if (advPhoto1) advPhoto1.style.opacity = '1';
                    if (advPhoto2) advPhoto2.style.opacity = '1';
                }, 180);
            });
        });
    }

    // 6. Footer Left-Moving Photo Gallery Strip (Seamless Infinite Loop)
    const footerTrack = document.getElementById('footerGalleryTrack');
    if (footerTrack) {
        const firstGroup = footerTrack.querySelector('.footer-gallery-group');
        if (firstGroup && footerTrack.querySelectorAll('.footer-gallery-group').length < 2) {
            const cloneGroup = firstGroup.cloneNode(true);
            cloneGroup.setAttribute('aria-hidden', 'true');
            footerTrack.appendChild(cloneGroup);
        }
    }

    // 7. Booking / Tour Inquiry Modal
    const bookingModal = document.getElementById('bookingModal');
    const bookingModalClose = document.getElementById('bookingModalClose');
    const bookingModalBackdrop = document.getElementById('bookingModalBackdrop');
    const bookingForm = document.getElementById('bookingForm');
    const tourPackageInput = document.getElementById('tourPackage');

    function openBookingModal(packageName = '') {
        if (!bookingModal) return;
        closeMobileNav();
        if (tourPackageInput && packageName) {
            tourPackageInput.value = packageName;
        }
        bookingModal.classList.add('open');
        bookingModal.setAttribute('aria-hidden', 'false');
        document.body.style.overflow = 'hidden';
    }

    function closeBookingModal() {
        if (!bookingModal) return;
        bookingModal.classList.remove('open');
        bookingModal.setAttribute('aria-hidden', 'true');
        document.body.style.overflow = '';
    }

    document.querySelectorAll('[data-open-booking]').forEach(trigger => {
        trigger.addEventListener('click', (e) => {
            e.preventDefault();
            const pkg = trigger.getAttribute('data-package') || '';
            openBookingModal(pkg);
        });
    });

    // Open booking modal from tour cards, category pills, or ultimate cards
    document.querySelectorAll('.tour-card').forEach(card => {
        card.addEventListener('click', (e) => {
            e.preventDefault();
            const title = card.querySelector('.card-title')?.textContent?.replace(/\s+/g, ' ').trim() || '';
            openBookingModal(title);
        });
    });

    document.querySelectorAll('.box .same, .box .same2, .box .same3').forEach(pill => {
        pill.addEventListener('click', () => {
            const title = pill.querySelector('.text-new')?.textContent?.replace(/\s+/g, ' ').trim() || '';
            openBookingModal(title);
        });
    });

    document.querySelectorAll('.ultimate-card').forEach(card => {
        card.addEventListener('click', () => {
            const dest = card.querySelector('.ultimate-badge span')?.textContent?.trim() || '';
            openBookingModal(dest);
        });
    });

    if (bookingModalClose) bookingModalClose.addEventListener('click', closeBookingModal);
    if (bookingModalBackdrop) bookingModalBackdrop.addEventListener('click', closeBookingModal);

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            closeBookingModal();
            closeMobileNav();
        }
    });

    if (bookingForm) {
        bookingForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const name = document.getElementById('travelerName')?.value.trim() || '';
            const phone = document.getElementById('travelerPhone')?.value.trim() || '';
            const pkg = tourPackageInput?.value.trim() || 'Custom India Tour';
            const date = document.getElementById('travelDate')?.value.trim() || 'Flexible';
            const count = document.getElementById('travelersCount')?.value.trim() || '2';

            const message = `Hello Heritage Tours and Travels,%0AName: ${encodeURIComponent(name)}%0APhone: ${encodeURIComponent(phone)}%0APackage/Destination: ${encodeURIComponent(pkg)}%0APreferred Date: ${encodeURIComponent(date)}%0ATravelers: ${encodeURIComponent(count)}`;
            window.open(`https://wa.me/918017799093?text=${message}`, '_blank', 'noopener,noreferrer');
            closeBookingModal();
            bookingForm.reset();
        });
    }
});
