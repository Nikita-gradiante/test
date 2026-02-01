(function ($) {
    "use strict";

    // Spinner
    var spinner = function () {
        setTimeout(function () {
            if ($('#spinner').length > 0) {
                $('#spinner').removeClass('show');
            }
        }, 1);
    };
    spinner();
    
    
    // Initiate the wowjs
    new WOW().init();


    // Sticky Navbar
    $(window).scroll(function () {
        if ($(this).scrollTop() > 300) {
            $('.sticky-top').addClass('shadow-sm').css('top', '0px');
        } else {
            $('.sticky-top').removeClass('shadow-sm').css('top', '-100px');
        }
    });
    
    
    // Back to top button
    $(window).scroll(function () {
        if ($(this).scrollTop() > 300) {
            $('.back-to-top').fadeIn('slow');
        } else {
            $('.back-to-top').fadeOut('slow');
        }
    });
    $('.back-to-top').click(function () {
        $('html, body').animate({scrollTop: 0}, 1500, 'easeInOutExpo');
        return false;
    });


    // Facts counter
    $('[data-toggle="counter-up"]').counterUp({
        delay: 10,
        time: 2000
    });


    // Testimonials carousel
    $(".testimonial-carousel").owlCarousel({
        autoplay: true,
        smartSpeed: 1000,
        items: 1,
        dots: false,
        loop: true,
        nav: true,
        navText : [
            '<i class="bi bi-chevron-left"></i>',
            '<i class="bi bi-chevron-right"></i>'
        ]
    });

    
})(jQuery);

// organization page box script
 // Optional: Simple fade-in effect on load
  document.addEventListener("DOMContentLoaded", () => {
    document.querySelectorAll('.impact-box').forEach(box => {
      box.style.opacity = 0;
      box.style.transform = "translateY(20px)";
      setTimeout(() => {
        box.style.transition = "all 0.8s ease";
        box.style.opacity = 1;
        box.style.transform = "translateY(0)";
      }, 200);
    });
  });


//   this is for box counterUp 
  document.addEventListener("DOMContentLoaded", () => {
    const counters = document.querySelectorAll(".percentage");

    counters.forEach(counter => {
      const target = +counter.getAttribute("data-target");
      let count = 0;

      const updateCount = () => {
        if (count < target) {
          count++;
          counter.innerText = count + "%";
          setTimeout(updateCount, 30); // Speed of counting
        } else {
          counter.innerText = target + "%";
        }
      };

      updateCount();
    });
  });


//   this is for 15%  increaseing  
  // document.addEventListener("DOMContentLoaded", () => {
  //   const counters = document.querySelectorAll(".percentage");

  //   counters.forEach(counter => {
  //     const target = +counter.getAttribute("data-target");
  //     let count = 0;

  //     const updateCount = () => {
  //       if (count < target) {
  //         count++;
  //         counter.innerText = count + "%";
  //         setTimeout(updateCount, 40); // Adjust speed if needed
  //       } else {
  //         counter.innerText = target + "%";
  //       }
  //     };

  //     updateCount();
  //   });
  // });

  // 


document.addEventListener("DOMContentLoaded", () => {
  const counters = document.querySelectorAll(".percentage");

  const runCounter = (counter) => {
    const target = +counter.getAttribute("data-target");
    let count = 0;

    const updateCount = () => {
      if (count < target) {
        count++;
        counter.innerText = count + "%";
        setTimeout(updateCount, 40); // Adjust speed here
      } else {
        counter.innerText = target + "%";
      }
    };

    updateCount();
  };

  // Intersection Observer to detect when section is visible
  const observer = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const counter = entry.target;
        runCounter(counter);
        observer.unobserve(counter); // Run only once
      }
    });
  }, { threshold: 0.5 }); // trigger when 50% visible

  counters.forEach(counter => {
    observer.observe(counter);
  });
});



//   this is for x count 
 document.addEventListener("DOMContentLoaded", () => {
    const counters = document.querySelectorAll(".count-up");

    counters.forEach(counter => {
      const target = +counter.getAttribute("data-target");
      const suffix = counter.getAttribute("data-suffix") || "";
      let count = 0;

      const update = () => {
        if (count < target) {
          count++;
          counter.textContent = count + suffix;
          setTimeout(update, 30);
        } else {
          counter.textContent = target + suffix;
        }
      };

      update();
    });
  });