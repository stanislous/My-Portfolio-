; (function () {

	'use strict';

	var isMobile = {
		Android: function () {
			return navigator.userAgent.match(/Android/i);
		},
		BlackBerry: function () {
			return navigator.userAgent.match(/BlackBerry/i);
		},
		iOS: function () {
			return navigator.userAgent.match(/iPhone|iPad|iPod/i);
		},
		Opera: function () {
			return navigator.userAgent.match(/Opera Mini/i);
		},
		Windows: function () {
			return navigator.userAgent.match(/IEMobile/i);
		},
		any: function () {
			return (isMobile.Android() || isMobile.BlackBerry() || isMobile.iOS() || isMobile.Opera() || isMobile.Windows());
		}
	};


	var fullHeight = function () {

		if (!isMobile.any()) {
			$('.js-fullheight').css('height', $(window).height());
			$(window).resize(function () {
				$('.js-fullheight').css('height', $(window).height());
			});
		}
	};

	// Parallax
	var parallax = function () {
		$(window).stellar();
	};

	var contentWayPoint = function () {
		var i = 0;
		$('.animate-box').waypoint(function (direction) {

			if (direction === 'down' && !$(this.element).hasClass('animated-fast')) {

				i++;

				$(this.element).addClass('item-animate');
				setTimeout(function () {

					$('body .animate-box.item-animate').each(function (k) {
						var el = $(this);
						setTimeout(function () {
							var effect = el.data('animate-effect');
							if (effect === 'fadeIn') {
								el.addClass('fadeIn animated-fast');
							} else if (effect === 'fadeInLeft') {
								el.addClass('fadeInLeft animated-fast');
							} else if (effect === 'fadeInRight') {
								el.addClass('fadeInRight animated-fast');
							} else {
								el.addClass('fadeInUp animated-fast');
							}

							el.removeClass('item-animate');
						}, k * 100, 'easeInOutExpo');
					});

				}, 50);

			}

		}, { offset: '85%' });
	};



	var goToTop = function () {

		$('.js-gotop').on('click', function (event) {

			event.preventDefault();

			$('html, body').animate({
				scrollTop: $('html').offset().top
			}, 500, 'easeInOutExpo');

			return false;
		});

		$(window).scroll(function () {

			var $win = $(window);
			if ($win.scrollTop() > 200) {
				$('.js-top').addClass('active');
			} else {
				$('.js-top').removeClass('active');
			}

		});

	};

	var pieChart = function () {
		$('.chart').easyPieChart({
			scaleColor: false,
			lineWidth: 4,
			lineCap: 'butt',
			barColor: '#FF9000',
			trackColor: "#f5f5f5",
			size: 160,
			animate: 1000
		});
	};

	var skillsWayPoint = function () {
		if ($('#fh5co-skills').length > 0) {
			$('#fh5co-skills').waypoint(function (direction) {

				if (direction === 'down' && !$(this.element).hasClass('animated')) {
					setTimeout(pieChart, 400);
					$(this.element).addClass('animated');
				}
			}, { offset: '90%' });
		}

	};


	// Loading page
	var loaderPage = function () {
		setTimeout(function () {
			$('.fh5co-loader').fadeOut('slow', function () {
			});
		}, 2500);
	};

	// Present the existing sections as focused, shareable portfolio views.
	// The content stays in one source of truth, while hashes provide tab-like
	// navigation without duplicating the resume, projects, or articles.
	var portfolioViews = function () {
		var validViews = ['home', 'about', 'experience', 'projects', 'writing'];

		var replayVisibleAnimations = function () {
			var animationClasses = ['fadeIn', 'fadeInLeft', 'fadeInRight', 'fadeInUp', 'animated-fast', 'item-animate'];
			var visibleItems = document.querySelectorAll('[data-portfolio-page].is-portfolio-active .animate-box');

			Array.prototype.forEach.call(visibleItems, function (element, index) {
				animationClasses.forEach(function (className) {
					element.classList.remove(className);
				});
				element.style.opacity = '0';

				setTimeout(function () {
					var effect = element.getAttribute('data-animate-effect') || 'fadeInUp';
					if (['fadeIn', 'fadeInLeft', 'fadeInRight'].indexOf(effect) === -1) {
						effect = 'fadeInUp';
					}
					element.style.opacity = '';
					element.classList.add(effect, 'animated-fast');
				}, index * 90);
			});
		};

		var activateView = function () {
			var requestedView = window.location.hash.replace('#', '').toLowerCase();
			var view = validViews.indexOf(requestedView) > -1 ? requestedView : 'home';

			document.body.classList.add('is-portfolio-routed');
			document.body.setAttribute('data-portfolio-view', view);

			document.querySelectorAll('[data-portfolio-page]').forEach(function (section) {
				var pages = section.getAttribute('data-portfolio-page').split(' ');
				section.classList.toggle('is-portfolio-active', pages.indexOf(view) > -1);
			});

			document.querySelectorAll('.portfolio-nav-link').forEach(function (link) {
				link.classList.toggle('active', link.getAttribute('href') === '#' + view);
			});

			window.scrollTo(0, 0);
			replayVisibleAnimations();
		};

		window.addEventListener('hashchange', activateView);
		document.addEventListener('portfolio:loaded', activateView);
		activateView();
	};

	// Zoom when Scrolling
	$(window).scroll(function () {
		var scroll = $(window).scrollTop();
		$(".fh5co-cover").css({
			backgroundSize: (100 + scroll / 100) + "%",
			top: -(scroll / 10) + "%",
		});
	});


	$(function () {
		portfolioViews();
		contentWayPoint();
		goToTop();
		loaderPage();
		fullHeight();
		parallax();
		// pieChart();
		skillsWayPoint();
	});

}());
