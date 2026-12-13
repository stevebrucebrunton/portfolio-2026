$(document).ready(function() {
    console.log("PORTFOLIO LOGIC LOADED");

    /* - 1. TRAFFIC CONTROLLER: VIP PRELOAD & GRID REVEAL - */
    const $grid = $('.gallery-grid');
    let essentialMedia = ['images/bg2.avif']; 
    
    $('.gallery-item').each(function() {
        let bgUrl = $(this).css('background-image');
        bgUrl = bgUrl.replace(/^url\(["']?/, '').replace(/["']?\)$/, '');
        if (bgUrl && bgUrl !== 'none') {
            essentialMedia.push(bgUrl);
        }
    });

    function revealGrid() {
        $grid.addClass('loaded');
        preloadGalleryMedia(); 
    }

    if (essentialMedia.length > 0) {
        let loadedCount = 0;
        $.each(essentialMedia, function(i, src) {
            let img = new Image();
            img.onload = img.onerror = function() {
                loadedCount++;
                if (loadedCount === essentialMedia.length) {
                    revealGrid();
                }
            };
            img.src = src;
        });
        
        setTimeout(function() {
            if (!$grid.hasClass('loaded')) revealGrid();
        }, 2500);
    } else {
        revealGrid();
    }

    /* - 2. GALLERY MEDIA PRELOADER - */
    function preloadGalleryMedia() {
        let galleryImagesToPreload = [];
        $('.gallery-item').each(function() {
            const srcs = $(this).attr('data-src').split(',');
            srcs.forEach(src => galleryImagesToPreload.push(src.trim()));
        });
        $(galleryImagesToPreload).each(function() { 
            $('<img/>')[0].src = this; 
        });
    }

    /* - 3. LIGHTBOX SEAMLESS SLIDER & TOUCH SUPPORT - */
    const $galleryItems = $('.gallery-item');
    let currentProjectIndex = 0;
    let currentImages = []; 
    let currentSubIndex = 0; 

    $galleryItems.on('touchstart', function() {
        $(this).addClass('touch-active');
    }).on('touchend touchcancel', function() {
        $(this).removeClass('touch-active');
    });

    function updateLightboxContent() {
        $('#lightbox-img').attr('src', currentImages[currentSubIndex]);

        if (currentImages.length > 1) {
            $('#page-counter').text(`${currentSubIndex + 1} / ${currentImages.length}`).css('visibility', 'visible');
        } else {
            $('#page-counter').css('visibility', 'hidden');
        }
    }

    function openLightbox(projectIndex, subIndex = 0) {
        currentProjectIndex = projectIndex;
        const $item = $galleryItems.eq(projectIndex);
        const srcData = $item.attr('data-src');
        currentImages = srcData.split(',').map(s => s.trim());
        currentSubIndex = subIndex;

        $('#project-title').text($item.attr('data-title'));
        $('#project-desc').text($item.attr('data-desc'));

        updateLightboxContent();

        if (!$('#lightbox').is(':visible')) {
            $('#lightbox').css('display', 'flex').hide().fadeIn(200);
        }
    }

    function nextMedia() {
        if (currentSubIndex < currentImages.length - 1) {
            currentSubIndex++;
            updateLightboxContent();
        } else {
            let newIndex = currentProjectIndex + 1;
            if (newIndex >= $galleryItems.length) newIndex = 0;
            openLightbox(newIndex, 0);
        }
    }

    function prevMedia() {
        if (currentSubIndex > 0) {
            currentSubIndex--;
            updateLightboxContent();
        } else {
            let newIndex = currentProjectIndex - 1;
            if (newIndex < 0) newIndex = $galleryItems.length - 1;
            const prevItemSrc = $galleryItems.eq(newIndex).attr('data-src');
            const prevImages = prevItemSrc.split(',').map(s => s.trim());
            openLightbox(newIndex, prevImages.length - 1);
        }
    }

    $galleryItems.on('click', function() { openLightbox($galleryItems.index(this)); });
    $('.next-btn, #lightbox-img').on('click', function(e) { e.stopPropagation(); nextMedia(); });
    $('.prev-btn').on('click', function(e) { e.stopPropagation(); prevMedia(); });

    $('.close-btn, #lightbox').on('click', function(e) {
        if (!$(e.target).closest('.lightbox-content').length || $(e.target).is('.close-btn')) {
            $('#lightbox').fadeOut(200);
        }
    });

    $(document).on('keydown', function(e) {
        if ($('#lightbox').is(':visible')) {
            if (e.which === 37) { prevMedia(); }
            if (e.which === 39) { nextMedia(); }
            if (e.which === 27) { $('.close-btn').trigger('click'); }
        }
    });

    /* - 4. CONTACT FORM SUBMISSION - */
    $('#contact-form').on('submit', function(e) {
        e.preventDefault(); 
        const $form = $(this);
        const formEl = this;
        const $message = $('#success-message');
        const $submitBtn = $form.find('.submit-btn');
        
        $submitBtn.prop('disabled', true).text('SENDING...');

        const formData = new FormData(formEl);

        const controller = new AbortController();
        const timeoutId = setTimeout(function() {
            controller.abort();
        }, 25000);

        fetch("https://formsubmit.co/ajax/stevebrucebrunton@gmail.com", {
            method: "POST",
            headers: {
                "Accept": "application/json"
            },
            body: formData,
            signal: controller.signal
        })
        .then(function(response) {
            clearTimeout(timeoutId);
            if (!response.ok) {
                throw new Error("Server returned status " + response.status);
            }
            return response.text();
        })
        .then(function(text) {
            let data = {};
            try {
                data = JSON.parse(text);
            } catch (parseErr) {
                data = { success: true };
            }

            if (data.success === "false" || data.success === false) {
                throw new Error(data.message || "Submission rejected");
            }

            $form.fadeOut(300, function() {
                $message.fadeIn(300);
                $submitBtn.prop('disabled', false).text('SEND');
                setTimeout(function() {
                    $message.fadeOut(300, function() { 
                        formEl.reset(); 
                        $form.fadeIn(300); 
                    });
                }, 3000); 
            });
        })
        .catch(function(err) {
            clearTimeout(timeoutId);
            console.error("Contact form error:", err);
            if (err.name === "AbortError") {
                alert("The server took too long to respond. Your message may have still gone through, so please wait a moment before trying again.");
            } else {
                alert("Something went wrong sending your message. Please try again.");
            }
            $submitBtn.prop('disabled', false).text('SEND');
        });
    });
});