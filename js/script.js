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
        $('#project-desc').html($item.attr('data-desc'));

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
    $('#contact-form').off('submit').on('submit', function(e) {
        e.preventDefault(); 
        const $form = $(this);
        const formEl = this;
        const $message = $('#success-message');
        const $submitBtn = $form.find('.submit-btn');

        const formData = new FormData(formEl);
        const payload = Object.fromEntries(formData);
        delete payload.botcheck;
        
        $submitBtn.prop('disabled', true).text('SENDING...');

        fetch("https://api.web3forms.com/submit", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Accept": "application/json"
            },
            body: JSON.stringify(payload)
        })
        .then(function(response) {
            return response.json().then(function(data) {
                if (!response.ok || !data.success) {
                    throw new Error(data.message || "Submission failed");
                }
                return data;
            });
        })
        .then(function() {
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
            console.error("Contact form error:", err);
            alert("Could not send message: " + err.message);
            $submitBtn.prop('disabled', false).text('SEND');
        });
    });
});