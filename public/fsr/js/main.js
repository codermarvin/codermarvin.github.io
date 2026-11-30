/* ===================================================================
 * Dazzle - Main JS
 *
 * ------------------------------------------------------------------- */

(function ($) {

	"use strict";

	var cfg = {
		scrollDuration: 800 // smoothscroll duration
	},

		$WIN = $(window);

	// Add the User Agent to the <html>
	// will be used for IE10 detection (Mozilla/5.0 (compatible; MSIE 10.0; Windows NT 6.2; Trident/6.0))
	var doc = document.documentElement;
	doc.setAttribute('data-useragent', navigator.userAgent);


	/* Preloader 
	 * -------------------------------------------------- */
	var ssPreloader = function () {

		$WIN.on('load', function () {

			// force page scroll position to top at page refresh
			$('html, body').animate({ scrollTop: 0 }, 'normal');

			// will fade out the whole preloader DIV that covers the website.
			$("#preloader").delay(500).fadeOut('slow');

		});
	};


	/* Mobile Menu
	 * ---------------------------------------------------- */
	var ssMobileMenu = function () {

		var toggleButton = $('.header-menu-toggle'),
			nav = $('#header-nav-wrap');

		toggleButton.on('click', function (event) {
			event.preventDefault();

			toggleButton.toggleClass('is-clicked');
			nav.slideToggle();
		});

		if (toggleButton.is(':visible')) nav.addClass('mobile');

		$(window).resize(function () {
			if (toggleButton.is(':visible')) nav.addClass('mobile');
			else nav.removeClass('mobile');
		});

		$('#header-nav-wrap').find('a').on("click", function () {

			if (nav.hasClass('mobile')) {
				toggleButton.toggleClass('is-clicked');
				nav.slideToggle();
			}
		});

	};


	/* FitVids
	 * ---------------------------------------------------- */
	var ssFitVids = function () {
		$(".fluid-video-wrapper").fitVids();
	};



	/* Owl Carousel
	  * ------------------------------------------------------ */
	var ssOwlCarousel = function () {
		var $carousel = $("#testimonial-slider .owl-carousel");
		if (!$carousel.length) return;

		var escapeHtml = function (str) {
			return String(str || "")
				.replace(/&/g, "&amp;")
				.replace(/</g, "&lt;")
				.replace(/>/g, "&gt;")
				.replace(/"/g, "&quot;")
				.replace(/'/g, "&#39;");
		};

		var renderSlide = function (review) {
			var rating = 5;
			var stars = "";
			for (var i = 0; i < rating; i++) {
				stars += '<i class="fa fa-star" aria-hidden="true"></i>';
			}
			var isApple = review.store === "apple";
			var storeClass = isApple ? "store-apple" : "store-google";
			var storeIcon = isApple ? "fa-apple" : "fa-android";
			var storeLabel = review.storeLabel || (isApple ? "App Store" : "Google Play");

			return (
				'<div class="testimonial-slide">' +
				'<div class="testimonial-rating" aria-label="5 out of 5 stars">' + stars + '</div>' +
				'<p>' + escapeHtml(review.text) + '</p>' +
				'<div class="testimonial-author">' +
				'<div class="author-info">' +
				'<span class="author-name">' + escapeHtml(review.author) + '</span>' +
				'<span class="position store-badge ' + storeClass + '">' +
				'<i class="fa ' + storeIcon + '" aria-hidden="true"></i> ' + escapeHtml(storeLabel) +
				'</span>' +
				'</div>' +
				'</div>' +
				'</div>'
			);
		};

		var shuffleArray = function (arr) {
			var copy = arr.slice();
			for (var i = copy.length - 1; i > 0; i--) {
				var j = Math.floor(Math.random() * (i + 1));
				var temp = copy[i];
				copy[i] = copy[j];
				copy[j] = temp;
			}
			return copy;
		};

		var pickAndAlternate = function (reviews, totalSlides, stats) {
			var applePool = [];
			var googlePool = [];
			for (var i = 0; i < reviews.length; i++) {
				if (reviews[i].store === "apple") {
					applePool.push(reviews[i]);
				} else if (reviews[i].store === "google") {
					googlePool.push(reviews[i]);
				}
			}

			var totalPool = applePool.length + googlePool.length;
			var targetTotal = Math.min(totalSlides, totalPool);
			if (targetTotal <= 0) return [];

			var appleRatingCount = stats && stats.apple ? Number(stats.apple.ratingCount) : 0;
			var googleRatingCount = stats && stats.google ? Number(stats.google.ratingCount) : 0;
			var appleShare =
				isFinite(appleRatingCount) && isFinite(googleRatingCount) &&
					appleRatingCount > 0 && googleRatingCount > 0
					? appleRatingCount / (appleRatingCount + googleRatingCount)
					: applePool.length / totalPool;

			var appleCount = 0;
			var googleCount = 0;
			if (applePool.length === 0) {
				googleCount = targetTotal;
			} else if (googlePool.length === 0) {
				appleCount = targetTotal;
			} else {
				appleCount = Math.min(applePool.length, Math.max(1, Math.round(appleShare * targetTotal)));
				googleCount = Math.min(googlePool.length, targetTotal - appleCount);
				if (appleCount + googleCount < targetTotal) {
					appleCount = Math.min(applePool.length, targetTotal - googleCount);
				}
			}

			var pickedApple = shuffleArray(applePool).slice(0, appleCount);
			var pickedGoogle = shuffleArray(googlePool).slice(0, googleCount);
			return shuffleArray(pickedApple.concat(pickedGoogle));
		};

		var formatCount = function (num) {
			var floored = Math.floor(num);
			try {
				return new Intl.NumberFormat("en-US").format(floored);
			} catch (e) {
				return String(floored).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
			}
		};

		var renderCombinedStats = function (stats) {
			var combined = stats && stats.combined;
			if (!combined || typeof combined !== "object") return;

			var downloads = Number(combined.downloads);
			var ratingCount = Number(combined.ratingCount);
			var averageRating = Number(combined.averageRating);

			if (
				!isFinite(downloads) || downloads <= 0 || downloads > 1000000000 ||
				!isFinite(ratingCount) || ratingCount <= 0 || ratingCount > 100000000 ||
				!isFinite(averageRating) || averageRating < 1 || averageRating > 5
			) {
				return;
			}

			var $container = $("#fsr-download-stats");
			if (!$container.length) return;

			var $avgEl = $container.find('[data-stat="avg-rating"]');
			var $ratingCountEl = $container.find('[data-stat="rating-count"]');
			var $downloadCountEl = $container.find('[data-stat="download-count"]');

			var setFinalValues = function () {
				$avgEl.text(averageRating.toFixed(1));
				$ratingCountEl.text(formatCount(ratingCount));
				$downloadCountEl.text(formatCount(downloads));
			};

			var prefersReducedMotion =
				window.matchMedia &&
				window.matchMedia("(prefers-reduced-motion: reduce)").matches;

			var hasAnimated = false;
			var startCountUp = function () {
				if (hasAnimated) return;
				hasAnimated = true;

				if (prefersReducedMotion || typeof window.requestAnimationFrame !== "function") {
					setFinalValues();
					return;
				}

				var duration = 1200;
				var startTime = null;

				var step = function (timestamp) {
					if (startTime === null) startTime = timestamp;
					var elapsed = timestamp - startTime;
					var progress = Math.min(elapsed / duration, 1);
					var eased = 1 - Math.pow(1 - progress, 3);

					$avgEl.text((averageRating * eased).toFixed(1));
					$ratingCountEl.text(formatCount(Math.round(ratingCount * eased)));
					$downloadCountEl.text(formatCount(Math.round(downloads * eased)));

					if (progress < 1) {
						window.requestAnimationFrame(step);
					} else {
						setFinalValues();
					}
				};

				window.requestAnimationFrame(step);
			};

			if (prefersReducedMotion) {
				setFinalValues();
			} else {
				$avgEl.text("0.0");
				$ratingCountEl.text("0");
				$downloadCountEl.text("0");
			}

			$container.removeAttr("hidden");
			$container.removeClass("aos-animate");

			if (window.AOS) {
				if (typeof window.AOS.refreshHard === "function") {
					window.AOS.refreshHard();
				} else if (typeof window.AOS.refresh === "function") {
					window.AOS.refresh();
				}
			}

			if (prefersReducedMotion) return;

			var watchVisibilityFallback = function () {
				if ("IntersectionObserver" in window) {
					var observer = new IntersectionObserver(
						function (entries) {
							for (var i = 0; i < entries.length; i++) {
								if (entries[i].isIntersecting) {
									observer.disconnect();
									startCountUp();
									break;
								}
							}
						},
						{ threshold: 0.25 }
					);
					observer.observe($container[0]);
				} else {
					$container.waypoint({
						handler: function () {
							startCountUp();
							this.destroy();
						},
						offset: "85%"
					});
				}
			};

			if ($container.hasClass("aos-init") && !$container.hasClass("aos-animate") && "MutationObserver" in window) {
				var classObserver = new MutationObserver(function () {
					if ($container.hasClass("aos-animate")) {
						classObserver.disconnect();
						window.setTimeout(startCountUp, 300);
					}
				});
				classObserver.observe($container[0], {
					attributes: true,
					attributeFilter: ["class"]
				});
			} else {
				watchVisibilityFallback();
			}
		};

		var initCarousel = function () {
			$carousel.owlCarousel({
				loop: true,
				nav: false,
				autoHeight: true,
				items: 1,
				autoplay: true,
				autoplayTimeout: 6000,
				autoplayHoverPause: true
			});
		};

		var parseLiveAppleReviews = function (rssData) {
			var rawEntries = rssData && rssData.feed && rssData.feed.entry;
			if (!rawEntries) return [];
			var entries = $.isArray(rawEntries) ? rawEntries : [rawEntries];
			var excludePattern = /\b(delete|archive|refund|bug|crash|not working)\b/i;
			var placeholderAuthor = /^(app store user|google play user|a google user|anonymous)$/i;
			var live = [];

			for (var i = 0; i < entries.length; i++) {
				var entry = entries[i];
				var ratingLabel = entry && entry["im:rating"] && entry["im:rating"].label;
				if (Number(ratingLabel) !== 5) continue;

				var author = $.trim((entry.author && entry.author.name && entry.author.name.label) || "").replace(/\s+/g, " ");
				var text = $.trim((entry.content && entry.content.label) || "").replace(/\s+/g, " ");
				if (!author || placeholderAuthor.test(author) || text.length < 5 || text.length > 500 || excludePattern.test(text)) {
					continue;
				}

				live.push({
					id: "apple-" + ((entry.id && entry.id.label) || ("live-" + i)),
					store: "apple",
					storeLabel: "App Store",
					author: author,
					rating: 5,
					text: text,
					date: (entry.updated && entry.updated.label) || new Date().toISOString()
				});
			}
			return live;
		};

		var mergeReviews = function (baseReviews, liveAppleReviews) {
			var seen = {};
			var merged = [];
			var all = (liveAppleReviews || []).concat(baseReviews || []);

			for (var i = 0; i < all.length; i++) {
				var item = all[i];
				if (!item || !item.text) continue;
				var key = String(item.text).replace(/\s+/g, " ").trim().toLowerCase();
				if (seen[key]) continue;
				seen[key] = true;
				merged.push(item);
			}
			return merged;
		};

		initCarousel();

		var latestStats = null;
		var baseReviews = [];
		var liveAppleReviews = [];

		var applyReviews = function (reviews, stats) {
			if (!reviews || reviews.length === 0) return;
			var selected = pickAndAlternate(reviews, 8, stats);
			if ($carousel.hasClass("owl-loaded")) {
				$carousel.trigger("destroy.owl.carousel");
			}
			var slidesHtml = $.map(selected, renderSlide).join("");
			$carousel.html(slidesHtml);
			initCarousel();
		};

		var reviewsReq = $.ajax({
			url: "data/reviews.json",
			dataType: "json",
			cache: false,
			timeout: 5000
		}).then(
			function (data) { return data; },
			function () { return null; }
		);

		var liveAppleReq = $.ajax({
			url: "https://itunes.apple.com/us/rss/customerreviews/page=1/id=1567406091/sortby=mostrecent/json",
			dataType: "json",
			cache: false,
			timeout: 4000
		}).then(
			function (rssData) { return parseLiveAppleReviews(rssData); },
			function () { return []; }
		);

		reviewsReq.done(function (data) {
			latestStats = data && data.stats ? data.stats : null;
			if (latestStats) {
				renderCombinedStats(latestStats);
			}
			baseReviews = data && Array.isArray(data.reviews) ? data.reviews : [];
			var merged = mergeReviews(baseReviews, liveAppleReviews);
			if (merged.length > 0) {
				applyReviews(merged, latestStats);
			}
		});

		liveAppleReq.done(function (liveItems) {
			if (!liveItems || liveItems.length === 0) return;
			liveAppleReviews = liveItems;
			var beforeCount = baseReviews.length;
			var merged = mergeReviews(baseReviews, liveAppleReviews);
			if (merged.length > beforeCount) {
				applyReviews(merged, latestStats);
			}
		});
	};


	/* Highlight the current section in the navigation bar
	  * ------------------------------------------------------ */
	var ssWaypoints = function () {

		var sections = $("section"),
			navigation_links = $(".header-main-nav li a");

		sections.waypoint({

			handler: function (direction) {

				var active_section;

				active_section = $('section#' + this.element.id);

				if (direction === "up") active_section = active_section.prev();

				var active_link = $('.header-main-nav li a[href="#' + active_section.attr("id") + '"]');

				navigation_links.parent().removeClass("current");
				active_link.parent().addClass("current");

			},

			offset: '25%'

		});
	};


	/* Smooth Scrolling
	  * ------------------------------------------------------ */
	var ssSmoothScroll = function () {

		$('.smoothscroll').on('click', function (e) {
			var target = this.hash;
			if (!/^#[A-Za-z][A-Za-z0-9_-]*$/.test(target)) return;

			var targetEl = document.getElementById(target.slice(1));
			if (!targetEl) return;

			var $target = $(targetEl);

			e.preventDefault();
			e.stopPropagation();

			$('html, body').stop().animate({
				'scrollTop': $target.offset().top
			}, cfg.scrollDuration, 'swing', function () {
				window.location.hash = target;
			});

		});

	};



	/* Placeholder Plugin Settings
	  * ------------------------------------------------------ */
	var ssPlaceholder = function () {
		$('input, textarea, select').placeholder();
	};



	/* Alert Boxes
	------------------------------------------------------- */
	var ssAlertBoxes = function () {

		$('.alert-box').on('click', '.close', function () {
			$(this).parent().fadeOut(500);
		});

	};



	/* Animate On Scroll
		  * ------------------------------------------------------ */
	var ssAOS = function () {

		AOS.init({
			offset: 200,
			duration: 600,
			easing: 'ease-in-sine',
			delay: 300,
			once: true,
			disable: 'mobile'
		});

	};


	/* Back to Top
	  * ------------------------------------------------------ */
	var ssBackToTop = function () {

		var pxShow = 500,         // height on which the button will show
			fadeInTime = 400,         // how slow/fast you want the button to show
			fadeOutTime = 400,         // how slow/fast you want the button to hide
			scrollSpeed = 300,         // how slow/fast you want the button to scroll to top. can be a value, 'slow', 'normal' or 'fast'
			goTopButton = $("#go-top")

		// Show or hide the sticky footer button
		$(window).on('scroll', function () {
			if ($(window).scrollTop() >= pxShow) {
				goTopButton.fadeIn(fadeInTime);
			} else {
				goTopButton.fadeOut(fadeOutTime);
			}
		});
	};


	/* Initialize
	 * ------------------------------------------------------ */
	(function ssInit() {

		ssPreloader();
		ssMobileMenu();
		ssFitVids();
		ssOwlCarousel();
		ssWaypoints();
		ssSmoothScroll();
		ssPlaceholder();
		ssAlertBoxes();
		ssAOS();
		ssBackToTop();

	})();


})(jQuery);