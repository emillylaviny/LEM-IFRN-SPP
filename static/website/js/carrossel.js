  (function () {
    var track = document.getElementById('matCarouselTrack');
    var prevBtn = document.getElementById('matPrevBtn');
    var nextBtn = document.getElementById('matNextBtn');
    var cards = track.querySelectorAll('.mat-card');
    var currentIndex = 0;

    function getVisibleCount() {
      var width = window.innerWidth;
      if (width <= 575.98) return 1;
      if (width <= 991.98) return 2;
      return 3;
    }

    function getMaxIndex() {
      var visible = getVisibleCount();
      return Math.max(0, cards.length - visible);
    }

    function updateCarousel() {
      var maxIndex = getMaxIndex();
      if (currentIndex > maxIndex) currentIndex = maxIndex;
      if (currentIndex < 0) currentIndex = 0;

      var cardWidth = cards[0].getBoundingClientRect().width;
      var gap = parseFloat(getComputedStyle(track).gap) || 0;
      var offset = currentIndex * (cardWidth + gap);

      track.style.transform = 'translateX(-' + offset + 'px)';

      prevBtn.disabled = currentIndex <= 0;
      nextBtn.disabled = currentIndex >= maxIndex;
    }

    prevBtn.addEventListener('click', function () {
      currentIndex -= 1;
      updateCarousel();
    });

    nextBtn.addEventListener('click', function () {
      currentIndex += 1;
      updateCarousel();
    });

    window.addEventListener('resize', updateCarousel);
    window.addEventListener('load', updateCarousel);
    updateCarousel();
  })();