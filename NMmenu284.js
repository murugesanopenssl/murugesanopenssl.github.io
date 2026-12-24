// https://pdfcoffee.com/download/let-us-c-yashwant-kanetkar-3-pdf-free.html
// https://abhyass.wordpress.com/wp-content/uploads/2016/09/thedesignofunixoperatingsystem_m_bach.pdf
(
	function injectDisabledLinkStyles()
	{
		if( document.getElementById('disabled-link-styles'))
		{
			return;
		}
		const style = document.createElement('style');
		style.id = 'disabled-link-styles';
		style.textContent = `
			.nav-item a[style*="not-allowed"],
			.submenu a[style*="not-allowed"]
			{
				cursor: not-allowed !important;
				pointer-events: none !important;
				opacity: 0.5 !important;
				text-decoration: none !important;
				color: #888 !important;
				background-color: rgba(0, 0, 0, 0.1) !important;
			}
			.nav-item a[style*="not-allowed"]:hover,
			.submenu a[style*="not-allowed"]:hover
			{
				background-color: rgba(0, 0, 0, 0.1) !important;
				color: #888 !important;
				padding-left: 20px !important;
			}
			.nav-item a[style*="not-allowed"]::after,
			.submenu a[style*="not-allowed"]::after
			{
				content: " 🚫";
				font-size: 0.8em;
				margin-left: 5px;
			}
		`;
		document.head.appendChild(style);
		console.log('✓ Disabled link styles injected');
	}
)();
let firebaseScriptsLoaded = false;
let firebaseInitialized = false;
function handleSpendingPage()
{
	console.log("=== Handling spending.html ===");
	const messageDiv = document.getElementById("message");
	if( messageDiv )
	{
		messageDiv.textContent = "Initializing...";
	}
	if( typeof firebase !== 'undefined' && firebase.database )
	{
		console.log("Firebase already available, reinitializing...");
		firebaseInitialized = false;
		initializeSpendingApp();
		return;
	}
	if( !firebaseScriptsLoaded )
	{
		console.log("Loading Firebase scripts...");
		loadFirebaseScripts(() =>
			{
			console.log("Firebase scripts loaded successfully");
			firebaseScriptsLoaded = true;
			initializeSpendingApp();
			}
		);
	}
	else
	{
		waitForFirebase(() =>
			{
			initializeSpendingApp();
			}
		);
	}
}
function loadFirebaseScripts(callback)
{
	const existingScripts = document.querySelectorAll('script[src*="firebase"]');
	existingScripts.forEach(script =>
		{
		console.log("Removing existing Firebase script:", script.src);
		script.remove();
		}
	);
	const appScript = document.createElement('script');
	appScript.src = 'https://www.gstatic.com/firebasejs/11.0.1/firebase-app-compat.js';
	appScript.onload = () =>
	{
		console.log("Firebase App script loaded");
		const dbScript = document.createElement('script');
		dbScript.src = 'https://www.gstatic.com/firebasejs/11.0.1/firebase-database-compat.js';
		dbScript.onload = () =>
		{
			console.log("Firebase Database script loaded");
			callback();
		};
		dbScript.onerror = () =>
		{
			console.error("Failed to load Firebase Database script");
			alert("Failed to load Firebase Database. Please check your internet connection.");
		};
		document.head.appendChild(dbScript);
	};
	appScript.onerror = () =>
	{
		console.error("Failed to load Firebase App script");
		alert("Failed to load Firebase. Please check your internet connection.");
	};
	document.head.appendChild(appScript);
}
function waitForFirebase(callback, maxAttempts = 20)
{
	let attempts = 0;
	const checkInterval = setInterval(() =>
		{
			attempts++;
			console.log("Waiting for Firebase... attempt", attempts);
			if( typeof firebase !== 'undefined' && firebase.database)
			{
				console.log("✓ Firebase available!");
				clearInterval(checkInterval);
				callback();
			}
			else if(attempts >= maxAttempts)
			{
				console.error("Firebase not available after", attempts, "attempts");
				clearInterval(checkInterval);
				const messageDiv = document.getElementById("message");
				if( messageDiv )
				{
					messageDiv.textContent = "Error: Firebase failed to load. Please refresh the page.";
				}
				alert("Firebase initialization timeout.\n\nPlease refresh the page (F5).");
			}
		},
	300);
}
function initializeSpendingApp()
{
	console.log("=== Initializing spending app ===");
	const messageDiv = document.getElementById("message");
	if( messageDiv)
	{
		messageDiv.textContent = "Loading data from Firebase...";
	}
	setTimeout(() =>
	{
		if( typeof window.initAndLoad === 'function')
		{
			console.log("Calling window.initAndLoad()");
			window.initAndLoad();
		}
		else if(typeof initAndLoad === 'function')
		{
			console.log("Calling initAndLoad()");
			initAndLoad();
		}
		else
		{
			console.error("initAndLoad function not found!");
			const scripts = document.querySelectorAll('.main-content script');
			console.log("Found", scripts.length, "scripts in main-content");
			scripts.forEach((script, index) =>
				{
					if( !script.src )
					{
						console.log("Executing inline script", index);
						try
						{
							eval(script.textContent);
						}
						catch( error )
						{
							console.error("Error executing script", index, ":", error);
						}
					}
				}
			);
			setTimeout( () =>
			{
				if( 'function' === typeof window.initAndLoad )
				{
					window.initAndLoad();
				}
				else if(typeof initAndLoad === 'function')
				{
					initAndLoad();
				}
				else
				{
					console.error("Still can't find initAndLoad!");
					if( messageDiv )
					{
						messageDiv.textContent = "Error: Failed to initialize. Please refresh the page.";
					}
				}
			}, 500);
		}
	}, 100);
}
function processPageScripts(content, htmlFileName)
{
	var tempDiv = document.createElement('div');
	tempDiv.innerHTML = content;
	var scripts = tempDiv.querySelectorAll('script');
	console.log("Found", scripts.length, "script tags");
	scripts.forEach(function(script, index)
		{
			console.log("Processing script", index + 1);
			var newScript = document.createElement('script');
			if( script.src )
			{
				console.log("External script:", script.src);
				newScript.src = script.src;
			}
			else
			{
				var scriptText = script.textContent;
				if( !scriptText.includes( 'DisplayMainMenu' ) )
				{
					console.log("Inline script, length:", scriptText.length);
					newScript.textContent = scriptText;
				}
				else
				{
					console.log("Skipping DisplayMainMenu script");
					return;
				}
			}
			if( script.type )
			{
				newScript.type = script.type;
			}
			document.body.appendChild(newScript);
		}
	);
}
function updateNavigationState(htmlFileName)
{
	let lifeFinanceHelperLink = document.querySelector(".sidebar-header #life-finance-helper");
	if( lifeFinanceHelperLink )
	{
		lifeFinanceHelperLink.setAttribute("href", "#");
		lifeFinanceHelperLink.setAttribute("onclick", "loadMainContent(event)");
	}
	document.querySelectorAll(".nav-item a, .submenu a").forEach(link =>
		{
			if( link.dataset.originalHref )
			{
				link.setAttribute("href", link.dataset.originalHref);
				delete link.dataset.originalHref;
			}
			if( link.dataset.originalOnclick )
			{
				link.setAttribute("onclick", link.dataset.originalOnclick);
				delete link.dataset.originalOnclick;
			}
			link.style.cursor = "";
			link.style.textDecoration = "";
			link.style.pointerEvents = "";
			link.style.color = "";
			link.style.opacity = "";
			link.style.backgroundColor = "";
			link.classList.remove("disabled-link");
		}
	);
	document.querySelectorAll(".nav-item").forEach(item =>
		{
		item.classList.remove("active");
		}
	);
	let activeLink = document.querySelector(`[onclick*="${htmlFileName}"]`);
	if( activeLink )
	{
		const parentNavItem = activeLink.closest(".nav-item");
		if( parentNavItem )
		{
			parentNavItem.classList.add("active");
		}
		const originalHref = activeLink.getAttribute("href");
		const originalOnclick = activeLink.getAttribute("onclick");
		if( originalHref )
		{
			activeLink.dataset.originalHref = originalHref;
		}
		if( originalOnclick )
		{
			activeLink.dataset.originalOnclick = originalOnclick;
		}
		activeLink.removeAttribute("href");
		activeLink.removeAttribute("onclick");
		activeLink.style.cursor = "not-allowed";
		activeLink.style.textDecoration = "none";
		activeLink.style.pointerEvents = "none";
		activeLink.style.color = "#888";
		activeLink.style.opacity = "0.5";
		activeLink.style.backgroundColor = "rgba(0,0,0,0.1)";
		activeLink.classList.add("disabled-link");
		console.log("✓ Disabled link for currently displayed page:", htmlFileName);
	}
}
(	function addDisabledLinkStyles()
	{
		const style = document.createElement('style');
		style.textContent = `
		.disabled-link
		{
			cursor: not-allowed !important;
			pointer-events: none !important;
			opacity: 0.5 !important;
			text-decoration: none !important;
			color: #888 !important;
			background-color: rgba(0,0,0,0.1) !important;
		}
		.disabled-link:hover
		{
			background-color: rgba(0,0,0,0.1) !important;
			color: #888 !important;
		}
		.nav-item.active > .nav-link
		{
			background: rgba(255, 255, 255, 0.1);
			padding-left: 25px;
		}
		`;
		document.head.appendChild(style);
	}
)();
function showDefault()
{
	if( document.getElementById( "CategoryAmountDetailsTab" ) )
	{
		document.getElementById( "CategoryAmountDetailsTab" ).style.display = "none";
	}
	if( document.getElementById( "HomeTable" ) )
	{
		document.getElementById( "HomeTable" ).style.display = "none";
	}
	let p = document.getElementById( "PreventWastage" );
	if( p )
	{
		p.style.display = "table";
	}
}
function getTodaysDate()
{
	var today = new Date();
	var day = today.getDate();
	var month = today.toLocaleString( 'default', { month: 'short' } );
	var year = today.getFullYear();
	return day + '-' + month + '-' + year;
}
function addTodaysRow()
{
	var table = document.getElementById( "PreventWastage" ).getElementsByTagName( 'tbody' )[0];
	var newRow = table.insertRow( table.rows.length );
	var cell1 = newRow.insertCell( 0 );
}
function toggleSubmenu01()
{
	var submenu = document.getElementById( 'financialResourcesMenu01' );
	var button = document.getElementById( 'toggleButton01' );
	if( 'none' === submenu.style.display )
	{
		submenu.style.display = 'block';
		button.innerHTML = 'Close Financial Service Menu';
	}
	else
	{
		submenu.style.display = 'none';
		button.innerHTML = 'Show Financial Resources';
	}
}
function toggleSubmenu02()
{
	var submenu = document.getElementById( 'financialResourcesMenu02' );
	var button = document.getElementById( 'toggleButton02' );
	if( 'none' === submenu.style.display )
	{
		submenu.style.display = 'block';
		button.innerHTML = 'Close GOVT RESOURCE Menu';
	}
	else
	{
		submenu.style.display = 'none';
		button.innerHTML = 'Show GOVT Resources';
	}
}
function MainPageHomeLoadContent( event, htmlFileName )
{
	if( "HandleBankAMB.html" == htmlFileName )
	{
		document.title = "ATM Card exception usage";
	}
	else if( "my-kt-rank-chatgpt-Fri-09-Jan-2026.html" == htmlFileName )
	{
		document.title = "Knowledge Transfer Case Study – SBI Fixed Deposit Optimization";
	}
	else if( "my-gold-loan.html" == htmlFileName )
	{
		document.title = "Applu gold loan only at SBI/banks";
	}
	event.preventDefault();
	var xhr = new XMLHttpRequest();
	var url = htmlFileName;
	xhr.open( "GET", url, true );
	xhr.responseType = "document";
	xhr.onload = function()
	{
		if( 200 === xhr.status )
		{
			var content = xhr.response.documentElement.innerHTML;
			document.querySelector( ".main-content" ).innerHTML = content;
			let lifeFinanceHelperLink = document.querySelector( ".sidebar-header #life-finance-helper" );
			if( lifeFinanceHelperLink )
			{
				lifeFinanceHelperLink.setAttribute( "href", "#" );
				lifeFinanceHelperLink.setAttribute( "onclick", "loadMainContent( event )" );
			}
			document.querySelectorAll( ".nav-item" ).forEach( item =>
				{
					item.classList.remove( "active" );
				}
			);
			let activeLink = document.querySelector(`[href="${htmlFileName}"]`);
			if( activeLink )
			{
				activeLink.closest( ".nav-item" ).classList.add( "active" );
			}
		}
		else
		{
			alert( "Failed to load content: " + xhr.status );
		}
	};
	xhr.onerror = function()
	{
		alert( "Request error1 occurred." );
	};
	xhr.send();
}
	function loadMainContent(event)
	{
		event.preventDefault();
		var originalContent = `
		<HEADER class="content-header">
			<H1>Welcome to Murugesan Life Finance Helper</H1>
			<P class="tagline">Empowering financial literacy for low and middle-class families through Murugesan guidance</P>
		</HEADER>
		<SECTION class="hero-section">
			<TABLE class="td-black-text">
				<TR>
					<TD valign='top' align='left'>
						<DIV class="mission-card">
							<H2>Murugesan's Mission</H2>
							<P>
								After 2019, Murugesan noticed increasing financial difficulties among low and middle-class families. This website shares practical information to help people handle money issues throughout their lifetime.
							</P>
						</DIV>
					</TD>
					<TD class="content-column">
						<DIV class="purpose-card">
							<H2>Murugesan's Purpose</H2>
							<P>
								Based on the challenges people face, Murugesan's financial management provides comprehensive guidance on banking, spending management, utilities, and technology — all aimed at helping you make better financial decisions and live more comfortably.
							</P>
						</DIV>
					</TD>
					<TD class="content-column">
						<DIV class="feature-box">
							<DIV class="feature-icon">&#x1F3E6;</DIV>
							<H3>Murugesan Banking Solutions</H3>
							<P>Learn about Post Office schemes, FD interest rates, inter-bank transfers, and more.</P>
						</DIV>
					</TD>
				</TR>
				<TR>
					<TD class="content-column">
						<DIV class="feature-box">
							<DIV class="feature-icon">&#x1F4B0;</DIV>
							<H3>Murugesan Smart Spending</H3>
							<P>Track your daily expenses, visualize spending patterns, and discover saving strategies.</P>
						</DIV>
					</TD>
					<TD class="content-column">
						<DIV class="feature-box">
							<DIV class="feature-icon">&#x1F527;</DIV>
							<H3>Murugesan Practical Utilities</H3>
							<P>Home maintenance tips and knowledge sharing for everyday household problems.</P>
						</DIV>
					</TD>
					<TD class="content-column">
						<DIV class="feature-box">
							<DIV class="feature-icon">&#x1F4BB;</DIV>
							<H3>Murugesan Technology Help</H3>
							<P>Windows tips, network solutions, and technical guides for everyone.</P>
						</DIV>
					</TD>
				</TR>
				<TR>
					<TD class="content-column">
						<DIV class="feature-box">
							<DIV class="feature-icon">&#x1F4CA;</DIV>
							<H3>Murugesan Track Progress</H3>
							<P>Monitor your financial journey with visitor tracking and calendar planning.</P>
						</DIV>
					</TD>
					<TD class="content-column">
						<DIV class="feature-box">
							<DIV class="feature-icon">&#x1F331;</DIV>
							<H3>Murugesan Sustainable Living</H3>
							<P>Learn about sustainable practices and achieve your personal goals.</P>
						</DIV>
					</TD>
				</TR>
			</TABLE>
		</SECTION>
		`;
		document.querySelector(".main-content").innerHTML = originalContent;
		var sidebarLink = document.querySelector(".sidebar-header #life-finance-helper");
		if( sidebarLink )
		{
			sidebarLink.removeAttribute("href");
			sidebarLink.removeAttribute("onclick");
		}
	}
			document.addEventListener( 'DOMContentLoaded', function()
				{
					const navItems = document.querySelectorAll( '.nav-item' );
					const submenuItems = document.querySelectorAll( '.submenu-item' );
					navItems.forEach( item =>
						{
							const navLink = item.querySelector( '.nav-link' );
							const submenu = item.querySelector( '.submenu' );
							if( submenu )
							{
								navLink.addEventListener( 'click', function( e )
									{
										e.preventDefault();
										navItems.forEach( otherItem =>
											{
												if( item !== otherItem )
												{
													otherItem.classList.remove( 'active' );
												}
											}
										);
										item.classList.toggle( 'active' );
									}
								);
							}
						}
					);
				submenuItems.forEach( item =>
				{
					const submenuLink = item.querySelector( '.submenu-link' );
					const submenuLevel2 = item.querySelector( '.submenu-level-2' );
					if( submenuLevel2 )
					{
						submenuLink.addEventListener( 'click', function( e )
							{
								e.stopPropagation();
								submenuItems.forEach( otherItem =>
									{
										if( item !== otherItem )
										{
											otherItem.classList.remove( 'active' );
										}
									}
								);
								item.classList.toggle( 'active' );
							}
						);
					}
				}
				);
				const currentPath = window.location.pathname;
				const allLinks = document.querySelectorAll( '.sidebar a' );
				allLinks.forEach( link =>
				{
					if( currentPath === link.getAttribute( 'href' ) || link.href === window.location.href )
					{
						link.classList.add( 'active' );
						let parent = link.closest( '.nav-item' );
						if( parent )
						{
							parent.classList.add( 'active' );
						}
						let submenuParent = link.closest( '.submenu-item' );
						if( submenuParent )
						{
							submenuParent.classList.add( 'active' );
						}
					}
				}
				);
				const focusableElements = document.querySelectorAll( '.sidebar a, .sidebar button' );
				focusableElements.forEach( ( element, index ) =>
				{
					element.addEventListener( 'keydown', function( e )
						{
							let nextElement;
							switch( e.key )
							{
								case 'ArrowDown':
									e.preventDefault();
									nextElement = focusableElements[index + 1];
									if( nextElement )
									{
										nextElement.focus();
									}
									break;
								case 'ArrowUp':
									e.preventDefault();
									nextElement = focusableElements[index - 1];
									if( nextElement )
									{
										nextElement.focus();
									}
									break;
								case 'Enter':
								case ' ':
									e.preventDefault();
									element.click();
									break;
							}
						}
					);
				}
				);
				let touchStartX = 0;
				let touchEndX = 0;
				function handleSwipe()
				{
					if( 768 >= window.innerWidth )
					{
						const sidebar = document.querySelector( '.sidebar' );
						if( touchStartX - 50 > touchEndX )
						{
							sidebar.style.transform = 'translateX(-100%)';
						}
						if( touchStartX + 50 < touchEndX )
						{
							sidebar.style.transform = 'translateX( 0 )';
						}
					}
				}
				document.addEventListener( 'touchstart', e =>
				{
				touchStartX = e.changedTouches[0].screenX;
				}
				);
				document.addEventListener( 'touchend', e =>
				{
					touchEndX = e.changedTouches[0].screenX;
					handleSwipe();
				}
				);
				const anchorLinks = document.querySelectorAll( 'a[href^="#"]' );
				anchorLinks.forEach( link =>
				{
					link.addEventListener( 'click', function( e )
						{
							const href = this.getAttribute( 'href' );
								if( '#' !== href && document.querySelector( href ) )
								{
									e.preventDefault();
									const target = document.querySelector( href );
									target.scrollIntoView(
										{
											behavior: 'smooth',
											block: 'start'
										}
									);
								}
						}
					);
				}
				);
				document.body.style.opacity = '0';
				setTimeout( () =>
					{
						document.body.style.transition = 'opacity 0.5s ease';
						document.body.style.opacity = '1';
					}, 100
				);
				console.log( 'Sidebar navigation initialized' );
				console.log( 'Total navigation items:', navItems.length );
				console.log( 'Total submenu items:', submenuItems.length );
				function saveMenuState()
				{
				const activeItems = [];
				document.querySelectorAll( '.nav-item.active' ).forEach( ( item, index ) =>
					{
						activeItems.push( index );
					}
				);
				sessionStorage.setItem( 'activeMenuItems', JSON.stringify( activeItems ) );
				}
				function restoreMenuState()
				{
				const savedState = sessionStorage.getItem( 'activeMenuItems' );
				if( savedState )
				{
					const activeItems = JSON.parse( savedState );
					const allNavItems = document.querySelectorAll( '.nav-item' );
					activeItems.forEach( index =>
						{
							if( allNavItems[index] )
							{
								allNavItems[index].classList.add( 'active' );
							}
						}
					);
				}
				}
				restoreMenuState();
				window.addEventListener( 'beforeunload', saveMenuState );
				}
			);
			function PreventLifeInsurance(event, htmlFileName, lang = 'kn')
			{
				event.preventDefault();
				console.log("=== PreventLifeInsurance called ===");
				console.log("Loading file:", htmlFileName, "with language:", lang);
				// Update document title based on file name
				const titles = {
					"HandleBankAMB.html": "ATM Card exception usage",
					"ippb-awareness-indian-citizens.html": "IPPB Premium Savings Tips",
					"Self-Insurance-Plan-for-Parents.html": "Personal Self insurance Example",
					"post-office-mis.html": "Monthly Income Scheme (MIS)",
					"receive-tomorrow-mis-interest.html": "MIS Interest After 9 PM – Leap Year Adjustment & Transfer",
					"steps-to-open-rd-postoffice.html": "Recurring Deposit (RD)",
					"ssa-account-deposit.html": "SSA Account",
					"td-better-than-mis-nsc.html": "SCSS BETTER THAN PPF/TD/MIS/NSC/RD",
					"ppf-scss-comparison.html": "SCSS BETTER THAN PPF",
					"pre-closure-NSC-steps.html": "PRE CLOSURE NSC STEPS",
					"Steps-to-save-money-from-mis.html": "STEPS TO SAVE MONEY FROM MIS",
					"spending.html": "Daily Spending",
					"2-wheeler-4-wheeler-rank.html": "Vehicle ranking",
					"my-gold-loan.html": "Apply gold loan only at SBI/banks",
					"my-kt-rank-chatgpt-Fri-09-Jan-2026.html": "Knowledge Transfer Case Study – SBI Fixed Deposit Optimization"
				};
				if (titles[htmlFileName]) {
					document.title = titles[htmlFileName];
				}
				// Load the HTML content via AJAX
				var xhr = new XMLHttpRequest();
				xhr.open("GET", htmlFileName, true);
				xhr.responseType = "text";
				xhr.onload = function () {
					if (xhr.status === 200) {
						let content = xhr.responseText;
						// Remove unwanted DisplayMainMenu calls
						content = content.replace(/<SCRIPT>\s*DisplayMainMenu\(\);\s*<\/SCRIPT>/gi, '');
						content = content.replace(/DisplayMainMenu\(\);?/gi, '');
						// Insert content into main content area
						const mainContent = document.querySelector(".main-content");
						if (mainContent) {
							mainContent.innerHTML = content;
							// Process scripts
							const tempDiv = document.createElement('div');
							tempDiv.innerHTML = content;
							const scripts = tempDiv.querySelectorAll('script');
							scripts.forEach(script => {
								const newScript = document.createElement('script');
								if (script.src) {
									newScript.src = script.src;
								} else {
									if (!script.textContent.includes('DisplayMainMenu')) {
										newScript.textContent = script.textContent;
									}
								}
								if (script.type) newScript.type = script.type;
								document.body.appendChild(newScript);
							});
							// Show selected language content
							showLang(lang);
							// Disable currently selected language in the submenu
							const languageLinks = document.querySelectorAll("tr td a");
							languageLinks.forEach(link => {
								const linkLang = link.getAttribute("onclick")?.match(/showLang\('(\w+)'\)/)?.[1];
								if (linkLang === lang) {
									link.removeAttribute("href");
									link.style.pointerEvents = "none";
									link.style.cursor = "not-allowed";
									link.style.opacity = "0.5";
									link.style.textDecoration = "none";
									link.style.color = "#888";
								} else {
									// restore other language links
									link.style.pointerEvents = "auto";
									link.style.cursor = "pointer";
									link.style.opacity = "1";
									link.style.textDecoration = "underline";
									link.style.color = "";
								}
							});
						}
					} else {
						console.error("XHR failed with status:", xhr.status);
						alert("Failed to load content: " + xhr.status);
					}
				};
				xhr.onerror = function () {
					console.error("XHR error occurred");
					alert("Request error2 occurred.");
				};
				xhr.send();
			}
			function loadHomeContent( event, htmlFileName )
			{
				if (event)
				{
					event.preventDefault();
				}

				// C drive / local file mode
				if (window.location.protocol === "file:")
				{
					window.location.href = htmlFileName;
					return;
				}
				console.log("=== loadHomeContent called ===");
				console.log("Loading file:", htmlFileName );
				if( "HandleBankAMB.html" == htmlFileName )
				{
				document.title = "ATM Card exception usage";
				}
				else if( "ippb-awareness-indian-citizens.html" == htmlFileName )
				{
				document.title = "IPPB Premium Savings Tips";
				}
				else if( "Self-Insurance-Plan-for-Parents.html" == htmlFileName )
				{
				document.title = "Personal Self insurance Example";
				}
				else if( "post-office-mis.html" == htmlFileName )
				{
					document.title = "Monthly Income Scheme (MIS)";
				}
				else if( "receive-tomorrow-mis-interest.html" == htmlFileName )
				{
					document.title = "MIS Interest After 9 PM – Leap Year Adjustment & Transfer";
				}
				else if( "steps-to-open-rd-postoffice.html" == htmlFileName )
				{
					document.title = "Recurring Deposit (RD)";
				}
				else if( "ssa-account-deposit.html" == htmlFileName )
				{
				document.title = "SSA Account";
				}
				else if( "td-better-than-mis-nsc.html" == htmlFileName )
				{
					document.title = "SCSS BETTER THAN PPF/TD/MIS/NSC/RD";
				}
				else if( "ppf-scss-comparison.html" == htmlFileName )
				{
					document.title = "SCSS BETTER THAN PPF";
				}
				else if( "pre-closure-NSC-steps.html" == htmlFileName )
				{
					document.title = "PRE CLOSURE NSC STEPS";
				}
				else if( "Steps-to-save-money-from-mis.html" == htmlFileName )
				{
				document.title = "STEPS TO SAVE MONEY FROM MIS";
				}
				else if( "spending.html" == htmlFileName )
				{
				document.title = "Daily Spending";
				console.log("Setting title to 'Daily Spending'");
				}
				else if( "2-wheeler-4-wheeler-rank.html" == htmlFileName )
				{
				document.title = "Vehicle ranking";
				console.log("Setting title to 'Daily Spending'");
				}
				else if( "my-gold-loan.html" == htmlFileName )
				{
				document.title = "Apply gold loan only at SBI/banks";
				console.log("Setting title to 'Daily Spending'");
				}
				else if( "my-kt-rank-chatgpt-Fri-09-Jan-2026.html" == htmlFileName )
				{
				document.title = "Knowledge Transfer Case Study – SBI Fixed Deposit Optimization";
				}
				else if( "my-gold-loan.html" == htmlFileName )
				{
				document.title = "Applu gold loan only at SBI/banks";
				}
				event.preventDefault();
				var xhr = new XMLHttpRequest();
				// Remove the leading slash if it exists
				const sanitizedFileName = htmlFileName.startsWith('/') ? htmlFileName.substring(1) : htmlFileName;
				// Use a relative path. 
				// This works because index.html and the sub-files are in the same folder.
				const url = "./" + sanitizedFileName;
				console.log("Constructed URL:", url);
				xhr.open("GET", url, true);
				xhr.responseType = "text";
				function setActiveMenu(activeText)
				{
				document.querySelectorAll(".nav-link").forEach(link =>
				{
					link.classList.remove("active-menu");
					if (link.textContent.trim() === activeText)
					{
						link.classList.add("active-menu");
					}
				});
				}
				xhr.onload = function()
				{
					console.log("XHR onload - status:", xhr.status);
					if( 200 === xhr.status )
					{
						var content = xhr.responseText;
						console.log("Content loaded, length:", content.length);
						content = content.replace(/<SCRIPT>\s*DisplayMainMenu\(\);\s*<\/SCRIPT>/gi, '');
						content = content.replace(/DisplayMainMenu\(\);?/gi, '');
						const mainContent = document.querySelector(".main-content");
						console.log("Main content area:", mainContent ? "FOUND" : "NOT FOUND");
						if( mainContent)
						{
							document.querySelectorAll("SCRIPT[data-loaded-page]").forEach(function(script){
								script.remove();
							});
							mainContent.innerHTML = content;
							/*
							mainContent.querySelectorAll("SCRIPT").forEach(function(script) {
								const newScript = document.createElement("SCRIPT");
								newScript.type = "text/javascript";
								newScript.text = script.textContent;
								newScript.setAttribute("data-loaded-page","true");
								document.body.appendChild(newScript);
							});
							*/
							var tempDiv = document.createElement('div');
							tempDiv.innerHTML = content;
							var scripts = tempDiv.querySelectorAll('script');
							console.log("Found", scripts.length, "script tags");
							scripts.forEach(function(script, index)
								{
									console.log("Processing script", index + 1);
									var newScript = document.createElement('script');
									if( script.src )
									{
										console.log("External script:", script.src);
										newScript.src = script.src;
										if( script.src.includes('firebase'))
										{
											console.log("Firebase script detected");
											newScript.onload = function()
											{
												console.log("Firebase script loaded:", script.src);
											};
										}
									}
									else
									{
										var scriptText = script.textContent;
										if( !scriptText.includes( 'DisplayMainMenu' ) )
										{
											console.log("Inline script, length:", scriptText.length);
											newScript.textContent = scriptText;
										}
										else
										{
											console.log("Skipping DisplayMainMenu script");
										}
									}
									if( script.type )
									{
										newScript.type = script.type;
									}
									newScript.setAttribute("data-loaded-page", "true");
									document.body.appendChild(newScript);
								}
							);
							console.log("All scripts processed");
							// ==========================================
							// FIX: MANUAL LANGUAGES INITIALIZATION FOR INJECTED DOM
							// ==========================================
							if( htmlFileName.includes("td-better-than-mis-nsc.html") )
							{
								console.log("=== Triggering manual loadLanguage configuration ===");
								// Short timeout ensures the inline scripts have fully bound variables to 'window'
								setTimeout( function() {
									if (typeof window.loadLanguage === "function") {
										console.log("Executing window.loadLanguage natively...");
										window.loadLanguage("tamil");
									}
									else if (typeof loadLanguage === "function") {
										console.log("Executing loadLanguage locally...");
										loadLanguage("tamil");
									} else {
										console.error("Critical: translation script interface 'loadLanguage' not found.");
									}
								}, 50);
							}
							if( "spending.html" === htmlFileName )
							{
								console.log("=== Special handling for spending.html ===");
								const existingFirebaseApp = document.querySelector('script[src*="firebase-app-compat"]');
								const existingFirebaseDB = document.querySelector('script[src*="firebase-database-compat"]');
								if( existingFirebaseApp || existingFirebaseDB )
								{
									console.log("Removing existing Firebase compat scripts");
									if( existingFirebaseApp )
									{
										existingFirebaseApp.remove();
									}
									if( existingFirebaseDB )
									{
										existingFirebaseDB.remove();
									}
								}
								setTimeout( function()
								{
									console.log("Checking Firebase compat availability...");
									const messageDiv = document.getElementById("message");
									if( messageDiv )
									{
										messageDiv.textContent = "Loading Firebase...";
									}
									let checkCount = 0;
									const checkFirebase = setInterval( function()
										{
										checkCount++;
										console.log("Check attempt", checkCount, "- typeof firebase:", typeof firebase);
										if( typeof firebase !== 'undefined' && firebase.database)
										{
										console.log("✓ Firebase compat is available!");
										clearInterval(checkFirebase);
										setTimeout( function()
										{
										if( typeof window.initAndLoad === 'function')
										{
										console.log("Calling window.initAndLoad()");
										window.initAndLoad();
										}
										else if(typeof initAndLoad === 'function')
										{
										console.log("Calling initAndLoad()");
										initAndLoad();
										}
										else
										{
										console.error("initAndLoad function not found!");
										if( messageDiv )
										{
										messageDiv.textContent = "Error: Initialization function not found";
										}
										}
										},
										100);
										}
										else if(checkCount >= 20)
										{
										console.error("Firebase compat not loaded after 6 seconds");
										clearInterval(checkFirebase);
										if( messageDiv)
										{
										messageDiv.textContent = "Error: Firebase failed to load. Please refresh the page.";
										}
										alert("Firebase initialization timeout.\n\nPlease refresh the page (F5) or open spending.html directly.");
										}
										else
										{
										console.log("Waiting for Firebase compat... attempt", checkCount);
										}
										},
									300);
								},
								500);
							}
						}
						let lifeFinanceHelperLink = document.querySelector(".sidebar-header #life-finance-helper");
						if( lifeFinanceHelperLink)
						{
							lifeFinanceHelperLink.setAttribute("href", "#");
							lifeFinanceHelperLink.setAttribute("onclick", "loadMainContent(event)");
						}
						document.querySelectorAll(".nav-item a, .submenu a").forEach(link =>
							{
								link.style.cursor = "pointer";
								link.style.textDecoration = "underline";
								link.style.pointerEvents = "auto";
								link.style.color = "";
								link.style.opacity = "";
								link.style.backgroundColor = "";
								if( link.dataset.originalHref )
								{
								link.setAttribute("href", link.dataset.originalHref);
								}
								if( link.dataset.originalOnclick )
								{
								link.setAttribute("onclick", link.dataset.originalOnclick);
								}
							}
						);
						let activeLink = document.querySelector(`[onclick*="${htmlFileName}"]`);
						if( activeLink )
						{
							activeLink.closest(".nav-item").classList.add("active");
							const disableMap = {
								"Handle-Pre-closure-bank.html": ["Bank Account Closure & SMS Issue"],
								"SBI-CREDIT-INTEREST.html": ["AMB Quarterly Interest Rates"],
								"asd1.html": ["asd1"],
								"asd2.html": ["asd2"],
								"asd3.html": ["asd3"],
								"asd4.html": ["asd4"],
								"asd5.html": ["asd5"],
								"Always-Have-Cash-A-Lesson.html": ["Emergency Fund Planning"],
								"Personal-Spending-Strategy.html": ["Smart Spending Plan"],
								"become-lakhpati-through-savings.html": ["Become Lakhpati/Crorepati"],
								"Increase-Daily-Salary.html": ["Income Growth Strategies"],
								"submit-itr-steps.html": ["ITR Filing Steps"],
								"steps-to-recharge-any-sim.html": ["Internet Recharge Exceptions"],
								"BSNL-postpaid-payment-prevent-wasting-mobile-payment.html": ["Avoid Extra Charges on BSNL Postpaid"],
								"BIG-MART-POINTS.html": ["Rewards & Smart Spending"],
								"next_day_sim_recharge.html": ["Handle MOBILE SIM and recharge dates?"],
								"never-recharge-sim-on-expiry-date.html": ["RechargeSIM@NextDayofExpiryDate"],
								"bsnl-net-speed-no-parking-kannada.html": ["BSNL Fibernet,Mobile kannada"],
								"bsnl-net-speed-no-parking-tamil.html": ["BSNL Fibernet,Mobile Tamil"],
								"BSNL-DATA1515-INVALID-SMS.html": ["BSNL DATA1515 Invalid SMS"],
								"how-to-use-mobile-home-fibnernet-bsnl.html": ["BSNL Mobile & Fibernet"],
								"duplicate-passbook-steps.html": ["Steps to Get a Duplicate Passbook"],
								"Steps-to-save-money-from-mis.html": ["Post Office Savings Guide"],
								"ppf-info.html": ["Steps to save at PPF?"],
								"ppf-scss-comparison.html": ["SCSS BETTER THAN PPF"],
								"scss-opening.html": ["SCSS Opening dates"],
								"post-office-open-time-deposit.html": ["TERM DEPOSIT ONLINE"],
								"receive-tomorrow-mis-interest.html": ["MIS Interest After 9 PM – Leap Year Adjustment & Transfer"],
								"pay-ppf-online.html": ["PAY A POST OFFICE PPF FUND ONLINE"],
								"steps-to-open-rd-postoffice.html": ["Recurring Deposit (RD)"],
								"ssa-account-deposit.html": ["SSA Account"],
								"td-better-than-mis-nsc.html": ["SCSS BETTER THAN PPF/TD/MIS/NSC/RD"],
								"mis-pre-close-calculator.html": ["PRE CLOSE MIS CALC"],
								"pre-closure-NSC-steps.html": ["PRE CLOSURE NSC STEPS"],
								"ippb-awareness-indian-citizens.html": ["IPPB Premium Savings Tips"],
								"Self-Insurance-Plan-for-Parents.html": ["Personal Self-Insurance Example"],
								"why-to-open-fixed-deposit.html": ["Why Choose Fixed Deposit?"],
								"sbi-yono-registration-error.html": ["YONO SBI REGISTRATION ISSUE"],
								"Always-have-bank-balance-ending-with-zero.html": ["How to make balance ending with .00 INR"],
								"sbi-atm-receive-date.html": ["SBI new atm card waiting days."],
								"how-to-transfer-from-bank-post-neft.html": ["Transfer money from SBI to post office using net bank."],
								"how-to-transfer-to-post-neft.html": ["Transfer money from SBI to post office using YONO."],
								"sbi-atm-cash-deposit-condition.html": ["ATM CASH DEPOSIT TIMING TO AVOID CHARGES"],
								"chitfund-post-sbi-compare.html": ["Post/SBI/Chit fund compare"],
								"dynamic-gold-rate-comparison-tool.html": ["Gold Rate Comparison"],
								"futura-brush-buying-guide.html": ["Futura Brush: Save AMB Interest (Cash Only)"],
								"axis-bank-life-insurance-block.html": ["Avoid Private Bank Life Insurance"],
								"Steps-to-pay-property-tax-bengaluru.html": ["SOUTH INDIAN PROPERTY TAX PAYMENT"],
								"how-to-link-aadhaar-with-pan-online.html": ["PAN-Aadhaar Linking Guide"],
								"Aadhaar-Waiting-Days-for-Address-update.html": ["Aadhar address wait days"],
								"how-to-order-aadhaar-pvc-card-online.html": ["Order Aadhaar PVC Card Online Without Broker"],
								"aadhaar-pvc-waiting-days.html": ["Order Aadhaar PVC Card waiting day count"],
								"bescom-sbi-card-payment.html": ["CURRENT BILL PAYMENT SBI RUPAY DEBIT"],
								"income-tax-documents.html": ["INCOME TAX DOCS"],
								"israel-usa-iran-war-2026.html": ["Cylinder/Food Warnings due to War"],
								"health-insurance.html": ["PARENT HEALTH INSURANCE"],
								"HandleBankAMB.html": ["ATM Usage Tips"],
								"IGCSE-EXAM-DATES.html": ["Cambridge IGCSE Examination Timetable"],
								"India-public-holidays.html": ["Indian public holidays"],
								"twelth-exam-dates.html": ["12th EXAM CHART"],
								"eleventh-exam-dates.html": ["11th EXAM CHART"],
								"SSLC-EXAM-DATES.html": ["SSLC EXAM CHART"],
								"make-son-daughter-study-for-exam.html": ["Parent/Teacher Exam Guide"],
								"find-your-birth-time-this-year.html": ["FIND YOUR BIRTH TIME THIS YEAR"],
								"new-employee-sbi-account.html": ["Employee Savings Guide"],
								"bsnl-message-centrenumber.html": ["Gpay private bank UPI ID exception"],
								"bank-manager-country.html": ["28 Famous Banks in the World"],
								"Indian-bank-to-other-bank.html": ["Indian bank transfer err", "Bank Transfer Issues"],
								"Last-year-investment-provit-at-earth.html": ["Annual Investment Review"],
								"My-Daily-Interest-Allocation-Plan.html": ["Daily Income Growth"],
								"laptop-repair-fan-sound.html": ["Repair laptop fan Sound"],
								"clean-gmail-emails.html": ["Avoid Paying for Extra Email Storage"],
								"PUC01-school-fees.html": ["HANDLE 11TH SCHOOL FEE"],
								"gold-loan.html": ["When to pay loan?", "Loan Repayment Timing"],
								"attibele-to-vijayanagar-bus-stops-intermediate-metro.html": ["Bengaluru Attibele to Vijayanagar BMTC"],
								"2-wheeler-4-wheeler-rank.html": ["Vehicle rankings amount", "Vehicle Cost Rankings"],
								"my-location.html": ["Vehicle rankings amount", "Display my location"],
								"Travel_Checklist.html": ["Items to take when travelling", "Travel check list"],
								"my-gold-loan.html": ["Apply gold loan only at SBI/banks", "SBI/Bank Gold Loans Only"],
								"vegetables-health.html": ["Vegetables & Health", "Vegetables & Health Guide"],
								"remove-blockages-kitchen-pvc-outflow-pipe.html": ["Kitchen Drain Fix", "Kitchen Drain Fixes"],
								"how-to-know-sim-number.html": ["Find SIM Number", "Find SIM Number"],
								"bsnl-sim-change-not-working.html": ["BSNL SIM Voice Fix by State", "BSNL SIM Voice Fix by State"],
								"steps-to-port-jio-to-bsnl.html": ["Port Jio to BSNL", "Port Jio to BSNL"],
								"Set-Black-Image-lock-screen-home-screen.html": ["Samsung Wallpaper", "Samsung Wallpaper"],
								"Bharath_gas_booking_steps.html": ["Bharat Gas", "Bharat Gas"],
								"Indian-Oil-Cylinder-Booking-Online-Steps.html": ["Indian Oil", "Indian Oil"],
								"how-to-get-lpg-refund.html": ["LPG Subsidy Fix", "LPG Subsidy Fix"],
								"send-sms-using-two-sim.html": ["Not sending SMS", "Not sending SMS"],
								"ShareKnowledgeTransferToPeople.html": ["Knowledge Share", "Knowledge Share"],
								"world-currencies.html": ["Currency Rates", "World Currency Rates"],
								"Steps-to-talk-with-indian-voter.html": ["Voter01 Help", "Call Indian Voter Help"],
								"shampoo-potential-hydrogen.html": ["Shampoo Guide"],
								"potential-hydrogen.html": ["Bathing Soap Guide", "How to select best bathing soap"],
								"Bathing-Soap-Handler-paste.html": ["Bathing Soap Handler paste", "Which paste to use to paste bathing soap handler if not pasted perfectly?"],
								"Air-Cooler-Plan.html": ["Air cooler plan"],
								"ITR-2025-2026.html": ["ITR Fri 31-Jul-2026 IST", "ITR Filing Guide"],
								"form-15-TDS-Certificate-ITR-help.html": ["ITR Fri 31-Jul-2026 IST", "TDS FORM15 ITR HELP"],
								"un-subscribe-samsung-garbage.html": ["ITR Fri 31-Jul-2026 IST", "Remove Samsung Email Garbage"],
								"TN-how-to-get-more-vote.html": ["TN Voter Guide", "TN Voter Increase Guide"],
								"how-repair-led-help.html": ["Steps to repair LED BULB", "Steps to repair LED BULB"],
								"ups-repair.html": ["MOVING UPS TO OTHER ROOM", "MOVING UPS TO OTHER ROOM"],
								"pm-cm-india-relations.html": ["Politician Relations", "Earth politician Relations"],
								"bpl-washing-machine.html": ["BPL Washing Machine", "BPL Washing Machine"],
								"washing-machine-repair.html": ["Washing Machine Rinse", "Washing Machine Rinse"],
								"epson-printer-requirement.html": ["Epson printer rates", "Epson Printer Rates"],
								"learn-vim-editor.html": ["VIM/VI EDITOR", "VIM/VI EDITOR"],
								"send-cisco-replymail.html": ["CISCO EMAIL AUTOMATION", "CISCO EMAIL AUTOMATION"],
								"talent-accenture.html": ["ACCENTURE EMAIL AUTOMATION", "ACCENTURE EMAIL AUTOMATION"],
								"info-ltts.html": ["L & T EMAIL AUTOMATION", "L & T EMAIL AUTOMATION"],
								"talent-ibm.html": ["IBM EMAIL AUTOMATION", "IBM EMAIL AUTOMATION"],
								"My_Drawings.html": ["My drawings"],
								"Visitor_count.html": ["Visitor Information"],
								"Prediction_04.html": ["MyPredict"],
								"beggar-count.html": ["Beggar Count Report"],
								"my-kt-rank-chatgpt-Fri-09-Jan-2026.html": ["My ChatGPT Knowledge Transfer"],
								"sugar-tablets.html": ["Sugar Tablets Schedule"],
								"my-exercise.html": ["My exercise"],
								"../my-income-spending.html": ["MY INCOME SPENDING"],
								"../sbi-rewards-points.html": ["MY SBI REWARD POINTS"],
								"../my-father-property-tax.html": ["MY FATHER PROPERTY TAX"],
								"../to-my-father-finance-help.html": ["MY FATHER HOUSE REPAIR"],
								"../saved-amt-total.html": ["MY SAVED AMT"],
								"../recharge-mobile.html": ["Recharge mobile"],
								"../NM_ETDR_AMOUNT.html": ["ND ETDR SBI"],
								"pain-killer-tablet.html": ["PAIN KILLER TABLET"],
								"../urination-water.html": ["My urination and Water"],
								"../my_finance_dashboard.html": ["My finance dash board"],
								"NMurugesan_cv.html": ["My profile"],
								"openssl_speed.html": ["OpenSSL Speed Test"],
								"murugesan_achievements.html": ["My achievements"],
								"Sustainable_Living.html": ["Sustainable Living"],
								"earth_politics_or_general_age.html": ["Earth politics"],
								"privacy.html": ["Privacy policy"],
								"spending.html": ["Daily spending"]
							};
							const shouldDisableLink = disableMap[htmlFileName]?.includes(activeLink.textContent.trim());
							if( shouldDisableLink )
							{
								console.log("Disabling link for:", activeLink.textContent.trim());
								if( !activeLink.dataset.originalHref )
								{
									activeLink.dataset.originalHref = activeLink.getAttribute("href") || "#";
								}
								if( !activeLink.dataset.originalOnclick )
								{
									activeLink.dataset.originalOnclick = activeLink.getAttribute("onclick") || "";
								}
								activeLink.removeAttribute("href");
								activeLink.removeAttribute("onclick");
								activeLink.style.cursor = "not-allowed";
								activeLink.style.textDecoration = "none";
								activeLink.style.pointerEvents = "none";
								activeLink.style.color = "#888";
								activeLink.style.opacity = "0.5";
								activeLink.style.backgroundColor = "rgba(0,0,0,0.1)";
								if( "spending.html" === htmlFileName )
								{
									console.log("✓ Daily spending link disabled successfully");
									console.log("Link href:", activeLink.getAttribute("href"));
									console.log("Link onclick:", activeLink.getAttribute("onclick"));
								}
							}
						}
						console.log("=== loadHomeContent complete ===");
					}
					else
					{
						console.error("XHR failed with status:", xhr.status);
						alert("Failed to load content: " + xhr.status);
					}
				};
				xhr.onerror = function()
				{
					console.error("XHR error occurred");
					console.error("Requested URL:", url);
					console.error("Ready State:", xhr.readyState);
					console.error("Status:", xhr.status);
					console.error("Response URL:", xhr.responseURL);

					alert(
						"Request error3 occurred.\n" +
						"URL: " + url + "\n" +
						"Status: " + xhr.status
					);
				};
				console.log("Sending XHR request...");
				xhr.send();
			}
			function DispIndx( tdcolor )
			{
				if( 'undefined' == typeof tdcolor )
				{
					tdcolor="valign='top' align='right'";
				}
				if( 'undefined' == typeof indx )
				{
						indx=0;
				}
				++indx;
				if( 10>indx )
				{
					document.write( "<TD valign='top' align='right' "+tdcolor+" >0"+indx+"</TD>" );
				}
				else
				{
					document.write( "<TD "+tdcolor+" >"+indx+"</TD>" );
				}
			}
			let location_url=window.location.href;
			function Include_Href_ToLife_Finance_Helper()
			{
						if( -1 !== location_url.indexOf( "index.html" ) )
						{
							document.write( "<H2><A id='life-finance-helper'>Life Finance Helper9</A></H2>" );
						}
						else
						{
							document.write( "<H2><A id='life-finance-helper' href='index.html' onclick='loadHomeContent( event, \"index.html\" )'>Life Finance Helper10</A></H2>" );
						}
			}
			function Display_Copy_rights()
			{
				let yyyy=new Date().getFullYear();
				document.write( "&copy; "+yyyy+" Life Finance Helper11" );
			}
			function loadMoneyHelpContent( event, htmlFileName )
			{
				event.preventDefault();
				var xhr = new XMLHttpRequest();
				var url = htmlFileName;
				xhr.open( "GET", url, true );
				xhr.responseType = "document";
				xhr.onload = function()
				{
					if( 200 === xhr.status )
					{
						var content = xhr.response.documentElement.innerHTML;
						document.querySelector( ".main-content" ).innerHTML = content;
						let lifeFinanceHelperLink = document.querySelector( ".sidebar-header #life-finance-helper" );
						if( lifeFinanceHelperLink )
						{
							lifeFinanceHelperLink.setAttribute( "href", "#" );
							lifeFinanceHelperLink.setAttribute( "onclick", "loadMainContent( event )" );
						}
						document.querySelectorAll( ".nav-item" ).forEach( item =>
							{
								item.classList.remove( "active" );
							}
						);
						let activeLink = document.querySelector(`[href="${htmlFileName}"]`);
						if( activeLink )
						{
							activeLink.closest( ".nav-item" ).classList.add( "active" );
						}
					}
					else
					{
						alert( "Failed to load content: " + xhr.status );
					}
				};
				xhr.onerror = function()
				{
					alert( "Request error4 occurred." );
				};
				xhr.send();
			}
			var currentLanguage = 'ta';
			var englishData = {};
			var tamilData = {};
			let TamilLocationName = "";
			async function toTamil(text)
			{
				if( !text )
				{
					return "அறியப்படவில்லை";
				}
				if( tamilOverrides[text] )
				{
					return tamilOverrides[text];
				}
				try
				{
					const response = await fetch(
						`https://api.mymemory.translated.net/get?q=${encodeURIComponent(text)}&langpair=en|ta`
					);
					const data = await response.json();
					TamilLocationName = (data.responseData && data.responseData.translatedText) || text;
					if( "தரமுரிமாறம்" == TamilLocationName )
					{
							TamilLocationName="தருமபுரி";
					}
					return TamilLocationName;
				}
				catch (e)
				{
					return text;
				}
			}
			function continentToTamil(continent)
			{
				const map = {
					"Asia": "ஆசியா",
					"North America": "வட அமெரிக்கா",
					"Europe": "ஐரோப்பா",
					"Australia": "ஆஸ்திரேலியா",
					"Africa": "ஆப்பிரிக்கா",
					"Unknown": "அறியப்படவில்லை"
				};
				return map[continent] || continent;
			}
			function toggleLanguage()
			{
				if( 'ta' === currentLanguage )
				{
					currentLanguage = 'en';
					document.getElementById('title').innerText = "Your Location";
					document.getElementById('labelDistrict').innerText = "District";
					document.getElementById('labelState').innerText = "State";
					document.getElementById('labelCountry').innerText = "Country";
					document.getElementById('labelContinent').innerText = "Continent";
					document.getElementById('toggleLink').innerText = "Display in Tamil";
					if( -1 < englishData.district && englishData.district.indexOf("தர்மபுரி") )
					{
						document.getElementById("district").innerText = "Dharmapuri";
					}
					else
					{
						document.getElementById("district").innerText = englishData.district || '';
					}
					document.getElementById("state").innerText = englishData.state;
					document.getElementById("country").innerText = englishData.country;
					document.getElementById("continent").innerText = englishData.continent;
				}
				else
				{
					currentLanguage = 'ta';
					document.getElementById('title').innerText = "உங்கள் இருப்பிடம்";
					document.getElementById('title').style.color = 'black';
					document.getElementById('labelDistrict').innerText = "மாவட்டம்";
					document.getElementById('labelDistrict').style.color = 'black';
					document.getElementById('labelState').innerText = "மாநிலம்";
					document.getElementById('labelState').style.color = 'black';
					document.getElementById('labelCountry').innerText = "நாடு";
					document.getElementById('labelCountry').style.color = 'black';
					document.getElementById('labelContinent').innerText = "கண்டம்";
					document.getElementById('labelContinent').style.color = 'black';
					document.getElementById('toggleLink').innerText = "Display in English";
					( async () =>
						{
							document.getElementById('title').innerText = "உங்கள் இருப்பிடம்";
							document.getElementById("district").innerText = await toTamil(englishData.district);
							document.getElementById("state").innerText = await toTamil(englishData.state);
							document.getElementById("country").innerText = await toTamil(englishData.country);
							document.getElementById("continent").innerText = continentToTamil(englishData.continent);
						}
					)();
				}
			}
			function getLocation()
			{
				document.getElementById('title').innerText = "உங்கள் இருப்பிடம் (காத்திருக்கவும்)";
				if( !navigator.geolocation )
				{
					document.getElementById("output").innerText =
						currentLanguage === 'ta' ?
						"உங்கள் உலாவியில் Geolocation ஆதரிக்கப்படவில்லை." :
						"Geolocation is not supported by this browser.";
					return;
				}
				navigator.geolocation.getCurrentPosition(
					async ( position ) =>
						{
							const lat = position.coords.latitude;
							const lon = position.coords.longitude;
							const url =
								"https://nominatim.openstreetmap.org/reverse" +
								"?format=json" +
								"&lat=" + lat +
								"&lon=" + lon;
							try
							{
								const response = await fetch( url,
									{
										headers: { "User-Agent": "location-demo" }
									}
								);
								const data = await response.json();
								const addr = data.address || {};
								if(addr.state_district)
								{
								}
								else
								{
									if( addr.county )
									{
									}
									else
									{
									}
								}
								englishData.district = addr.state_district || addr.county || addr.state || addr.country || "District information not available";
								englishData.state = addr.state || "State information not available";
								englishData.country = addr.country || "Country information not available";
								englishData.continent = getContinent((addr.country_code || "").toUpperCase()) || "Continent information not available";
								(async () =>
									{
										document.getElementById("district").innerText = await toTamil(englishData.district);
										document.getElementById("state").innerText = await toTamil(englishData.state);
										document.getElementById("country").innerText = await toTamil(englishData.country);
										document.getElementById("continent").innerText = continentToTamil(englishData.continent);
										document.getElementById('title').innerText = "உங்கள் இருப்பிடம்";
									}
								)();
							}
							catch( e )
							{
								document.getElementById("output").innerText =
									currentLanguage === 'ta' ?
									"மீட்டமைப்பு தோல்வியடைந்தது." :
									"Reverse geocoding failed.";
							}
						},
						( error ) =>
							{
								document.getElementById("output").innerText =
									currentLanguage === 'ta' ?
									"பிழை: " + error.message :
									"Error: " + error.message;
							},
							{ enableHighAccuracy: true, timeout: 10000 }
				);
			}
			function getContinent(cc)
			{
				const map = {
					"IN": "Asia",
					"US": "North America",
					"GB": "Europe",
					"DE": "Europe",
					"AU": "Australia",
					"ZA": "Africa"
				};
				return map[cc] || "Unknown";
			}
			const tamilOverrides = {
				"Karnataka": "கர்நாடகா",
				"England": "இங்கிலாந்து"
			};
			function DisplayMainMenu()
			{
				document.write( `<ASIDE class="sidebar">
				<DIV class="sidebar-header">`);
				if( 'undefined' === typeof location_url )
				{
					let location_url=window.location.href;
				}
				if( -1 !== location_url.indexOf( "index.html" ) )
				{
					document.write( "<H2><A id='life-finance-helper'><FONT color='#FFD700'><B><U>Life Finance Helper2</B></U></FONT></A></H2>" );
				}
				else
				{
					document.write( "<H2><A id='life-finance-helper'><FONT color='#FFD700'><B><U>Life Finance Helper3</FONT></B></U></A></H2>" );
				}
				document.write( `</DIV>
				<NAV class="sidebar-nav">
					<UL class="nav-list">
						<LI class="nav-item">
							<A href='javascript:void( 0 );' class="nav-link" style="cursor: text; text-decoration: none;">
								<SPAN class="nav-text"><FONT color='black'><TABLE border='1' style='width:85px; table-layout:fixed;'><TR><TD><IMG src='images/handle-money.jpg' style='width:35px;'></TD><TD>HandleMoney</TD><TD><IMG src='images/DrillDown.png' style='width:15px;'></TD></TR></TABLE></FONT></SPAN>
								<SPAN class="nav-arrow">&gt;</SPAN>
							</A>
							<UL class="submenu">
								<LI>
									<A href="#" onclick="javascript:loadHomeContent( event, 'become-lakhpati-through-savings.html' );" class="nav-link">Become Lakhpati/Crorepati</A>
								</LI>
								<LI>
									<A href="#" onclick="javascript:loadHomeContent( event, 'Increase-Daily-Salary.html' );" class="nav-link">Income Growth Strategies</A>
								</LI>
								<LI>
									<A href="#" onclick="javascript:loadHomeContent( event, 'Personal-Spending-Strategy.html' );" class="nav-link">Smart Spending Plan</A>
								</LI>
								<LI>
									<A href="#" onclick="javascript:loadHomeContent( event, 'Always-Have-Cash-A-Lesson.html' );" class="nav-link">Emergency Fund Planning</A>
								</LI>
								<LI>
									<A href="#" onclick="javascript:loadHomeContent( event, 'Last-year-investment-provit-at-earth.html' );" class="nav-link">Annual Investment Review</A>
								</LI>
								<LI>
									<A href="#" onclick="javascript:loadHomeContent( event, 'PUC01-school-fees.html' );" class="nav-link">HANDLE 11TH SCHOOL FEE</A>
								</LI>
								<LI>
									<A href="#" onclick="javascript:loadHomeContent( event, 'My-Daily-Interest-Allocation-Plan.html' );" class="nav-link">Daily Income Growth</A>
								</LI>
								<LI>
									<A href="#" onclick="javascript:loadHomeContent( event, 'laptop-repair-fan-sound.html' );" class="nav-link">Repair laptop fan Sound</A>
								</LI>
								<LI>
									<A href="#" onclick="javascript:loadHomeContent( event, 'clean-gmail-emails.html' );" class="nav-link">Avoid Paying for Extra Email Storage</A>
								</LI>
							</UL>
						</LI>
				<LI class="nav-item">
					<A href="#" class="nav-link">
						<SPAN class="nav-text"><FONT color='black'><TABLE border='1' style='width:85px; table-layout:fixed;'><TR><TD><IMG src='images/spending.jpg' style='width:50px;'></TD><TD>Spending</TD><TD><IMG src='images/DrillDown.png' style='width:15px;'></TD></TR></TABLE></FONT></SPAN>
						<SPAN class="nav-arrow">&gt;</SPAN>
					</A>
					<UL class="submenu">
						<LI>
							<A href="#" onclick="javascript:loadHomeContent( event, 'bescom-sbi-card-payment.html' );" class="nav-link">CURRENT BILL PAYMENT SBI RUPAY DEBIT</A>
						</LI>
						<LI class="nav-item">
							<FONT color='white'>
								<TABLE cellpadding="0" cellspacing="0" border="0">
									<TR>
										<TD valign='top' align='left' style='width:142px;'>
											India INCOME TAX HELP
										</TD>
										<TD valign='top' align='right'>
											<SPAN style="background-color:blue;color:white;padding:2px 6px;">&#9654;</SPAN>
										</TD>
									</TR>
								</TABLE>
							</FONT>
							<UL class="submenu">
								<LI>
									<A href="#" onclick="javascript:loadHomeContent( event, 'submit-itr-steps.html' );" class="nav-link">ITR Filing Steps</A>
								</LI>
								<LI>
									<A href="#" onclick="javascript:loadHomeContent( event, 'how-to-link-aadhaar-with-pan-online.html' );" class="nav-link">PAN-Aadhaar Linking Guide</A>
								</LI>
								<LI>
									<A href="#" onclick="javascript:loadHomeContent( event, 'Aadhaar-Waiting-Days-for-Address-update.html' );" class="nav-link">Aadhar address wait days</A>
								</LI>
								<LI>
									<A href="#" onclick="javascript:loadHomeContent( event, 'how-to-order-aadhaar-pvc-card-online.html' );" class="nav-link">Order Aadhaar PVC Card Online Without Broker</A>
								</LI>
								<LI>
									<A href="#" onclick="javascript:loadHomeContent( event, 'aadhaar-pvc-waiting-days.html' );" class="nav-link">Order Aadhaar PVC Card waiting day count</A>
								</LI>
								<LI>
									<A href="#" onclick="javascript:loadHomeContent( event, 'Steps-to-pay-property-tax-bengaluru.html' );" class="nav-link">SOUTH INDIAN PROPERTY TAX PAYMENT</A>
								</LI>
								<LI>
									<A href="#" onclick="javascript:loadHomeContent( event, 'bescom-sbi-card-payment.html' );" class="nav-link">CURRENT BILL PAYMENT SBI RUPAY DEBIT</A>
								</LI>
							</UL>
						</LI>
						<LI>
							<A href="#" onclick="javascript:window.open( 'parents-insurance-steps.html' );" class="nav-link"><FONT color='#00ff00'>Savings Strategy for Parents' Insurance</FONT></A>
						</LI>
						<LI>
							<A href="#" onclick="javascript:loadHomeContent( event, 'income-tax-documents.html' );" class="nav-link">INCOME TAX DOCS</A>
						</LI>
						<LI>
							<A href="#" onclick="javascript:loadHomeContent( event, 'israel-usa-iran-war-2026.html' );" class="nav-link">Cylinder/Food Warnings due to War</A>
						</LI>
						<LI>
							<A href="#" onclick="javascript:window.open( 'why-iran-israel-us-war-increase-india-lpg.html' );" class="nav-link">
								<FONT color='#00ff00'>
									Why War Raises LPG Gas Prices at Home
								</FONT>
							</A>
						</LI>
						<!--
							Spending menu
						-->
						<LI>
							<A href="#" onclick="javascript:loadHomeContent( event, 'health-insurance.html' );" class="nav-link">PARENT HEALTH INSURANCE</A>
						</LI>
						<LI>
							<A href="#" onclick="javascript:loadHomeContent( event, 'steps-to-recharge-any-sim.html' );" class="nav-link">Internet Recharge Exceptions</A>
						</LI>
						<LI>
							<A href="#" onclick="javascript:loadHomeContent( event, 'BSNL-postpaid-payment-prevent-wasting-mobile-payment.html' );" class="nav-link"><FONT color='red'>Avoid Extra Charges on BSNL Postpaid</FONT></A>
						</LI>
						<LI>
							<A href="#" onclick="javascript:loadHomeContent( event, 'HandleBankAMB.html' );" class="nav-link">ATM Usage Tips</A>
						</LI>
						<LI>
							<A href="#" onclick="javascript:loadHomeContent( event, 'attibele-to-vijayanagar-bus-stops-intermediate-metro.html' );" class="nav-link">Bengaluru Attibele to Vijayanagar BMTC</A>
						</LI>
						<LI>
							<A href="#" onclick="javascript:loadHomeContent(event, 'BIG-MART-POINTS.html');" class="nav-link">Rewards & Smart Spending</A>
						</LI>
						<LI>
							<A href="#" onclick="javascript:loadHomeContent( event, 'next_day_sim_recharge.html' );" class="nav-link">Handle MOBILE SIM and recharge dates?</A>
						</LI>
						<LI>
							<A href="#" onclick='javascript:loadHomeContent( event, "never-recharge-sim-on-expiry-date.html" );'><FONT color='white'>RechargeSIM@NextDayofExpiryDate</FONT></A>
						</LI>
				<LI class="nav-item">
					<FONT color='white'>
						<TABLE cellpadding="0" cellspacing="0" border="0">
							<TR>
								<TD valign='top' align='left' style='width:142px;'>
									BSNL Reliable Fiber & Mobile Services
								</TD>
								<TD valign='top' align='right'>
									<SPAN style="background-color:blue;color:white;padding:2px 6px;">&#9654;</SPAN>
								</TD>
							</TR>
						</TABLE>
					</FONT>
					<UL class="submenu">
						<LI>
							<A href="#" onclick="javascript:loadHomeContent( event, 'bsnl-net-speed-no-parking-kannada.html' );" class="nav-link">BSNL Fibernet,Mobile kannada</A>
						</LI>
						<LI>
							<A href="#" onclick="javascript:loadHomeContent( event, 'bsnl-net-speed-no-parking-tamil.html' );" class="nav-link">BSNL Fibernet,Mobile Tamil</A>
						</LI>
						<LI>
							<A href="#" onclick="javascript:loadHomeContent( event, 'BSNL-DATA1515-INVALID-SMS.html' );" class="nav-link">BSNL DATA1515 Invalid SMS</A>
						</LI>
						<LI>
							<A href="#" onclick="javascript:loadHomeContent( event, 'how-to-use-mobile-home-fibnernet-bsnl.html' );" class="nav-link">BSNL Mobile & Fibernet</A>
						</LI>
					</UL>
				</LI>
				</UL>
				<LI class="nav-item">
					<A href="#" class="nav-link">
						<SPAN class="nav-text"><FONT color='black'><TABLE border='1' style='width:85px; table-layout:fixed;'><TR><TD><IMG src='images/sbi-postoffice.jpg' style='width:50px;'></TD><TD>Banking</TD><TD><IMG src='images/DrillDown.png' style='width:15px;'></TD></TR></TABLE></FONT></SPAN>
						<SPAN class="nav-arrow">&gt;</SPAN>
					</A>
					<UL class="submenu">
						<LI>
							<A href="#" onclick="javascript:loadHomeContent( event, 'bsnl-message-centrenumber.html' );" class="nav-link">Gpay private bank UPI ID exception</A>
						</LI>
						<LI>
							<A href="#" onclick="javascript:loadHomeContent( event, 'new-employee-sbi-account.html' );" class="nav-link">Employee Savings Guide</A>
						</LI>
						<LI>
							<A href="#" onclick="javascript:loadHomeContent( event, 'bank-manager-country.html' );" class="nav-link">28 Famous Banks in the World</A>
						</LI>
						<LI class="nav-item">
							<A>
								<TABLE cellpadding="0" cellspacing="0" border="0">
									<TR>
										<TD style='background-color:blue;color:white;' valign='top' align='left' style='width:142px;'>
											Post Office Schemes
										</TD>
										<TD>
											<SPAN style="background-color:blue;color:white;padding:2px 6px;">&#9654;</SPAN>
										</TD>
									</TR>
								</TABLE>
							</A>

								<UL class="submenu">
									<LI>
										<A href="#" onclick="javascript:loadHomeContent( event, 'duplicate-passbook-steps.html' );" class="nav-link">Steps to Get a Duplicate Passbook</A>
									</LI>
									<LI>
										<A href="#" onclick="javascript:loadHomeContent( event, 'Steps-to-save-money-from-mis.html' );" class="nav-link">Post Office Savings Guide</A>
									</LI>
									<LI class="nav-item">
										<TABLE cellpadding="0" cellspacing="0" border="0" style="cursor:pointer;">
											<TR>
												<TD valign='top' align='left' style='width:142px;'>
													<FONT color='white'>SCSS BETTER THAN PPF</FONT>
												</TD>
												<TD valign='top' align='right'>
													<SPAN style="background-color:blue;color:white;padding:2px 6px;">&#9654;</SPAN>
												</TD>
											</TR>
										</TABLE>
										<UL class="submenu">
											<LI>
												<A href="#" onclick="javascript:loadHomeContent( event, 'scss-opening.html' );" class="nav-link">SCSS Opening dates</A>
											</LI>
											<LI>
												<A href="#" onclick='javascript:loadHomeContent( event, "td-better-than-mis-nsc.html" );' class="nav-link">SCSS BETTER THAN PPF/TD/MIS/NSC/RD</A>
											</LI>
										</UL>
									</LI>

								<LI>
									<A href="#" onclick="javascript:loadHomeContent( event, 'post-office-open-time-deposit.html' );" class="nav-link">TERM DEPOSIT ONLINE</A>
								</LI>
								<LI class="nav-item">
									<TABLE cellpadding="0" cellspacing="0" border="0">
										<TR>
											<TD valign='top' align='left' style='width:142px;'>
												<FONT color='white'>Public Provident Fund (PPF)</FONT>
											</TD>
											<TD valign='top' align='right'>
												<SPAN style="background-color:blue;color:white;padding:2px 6px;">&#9654;</SPAN>
											</TD>
										</TR>
									</TABLE>
									<UL class="submenu">
										<LI>
											<A href="#" onclick="javascript:loadHomeContent( event, 'pay-ppf-online.html' );" class="nav-link">PAY A POST OFFICE PPF FUND ONLINE</A>
										</LI>
										<LI>
											<A href="#" onclick="javascript:loadHomeContent( event, 'ppf-info.html' );" class="nav-link">Steps to save at PPF?</A>
										</LI>
									</UL>
								</LI>
								<LI class="nav-item">
									<A href="#" onclick='javascript:window.open("post-office-mis.html");' class="nav-link">
										<FONT color="#00ff00">Monthly Income Scheme (MIS)</FONT>
										<SPAN style="background-color:blue;color:white;padding:2px 6px;">&#9654;</SPAN>
									</A>

									<UL class="submenu">
										<LI class="nav-item">
											<A href="#" onclick="javascript:loadHomeContent(event, 'receive-tomorrow-mis-interest.html');" class="nav-link">MIS Interest After 9 PM – Leap Year Adjustment & Transfer</A>
										</LI>
									</UL>
								</LI>
								<LI><A href="#" onclick='javascript:loadHomeContent( event, "steps-to-open-rd-postoffice.html" );' class="nav-link">Recurring Deposit (RD)</A></LI>
								<LI>
									<A href="#" onclick='javascript:loadHomeContent( event, "ssa-account-deposit.html" );' class="nav-link">SSA Account</A>
								</LI>
								<LI>
									<A href="#" onclick='javascript:loadHomeContent( event, "mis-pre-close-calculator.html" );' class="nav-link"><FONT color='white'>PRE CLOSE MIS CALC</FONT></A>
								</LI>
								<LI>
									<A href="#" onclick='javascript:loadHomeContent( event, "pre-closure-NSC-steps.html" );' class="nav-link">PRE CLOSURE NSC STEPS</A>
								</LI>
								<LI>
									<A href="#" onclick='javascript:window.open( "post-office-nsc.html" );' class="nav-link"><FONT color='#00ff00'>National Savings Certificate (NSC)</FONT></A>
								</LI>
								<LI>
									<A href="#" onclick="javascript:loadHomeContent( event, 'ippb-awareness-indian-citizens.html' );" class="nav-link">IPPB Premium Savings Tips</A>
								</LI>
								<LI>
									<A href="#" onclick="javascript:loadHomeContent( event, 'Self-Insurance-Plan-for-Parents.html' );" class="nav-link">Personal Self-Insurance Example</A>
								</LI>
					</UL>
				</LI>
				<LI class="nav-item">
					<A>
						<TABLE cellpadding="0" cellspacing="0" border="0">
							<TR>
								<TD valign='top' align='left' style='width:142px;' style='background-color:blue;color:white;'>
									SBI
								</TD>
								<TD valign='top' align='right'>
									<SPAN style="background-color:blue;color:white;padding:2px 6px;">&#9654;</SPAN>
								</TD>
							</TR>
						</TABLE>
					</A>
					<UL class="submenu">
						<LI>
							<A href="#" onclick="javascript:loadHomeContent( event, 'sbi-atm-cash-deposit-condition.html' );" class="nav-link">ATM CASH DEPOSIT TIMING TO AVOID CHARGES</A>
						</LI>
						<LI>
							<A href="#" onclick="javascript:loadHomeContent( event, 'chitfund-post-sbi-compare.html' );" class="nav-link">Post/SBI/Chit fund compare</A>
						</LI>
						<LI>
							<A href="#" onclick="javascript:loadHomeContent( event, 'sbi-atm-receive-date.html' );" class="nav-link">SBI new atm card waiting days.</A>
						</LI>
						<LI>
							<A href="#" onclick="javascript:loadHomeContent( event, 'how-to-transfer-from-bank-post-neft.html' );" class="nav-link">Transfer money from SBI to post office using net bank.</A>
						</LI>
						<LI>
							<A href="#" onclick="javascript:loadHomeContent( event, 'how-to-transfer-to-post-neft.html' );" class="nav-link">Transfer money from SBI to post office using YONO.</A>
						</LI>
						<LI>
							<A href="#" onclick="javascript:loadHomeContent( event, 'Always-have-bank-balance-ending-with-zero.html' );" class="nav-link">How to make balance ending with .00 INR</A>
						</LI>
						<LI>
							<A href="#" onclick="javascript:loadHomeContent( event, 'sbi-yono-registration-error.html' );" class="nav-link">YONO SBI REGISTRATION ISSUE</A>
						</LI>
						<LI>
							<A href="#" onclick="javascript:loadHomeContent( event, 'why-to-open-fixed-deposit.html' );" class="nav-link">Why Choose Fixed Deposit?</A>
						</LI>
						<LI>
							<A href="#" onclick='javascript:window.open( "SBI_ETDR_INTEREST.html" );' class="nav-link"><FONT color='#00ff00'>SBI Fixed Deposit Rates</FONT></A>
						</LI>
						<LI>
							<A href="#" onclick="javascript:loadHomeContent( event, 'dynamic-gold-rate-comparison-tool.html' );" class="nav-link">Gold Rate Comparison</A>
						</LI>
						<LI>
							<A href="#" onclick="javascript:loadHomeContent( event, 'futura-brush-buying-guide.html' );" class="nav-link">Futura Brush: Save AMB Interest (Cash Only)</A>
						</LI>
					</UL>
				</LI>
				<LI class="nav-item">
					<A>
						<TABLE cellpadding="0" cellspacing="0" border="0">
							<TR>
								<TD valign='top' align='left' style='width:142px;'>
									Other banks
								</TD>
								<TD valign='top' align='right'>
									<SPAN style="background-color:blue;color:white;padding:2px 6px;">&#9654;</SPAN>
								</TD>
							</TR>
						</TABLE>
					</A>
					<UL class="submenu">
						<LI>
							<A href="javascript:void(0);" onclick="loadHomeContent(event, 'axis-bank-life-insurance-block.html', 'en')">Avoid Private Bank Life Insurance</A>
						</LI>
						<LI>
							<A href="#" onclick="javascript:loadHomeContent( event, 'Handle-Pre-closure-bank.html' );" class="nav-link">Bank Account Closure & SMS Issue</A>
						</LI>
						<LI>
							<A href="#" onclick="javascript:loadHomeContent( event, 'Indian-bank-to-other-bank.html' );" class="nav-link">Bank Transfer Issues</A>
						</LI>
					</UL>
				</LI>
				<LI class="nav-item">
					<A>
						<TABLE cellpadding="0" cellspacing="0" border="0">
							<TR>
								<TD valign='top' align='left' style='width:142px;'>
									Customer Interest Info
								</TD>
								<TD>
									<SPAN style="background-color:blue;color:white;padding:2px 6px;">&#9654;</SPAN>
								</TD>
							</TR>
						</TABLE>
					</A>
					<UL class="submenu">
						<LI>
							<A href="#" onclick="javascript:loadHomeContent( event, 'SBI-CREDIT-INTEREST.html' );" class="nav-link">AMB Quarterly Interest Rates</A>
						</LI>
					</UL>
				</LI>
				<LI class="nav-item">
					<A>
						<TABLE cellpadding="0" cellspacing="0" border="0">
							<TR>
								<TD valign='top' align='left' style='width:142px;'>
									Loan
								</TD>
								<TD valign='top' align='right'>
									<SPAN style="background-color:blue;color:white;padding:2px 6px;">&#9654;</SPAN>
								</TD>
							</TR>
						</TABLE>
					</A>
					<UL class="submenu">
						<LI>
							<A href="#" onclick="javascript:loadHomeContent( event, 'gold-loan.html' );" class="nav-link">Loan Repayment Timing</A>
						</LI>
						<LI>
							<A href="#" onclick="javascript:loadHomeContent( event, 'my-gold-loan.html' );" class="nav-link">SBI/Bank Gold Loans Only</A>
						</LI>
					</UL>
				</LI>
				<LI>
					<A href="#" onclick="javascript:loadHomeContent(event, 'ITR-2025-2026.html');" class="nav-link">ITR Filing Guide</A>
				</LI>
				<LI>
					<A href="#" onclick="javascript:loadHomeContent(event, 'form-15-TDS-Certificate-ITR-help.html');" class="nav-link">TDS FORM15 ITR HELP</A>
				</LI>
				<LI>
					<A href="#" onclick="javascript:loadHomeContent(event, 'un-subscribe-samsung-garbage.html');" class="nav-link">Remove Samsung Email Garbage</A>
				</LI>
				<LI>
					<A href="#" onclick="javascript:loadHomeContent( event, '2-wheeler-4-wheeler-rank.html' );" class="nav-link">Vehicle Cost Rankings</A>
				</LI>
			</UL>
		</LI>
	</LI>
<LI class="nav-item">
	<A href="#" class="nav-link">
		<SPAN class="nav-text"><FONT color='black'><TABLE border='1' style='width:85px; table-layout:fixed;'><TR><TD><SPAN class="nav-icon">&#x1F527;</SPAN></TD><TD>Utility</TD><TD><IMG src='images/DrillDown.png' style='width:15px;'></TD></TR></TABLE></FONT></SPAN>
		<SPAN class="nav-arrow">&gt;</SPAN>
	</A>
	<UL class="submenu">
		<LI class="nav-item">
			<A href="#" onclick="javascript:loadHomeContent( event, 'Travel_Checklist.html' );" class="nav-link">Travel check list</A><SPAN class="nav-arrow">&gt;</SPAN>
			<UL class="submenu">
				<LI>
					<A href="#" onclick="loadHomeContent(event, 'my-exercise.html');" class="nav-link">
						My exercise
					</A>
				</LI>
			</UL>
		</LI>
		<!-- Location -->
		<LI class="nav-item">
			<A href="#" class="nav-link">Location <SPAN class="nav-arrow">&gt;</SPAN></A>
			<UL class="submenu">
				<LI>
					<A href="#" onclick="loadHomeContent(event, 'my-location.html');" class="nav-link">
						Display my location
					</A>
				</LI>
			</UL>
		</LI>
		<LI class="nav-item">
			<A href="#" class="nav-link">UPS<SPAN class="nav-arrow">&gt;</SPAN></A>
			<UL class="submenu">
				<LI><A href="#" onclick="loadHomeContent(event, 'ups-repair.html');" class="nav-link">MOVING UPS TO OTHER ROOM</A></LI>
			</UL>
		</LI>
		<LI class="nav-item">
			<A href="#" class="nav-link">Electric/Electronic<SPAN class="nav-arrow">&gt;</SPAN></A>
			<UL class="submenu">
				<LI><A href="#" onclick="loadHomeContent(event, 'how-repair-led-help.html');" class="nav-link">Steps to repair LED BULB</A></LI>
			</UL>
		</LI>
		<!-- Household -->
		<LI class="nav-item">
			<A href="#" class="nav-link">Household <SPAN class="nav-arrow">&gt;</SPAN></A>
			<UL class="submenu">
				<LI><A href="#" onclick="loadHomeContent(event, 'Air-Cooler-Plan.html');" class="nav-link">Air cooler plan</A></LI>
				<LI><A href="#" onclick="loadHomeContent(event, 'Bathing-Soap-Handler-paste.html');" class="nav-link">Bathing Soap Handler paste</A></LI>
				<LI><A href="#" onclick="loadHomeContent(event, 'potential-hydrogen.html');" class="nav-link">Bathing Soap Guide</A></LI>
				<LI><A href="#" onclick="loadHomeContent(event, 'shampoo-potential-hydrogen.html');" class="nav-link">Shampoo Guide</A></LI>
				<LI><A href="#" onclick="loadHomeContent(event, 'vegetables-health.html');" class="nav-link">Vegetables & Health</A></LI>
				<LI><A href="#" onclick="loadHomeContent(event, 'remove-blockages-kitchen-pvc-outflow-pipe.html');" class="nav-link">Kitchen Drain Fix</A></LI>
			</UL>
		</LI>
		<!-- Voting / Public Info -->
		<LI class="nav-item">
			<A href="#" class="nav-link">Public Services <SPAN class="nav-arrow">&gt;</SPAN></A>
			<UL class="submenu">
				<LI><A href="#" onclick="loadHomeContent(event, 'Steps-to-talk-with-indian-voter.html');" class="nav-link">Voter01 Help</A></LI>
				<LI><A href="#" onclick="loadHomeContent(event, 'TN-how-to-get-more-vote.html');" class="nav-link">TN Voter Guide</A></LI>
				<LI><A href="#" onclick="loadHomeContent(event, 'pm-cm-india-relations.html');" class="nav-link">Politician Relations</A></LI>
			</UL>
		</LI>
		<!-- Appliances -->
		<LI class="nav-item">
			<A href="#" class="nav-link">Appliances <SPAN class="nav-arrow">&gt;</SPAN></A>
			<UL class="submenu">
				<LI><A href="#" onclick="loadHomeContent(event, 'bpl-washing-machine.html');" class="nav-link">BPL Washing Machine</A></LI>
				<LI><A href="#" onclick="loadHomeContent(event, 'washing-machine-repair.html');" class="nav-link">Washing Machine Rinse</A></LI>
			</UL>
		</LI>
		<!-- Mobile & SIM -->
		<LI class="nav-item">
			<A href="#" class="nav-link">Mobile & SIM <SPAN class="nav-arrow">&gt;</SPAN></A>
			<UL class="submenu">
			<!-- MY NUMBER -->
				<LI><A href="#" onclick="loadHomeContent(event, 'how-to-know-sim-number.html');" class="nav-link">Find SIM Number</A></LI>
				<LI><A href="#" onclick="loadHomeContent(event, 'bsnl-sim-change-not-working.html');" class="nav-link">BSNL SIM Voice Fix by State</A></LI>
				<LI><A href="#" onclick="loadHomeContent(event, 'steps-to-port-jio-to-bsnl.html');" class="nav-link">Port Jio to BSNL</A></LI>
				<LI><A href="#" onclick="loadHomeContent(event, 'Set-Black-Image-lock-screen-home-screen.html');" class="nav-link">Samsung Wallpaper</A></LI>
			</UL>
		</LI>
		<!-- Gas Booking -->
		<LI class="nav-item">
			<A href="#" class="nav-link">Gas Booking <SPAN class="nav-arrow">&gt;</SPAN></A>
			<UL class="submenu">
				<LI><A href="#" onclick="loadHomeContent(event, 'Bharath_gas_booking_steps.html');" class="nav-link">Bharat Gas</A></LI>
				<LI><A href="#" onclick="loadHomeContent(event, 'Indian-Oil-Cylinder-Booking-Online-Steps.html');" class="nav-link">Indian Oil</A></LI>
				<LI><A href="#" onclick="loadHomeContent( event, 'how-to-get-lpg-refund.html');" class="nav-link">LPG Subsidy Fix</A></LI>
			</UL>
		</LI>
		<!-- Misc -->
		<LI class="nav-item">
			<A href="#" class="nav-link">Mobile Errors <SPAN class="nav-arrow">&gt;</SPAN></A>
			<UL class="submenu">
				<LI><A href="#" onclick="loadHomeContent(event, 'send-sms-using-two-sim.html');" class="nav-link">Not sending SMS</A></LI>
			</UL>
		</LI>
		<LI class="nav-item">
			<A href="#" class="nav-link">Others <SPAN class="nav-arrow">&gt;</SPAN></A>
			<UL class="submenu">
				<LI><A href="#" onclick="loadHomeContent(event, 'ShareKnowledgeTransferToPeople.html');" class="nav-link">Knowledge Share</A></LI>
				<LI><A href="#" onclick="loadHomeContent(event, 'world-currencies.html');" class="nav-link">Currency Rates</A></LI>
			</UL>
		</LI>
	</UL>
</LI>
				<LI class="nav-item">
				<A href="#" class="nav-link">
				<SPAN class="nav-text"><FONT color='black'><TABLE border='1' style='width:85px; table-layout:fixed;'><TR><TD><SPAN class="nav-icon">&#x1F4BB;</SPAN></TD><TD>Tech</TD><TD><IMG src='images/DrillDown.png' style='width:15px;'></TD></TR></TABLE></FONT></SPAN>
				<SPAN class="nav-arrow">&gt;</SPAN>
				</A>
				<UL class="submenu">
				<LI class="nav-item">
					<SPAN class="nav-icon"><FONT color='white'>COMPUTER BOOKS</FONT></SPAN>
					<UL class="submenu">
						<LI>
							<A href="#" onclick="window.open( 'Books/THE_DESIGN_OF_THE_UNIX_OPERATING_SYSTEM.pdf' )" class="nav-link">The design of UNIX OS Maurice J Bach</A>
						</LI>
						<LI>
							<A href="#" onclick="window.open( 'Books/Let_us_C_Yashwant_kanetkar-Page001-Page-092.pdf' );" class="nav-link">Let us C Page001 Page092</A>
						<LI>
							<A href="#" onclick="window.open( 'Books/Let_us_C_Yashwant_kanetkar-Page093-Page-184.pdf' );" class="nav-link">Let us C Page093 Page184</A>
						<LI>
							<A href="#" onclick="window.open( 'Books/Let_us_C_Yashwant_kanetkar-Page185-Page-276.pdf' );" class="nav-link">Let us C Page185 Page276</A>
						<LI>
							<A href="#" onclick="window.open( 'Books/Let_us_C_Yashwant_kanetkar-Page277-Page-368.pdf' );" class="nav-link">Let us C Page277 Page368</A>
						<LI>
							<A href="#" onclick="window.open( 'Books/Let_us_C_Yashwant_kanetkar-Page369-Page-460.pdf' );" class="nav-link">Let us C Page369 Page460</A>
						<LI>
							<A href="#" onclick="window.open( 'Books/Let_us_C_Yashwant_kanetkar-Page461-Page-518.pdf' );" class="nav-link">Let us C Page461 Page518</A>
						<LI>
							<A href="#" onclick="window.open( 'Books/Let_us_C_Yashwant_kanetkar-Page519-Page-519.pdf' );" class="nav-link">Let us C Page519 Page519</A>
						<LI>
							<A href="#" onclick="window.open( 'Books/Let_us_C_Yashwant_kanetkar-Page520-Page-520.pdf' );" class="nav-link">Let us C Page520 Page520</A>
						<LI>
							<A href="#" onclick="window.open( 'Books/Let_us_C_Yashwant_kanetkar-Page521-Page-521.pdf' );" class="nav-link">Let us C Page521 Page521</A>
						<LI>
							<A href="#" onclick="window.open( 'Books/Let_us_C_Yashwant_kanetkar-Page522-Page-522.pdf' );" class="nav-link">Let us C Page522 Page522</A>
						<LI>
							<A href="#" onclick="window.open( 'Books/Let_us_C_Yashwant_kanetkar-Page523-Page-523.pdf' );" class="nav-link">Let us C Page523 Page523</A>
						<LI>
							<A href="#" onclick="window.open( 'Books/Let_us_C_Yashwant_kanetkar-Page524-Page-524.pdf' );" class="nav-link">Let us C Page524 Page524</A>
						<LI>
							<A href="#" onclick="window.open( 'Books/Let_us_C_Yashwant_kanetkar-Page525-Page-525.pdf' );" class="nav-link">Let us C Page525 Page525</A>
						<LI>
							<A href="#" onclick="window.open( 'Books/Let_us_C_Yashwant_kanetkar-Page526-Page-526.pdf' );" class="nav-link">Let us C Page526 Page526</A>
						<LI>
							<A href="#" onclick="window.open( 'Books/Let_us_C_Yashwant_kanetkar-Page527-Page-527.pdf' );" class="nav-link">Let us C Page527 Page527</A>
						<LI>
							<A href="#" onclick="window.open( 'Books/Let_us_C_Yashwant_kanetkar-Page528-Page-528.pdf' );" class="nav-link">Let us C Page528 Page528</A>
						<LI>
							<A href="#" onclick="window.open( 'Books/Let_us_C_Yashwant_kanetkar-Page529-Page-529.pdf' );" class="nav-link">Let us C Page529 Page529</A>
						<LI>
							<A href="#" onclick="window.open( 'Books/Let_us_C_Yashwant_kanetkar-Page530-Page-530.pdf' );" class="nav-link">Let us C Page530 Page530</A>
						<LI>
							<A href="#" onclick="window.open( 'Books/Let_us_C_Yashwant_kanetkar-Page531-Page-531.pdf' );" class="nav-link">Let us C Page531 Page531</A>
						<LI>
							<A href="#" onclick="window.open( 'Books/Let_us_C_Yashwant_kanetkar-Page532-Page-532.pdf' );" class="nav-link">Let us C Page532 Page532</A>
						<LI>
							<A href="#" onclick="window.open( 'Books/Let_us_C_Yashwant_kanetkar-Page533-Page-533.pdf' );" class="nav-link">Let us C Page533 Page533</A>
						<LI>
							<A href="#" onclick="window.open( 'Books/Let_us_C_Yashwant_kanetkar-Page534-Page-534.pdf' );" class="nav-link">Let us C Page534 Page534</A>
						<LI>
							<A href="#" onclick="window.open( 'Books/Let_us_C_Yashwant_kanetkar-Page535-Page-535.pdf' );" class="nav-link">Let us C Page535 Page535</A>
						<LI>
							<A href="#" onclick="window.open( 'Books/Let_us_C_Yashwant_kanetkar-Page536-Page-536.pdf' );" class="nav-link">Let us C Page536 Page536</A>
						<LI>
							<A href="#" onclick="window.open( 'Books/Let_us_C_Yashwant_kanetkar-Page537-Page-628.pdf' );" class="nav-link">Let us C Page537 Page628</A>
						<LI>
							<A href="#" onclick="window.open( 'Books/Let_us_C_Yashwant_kanetkar-Page629-Page-720.pdf' );" class="nav-link">Let us C Page629 Page720</A>
						<LI>
							<A href="#" onclick="window.open( 'Books/Let_us_C_Yashwant_kanetkar-Page721-Page-743.pdf' );" class="nav-link">Let us C Page721 Page743</A>
						<LI>
							<A href="#" onclick="window.open(                      'Books/Test_Your_C_Skills.html' )" class="nav-link">Test your C Skills</A>
						</LI>
						<LI>
							<A href="#" onclick="window.open(              'https://archive.org/details/letusc0000kane/page/n3/mode/2up?_autoReadAloud=show' )" class="nav-link">Let us C++</A>
						</LI>
					</UL>
				</LI>
				<LI class="nav-item">
					<SPAN class="nav-icon"><FONT color='white'>EMAIL AUTOMATION</FONT></SPAN>
					<UL class="submenu">
						<LI>
							<A href="#" onclick="loadHomeContent( event, 'send-cisco-replymail.html' )" class="nav-link">CISCO EMAIL AUTOMATION</A>
						</LI>
						<LI>
							<A href="#" onclick="loadHomeContent( event, 'talent-accenture.html' )" class="nav-link">ACCENTURE EMAIL AUTOMATION</A>
						</LI>
						<LI>
							<A href="#" onclick="loadHomeContent( event, 'info-ltts.html' )" class="nav-link">L & T EMAIL AUTOMATION</A>
						</LI>
						<LI>
							<A href="#" onclick="loadHomeContent( event, 'talent-ibm.html' )" class="nav-link">IBM EMAIL AUTOMATION</A>
						</LI>
					</UL>
				</LI>
				<LI>
						<A href="#" onclick='javascript:window.open( "TamilLetters.html" );'><FONT color='#00ff00'>Tamil letters</FONT></A>
				</LI>
				<LI>
					<A href="#" onclick='javascript:loadHomeContent( event, "learn-vim-editor.html" );'><FONT color='white'>VIM/VI EDITOR</FONT></A>
				</LI>
				<LI>
					<A href="#" onclick='javascript:window.open( "Windows_ERR_HELP.html" );'><FONT color='#00ff00'>Windows Help Guide</FONT></A>
				</LI>
				<LI>
					<A href="#" onclick="javascript:loadHomeContent( event, 'epson-printer-requirement.html' );" class="nav-link">Epson Printer Rates</A>
				</LI>
				<LI>
					<A href="#" onclick='javascript:window.open( "Windows_network_icon.html" );' class="nav-link"><FONT color='#00ff00'>Windows Network Setup</FONT></A>
				</LI>
				<LI>
					<A href="#" onclick='javascript:window.open( "Power_Battery_Alert.html" );' class="nav-link"><FONT color='#00ff00'>Laptop Battery Alerts</FONT></A>
				</LI>
				<LI>
					<A href="#" onclick='javascript:window.open( "PuttyLog.html" );' class="nav-link"><FONT color='#00ff00'>PuTTy Session Logs</FONT></A>
				</LI>
				</UL>
				</LI>
				<LI class="nav-item">
					<A href="javascript:void(0);" class="nav-link">
						<SPAN class="nav-text">
							<FONT color='black'>
								<TABLE border='1' style='width:85px; table-layout:fixed;'>
									<TR>
										<TD>
											<SPAN class="nav-icon">&#x1F465;</SPAN>
										</TD>
										<TD>
											Visitors
										</TD>
										<TD>
											<IMG src='images/DrillDown.png' style='width:15px;'>
										</TD>
									</TR>
								</TABLE>
							</FONT>
						</SPAN>
						<SPAN class="nav-arrow">&gt;</SPAN>
					</A>
					<UL class="submenu">
						<LI>
							<A href="#" onclick="loadHomeContent( event, 'Prediction_04.html' )" class="nav-link">
								<SPAN class="nav-icon">&#x1F465;<FONT color='black'>MyPredict</FONT></SPAN>
							</A>
						</LI>
						<LI>
							<A href="#" onclick="javascript:loadHomeContent(event, 'Visitor_count.html');" class="nav-link">Visitor Information</A>
						</LI>
						<LI>
							<A href="#" onclick="javascript:loadHomeContent(event, 'beggar-count.html');" class="nav-link">
								<FONT color='white'>
									Beggar Count Report
								</FONT>
							</A>
						</LI>
						<LI>
							<A href="#" onclick="javascript:window.open('COUNTRIES-SUPPORTING-IRAN.html');" class="nav-link">
								<FONT color='#00ff00'>
									Countries Supporting Iran
								</FONT>
							</A>
						</LI>
						<LI>
							<A href="#" onclick="javascript:window.open('Politician_assets.html');" class="nav-link"><FONT color='#00ff00'>Politician assets</FONT></A>
						</LI>
						<LI>
							<A href="#" onclick="javascript:window.open('earth_politics_or_general_age.html');" class="nav-link">
								<FONT color='#00ff00'>Earth politics</FONT>
							</A>
						</LI>
					</UL>
				</LI>
				<LI class="nav-item">
				<A class="nav-link">
				<SPAN class="nav-icon">&#x1F4C5;</SPAN>
				<SPAN class="nav-text"><FONT color='black'><TABLE border='1' style='width:85px; table-layout:fixed;'><TR><TD>Calendar</TD><TD><IMG src='images/DrillDown.png' style='width:15px;'></TD></TR></TABLE></FONT></SPAN>
				</A>
					<UL class="submenu">
						<LI>
							<A href="#" onclick="javascript:loadHomeContent( event, 'India-public-holidays.html' );" class="nav-link"><FONT color='white'>Indian public holidays</FONT></A>
						</LI>
						<LI>
							<A href="#" onclick="javascript:window.open( 'twelth-exam-dates.html' );" class="nav-link"><FONT color='#00ff00'>12th EXAM CHART</FONT></A>
						</LI>
						<LI>
							<A href="#" onclick="javascript:window.open( 'eleventh-exam-dates.html' );" class="nav-link"><FONT color='#00ff00'>11th EXAM CHART</FONT></A>
						</LI>
						<LI>
							<A href="#" onclick="javascript:window.open( 'SSLC-EXAM-DATES.html' );" class="nav-link"><FONT color='#00ff00'>SSLC EXAM CHART</FONT></A>
						</LI>
						<LI>
							<A href="#" onclick="javascript:loadHomeContent( event, 'IGCSE-EXAM-DATES.html' );" class="nav-link">Cambridge IGCSE Examination Timetable</A>
						</LI>
						<LI>
							<A href="#" onclick="javascript:loadHomeContent( event, 'make-son-daughter-study-for-exam.html' );" class="nav-link">Parent/Teacher Exam Guide</A>
						</LI>
						<LI>
							<A href="#" onclick="javascript:loadHomeContent( event, 'find-your-birth-time-this-year.html' );" class="nav-link">FIND YOUR BIRTH TIME THIS YEAR</A>
						</LI>
						<LI>
							<A href="#" onclick='javascript:window.open( "tamil-calendar.html" );' class="nav-link"><FONT color='#00ff00'>Tamil calendar</FONT></A>
						</LI>
					</UL>
				</LI>
				<LI class="nav-item">
					<A href="#" class="nav-link">
						<SPAN class="nav-text"><FONT color='black'><TABLE border='1' style='width:85px; table-layout:fixed;'><TR><TD>About</TD><TD><IMG src='images/DrillDown.png' style='width:15px;'></TD></TR></TABLE></FONT></SPAN>
						<SPAN class="nav-arrow">&gt;</SPAN>
					</A>
					<UL class="submenu">
						${ "127.0.0.1" === window.location.hostname ?`
							<LI>
								<A href="#" onclick="loadHomeContent(event, '../to-my-father-finance-help.html');" class="nav-link">
									MY FATHER HOUSE REPAIR
								</A>
							</LI>
							<LI>
								<A href="#" onclick="loadHomeContent(event, '../saved-amt-total.html');" class="nav-link">
									MY SAVED AMT
								</A>
							</LI>
							<LI>
								<A href="#" onclick="loadHomeContent(event, '../recharge-mobile.html');" class="nav-link">
									Recharge mobile
								</A>
							</LI>
							<LI>
								<A href="#" onclick="loadHomeContent(event, '../NM_ETDR_AMOUNT.html');" class="nav-link">
									ND ETDR SBI
								</A>
							</LI>
							<LI>
								<A href="#" onclick="loadHomeContent(event, '../my-father-property-tax.html');" class="nav-link">
									MY FATHER PROPERTY TAX
								</A>
							</LI>
							<LI>
								<A href="#" onclick="loadHomeContent(event, '../sbi-rewards-points.html');" class="nav-link">
									MY SBI REWARD POINTS
								</A>
							</LI>
							<LI>
								<A href="#" onclick="loadHomeContent(event, '../my-income-spending.html');" class="nav-link">
									MY INCOME SPENDING
								</A>
							</LI>
							<LI>
								<A href="#" onclick="loadHomeContent(event, '../urination-water.html');" class="nav-link">
									My urination and Water
								</A>
							</LI>
							<!--
							<LI>
								<A href="#" onclick="javascript:loadHomeContent( event, 'my-exercise.html' );" class="nav-link">My old exercise</A>
							</LI>
							-->
							<LI>
								<A href="#" onclick="loadHomeContent(event, '../my_finance_dashboard.html');" class="nav-link">
									My finance dash board
								</A>
							</LI>
						`:""}
					<LI>
						<A href="#" onclick="loadHomeContent(event, 'pain-killer-tablet.html');" class="nav-link">
							PAIN KILLER TABLET
						</A>
					</LI>
					<LI>
						<A href="#" onclick="javascript:loadHomeContent( event, 'sugar-tablets.html' );" class="nav-link">Sugar Tablets Schedule</A>
					</LI>
					<LI>
						<A href="#" onclick="javascript:loadHomeContent( event, 'My_Drawings.html' );" class="nav-link">My drawings</A>
					</LI>
					<LI>
						<A href="#" onclick="javascript:loadHomeContent( event, 'my-kt-rank-chatgpt-Fri-09-Jan-2026.html' );" class="nav-link">My ChatGPT Knowledge Transfer</A>
					</LI>
					<LI>
						<A href="#" onclick="javascript:loadHomeContent( event, 'NMurugesan_cv.html' );" class="nav-link">My profile</A>
					</LI>
					<LI>
						<A href="#" onclick="javascript:loadHomeContent( event, 'openssl_speed.html' );" class="nav-link">OpenSSL Speed Test</A>
					</LI>
					<LI>
						<A href="#" onclick="javascript:loadHomeContent( event, 'murugesan_achievements.html' );" class="nav-link">My achievements</A>
					</LI>
					<LI>
						<A href="#" onclick="javascript:window.open( 'poems/index.html');" class="nav-link"><FONT color='#00ff00'>My tamil poems</FONT></A>
					</LI>
					<LI>
						<A href="#" onclick="javascript:loadHomeContent( event, 'Sustainable_Living.html' );" class="nav-link">Sustainable Living</A>
					</LI>
					<LI>
						<A href="#" onclick="javascript:loadHomeContent( event, 'privacy.html' );" class="nav-link">Privacy policy</A>
					</LI>
				</UL>
				</LI>
				</UL>
				</NAV>
				<DIV id='sidefoot-content'>
				<DIV class="sidebar-footer">`);
				yyyy=new Date().getFullYear();
				document.write( "<FONT color='black'>&copy; "+yyyy+" Financial Life Management Personal Finance Guide</FONT>" );
				document.write( `<NOSCRIPT>`);
				document.write( `<P>&copy; 900000000 Life Finance Helper5</P>
				</NOSCRIPT>
				</DIV>
				</DIV>
				</ASIDE>` );
			}
			function DispPrivacyPolicy()
			{
				const container = document.getElementById('privacyContainer');
				if(container)
				{
					container.innerHTML = '<A href="#" onclick="loadHomeContent(event, \'privacy.html\');" class="nav-link">Privacy Policy</A>';
				}
			}
			(function loadSubpageFromHash() {
				const hash = window.location.hash; // e.g., #NMurugesan_cv
				if (hash) {
					const pageName = hash.substring(1); // Remove the #
					console.log("Detected hash, loading page:", pageName);
					// Attempt to load using existing function
					const navLink = document.querySelector(`.nav-item a[onclick*="${pageName}"]`);
					if (navLink) {
						navLink.click(); // Simulate a click to trigger your existing loader
					} else {
						// If nav link not found, try default loader (you may need to map hash → filename)
						const filenameMap = {
							"NMurugesan_cv": "NMurugesan_cv.html",
							"spending": "spending.html",
							// Add other hash → file mappings here
						};
						const fileToLoad = filenameMap[pageName];
						if (fileToLoad) {
							loadHomeContent(new Event('click'), fileToLoad);
						} else {
							console.warn("No file mapped for hash:", pageName);
						}
					}
				}
			})();
			document.addEventListener('DOMContentLoaded', function() {
				// Check if URL has a hash
				const hash = window.location.hash.substring(1); // remove the '#' symbol
				if (hash) {
					console.log("Detected hash on page load:", hash);
					// Call your function to load the subpage
					loadHomeContent(new Event('load'), hash + '.html');
				}
			});
			(function loadSubpageFromQuery() {
				const params = new URLSearchParams(window.location.search);
				const pageToLoad = params.get('load'); // e.g., "NMurugesan_cv.html"
				if (pageToLoad) {
					console.log("Auto-loading page from query:", pageToLoad);
					// Use your existing function to load content
					const link = document.querySelector(`.nav-item a[onclick*="${pageToLoad}"]`);
					if (link) {
						link.click(); // Simulate click to load content
					} else {
						// If nav link not found, load manually
						loadHomeContent(new Event('click'), pageToLoad);
					}
				}
			})();
