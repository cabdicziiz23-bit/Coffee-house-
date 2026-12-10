import { Language, OrderStatus, PaymentMethod, ProductCategory } from '../types';

export interface Translations {
  brand: string;
  promoBanner: string;
  authGate: {
    kicker: string;
    title: string;
    subtitle: string;
    secureNote: string;
  };
  nav: {
    home: string;
    menu: string;
    offers: string;
    account: string;
    track: string;
    admin: string;
    cart: string;
  };
  hero: {
    kicker: string;
    title: string;
    subtitle: string;
    exploreMenu: string;
    viewOffers: string;
    searchPlaceholder: string;
    roastStatLabel: string;
    roastStatValue: string;
    originStatLabel: string;
    originStatValue: string;
    prepStatLabel: string;
    prepStatValue: string;
  };
  home: {
    featuredTitle: string;
    featuredSubtitle: string;
    popularTitle: string;
    popularSubtitle: string;
    offersTitle: string;
    offersSubtitle: string;
    seeFullMenu: string;
    craftTitle: string;
    craftBody: string;
    craftPoint1Title: string;
    craftPoint1Desc: string;
    craftPoint2Title: string;
    craftPoint2Desc: string;
    craftPoint3Title: string;
    craftPoint3Desc: string;
  };
  menu: {
    title: string;
    subtitle: string;
    searchPlaceholder: string;
    allCategories: string;
    sortFeatured: string;
    sortPriceAsc: string;
    sortPriceDesc: string;
    onlyOffers: string;
    noResults: string;
    clearFilters: string;
    addToCart: string;
    added: string;
    unavailable: string;
    prepMinutes: string;
  };
  categories: Record<ProductCategory, string>;
  cart: {
    title: string;
    emptyTitle: string;
    emptyDesc: string;
    browseMenu: string;
    subtotal: string;
    discount: string;
    deliveryFee: string;
    free: string;
    total: string;
    promoPlaceholder: string;
    applyPromo: string;
    promoApplied: string;
    promoInvalid: string;
    proceedCheckout: string;
    backToCart: string;
    checkoutTitle: string;
    pickup: string;
    delivery: string;
    fullName: string;
    phone: string;
    address: string;
    notes: string;
    notesPlaceholder: string;
    paymentMethod: string;
    cashTitle: string;
    cashDesc: string;
    cardTitle: string;
    cardDesc: string;
    evcTitle: string;
    evcDesc: string;
    cardNumber: string;
    cardExpiry: string;
    cardCvc: string;
    evcNumber: string;
    placeOrder: string;
    placingOrder: string;
    signInRequired: string;
    signInToOrder: string;
    verifyEmailNotice: string;
  };
  tracking: {
    title: string;
    subtitle: string;
    orderNumber: string;
    placedAt: string;
    estimatedReady: string;
    cancelOrder: string;
    cancelledNotice: string;
    orderItems: string;
    paymentSummary: string;
    noOrderTitle: string;
    noOrderDesc: string;
    goToAccount: string;
    statuses: Record<OrderStatus, string>;
    paymentMethods: Record<PaymentMethod, string>;
  };
  account: {
    title: string;
    subtitle: string;
    signInGoogle: string;
    orEmail: string;
    loginTab: string;
    registerTab: string;
    emailLabel: string;
    passwordLabel: string;
    nameLabel: string;
    loginBtn: string;
    registerBtn: string;
    signOut: string;
    profileTab: string;
    ordersTab: string;
    favoritesTab: string;
    saveProfile: string;
    profileSaved: string;
    languagePreference: string;
    noOrders: string;
    noFavorites: string;
    trackOrderBtn: string;
    unverifiedBanner: string;
    resendVerification: string;
    verificationSent: string;
  };
  admin: {
    title: string;
    subtitle: string;
    restrictedTitle: string;
    restrictedDesc: string;
    overviewTab: string;
    productsTab: string;
    ordersTab: string;
    customersTab: string;
    setupTab: string;
    totalRevenue: string;
    totalOrders: string;
    avgOrderValue: string;
    activeCustomers: string;
    categoryBreakdown: string;
    recentOrders: string;
    addProduct: string;
    editProduct: string;
    syncSamples: string;
    syncSuccess: string;
    productNameEn: string;
    productNameSo: string;
    productDescEn: string;
    productDescSo: string;
    categoryLabel: string;
    priceLabel: string;
    originalPriceLabel: string;
    prepTimeLabel: string;
    imageLabel: string;
    uploadImage: string;
    uploading: string;
    saveProduct: string;
    deleteProduct: string;
    cancel: string;
    featuredFlag: string;
    popularFlag: string;
    offerFlag: string;
    availableFlag: string;
    markPaid: string;
    grantAdmin: string;
    revokeAdmin: string;
  };
  footer: {
    tagline: string;
    hoursTitle: string;
    hoursText: string;
    locationTitle: string;
    locationText: string;
    rights: string;
  };
}

export const translations: Record<Language, Translations> = {
  en: {
    brand: 'COFFEE HOUSE',
    promoBanner: 'Complimentary delivery on orders over $25 · Use code GOLD15 for 15% off',
    authGate: {
      kicker: 'Member & Guest Access',
      title: 'Welcome to COFFEE HOUSE',
      subtitle:
        'Sign in so we can personalize your menu, save your favorite drinks, and track every order live from our espresso bar.',
      secureNote:
        'Protected by Firebase Authentication. Sign in with Google in one click to continue.',
    },
    nav: {
      home: 'Home',
      menu: 'Menu',
      offers: 'Offers',
      account: 'Account',
      track: 'Track Order',
      admin: 'Admin',
      cart: 'Bag',
    },
    hero: {
      kicker: 'Specialty Roastery & Café',
      title: 'Crafted Espresso & Timeless Warmth',
      subtitle:
        'Single-origin beans roasted in small batches, paired with silky microfoam, spiced Somali tea, and warm French pastries.',
      exploreMenu: 'Explore Full Menu',
      viewOffers: 'Special Offers',
      searchPlaceholder: 'Search espresso, latte, Somali shaah, croissant...',
      roastStatLabel: 'Roast Profile',
      roastStatValue: 'Small-Batch Arabica',
      originStatLabel: 'Origins',
      originStatValue: 'Ethiopia · Colombia',
      prepStatLabel: 'Craft Time',
      prepStatValue: '3–6 Min Fresh',
    },
    home: {
      featuredTitle: 'Featured Signatures',
      featuredSubtitle: 'Curated creations pulled fresh to order by our head baristas.',
      popularTitle: 'Popular Drinks',
      popularSubtitle: 'Guest favorites ordered daily across our espresso and iced bars.',
      offersTitle: 'Special Offers',
      offersSubtitle: 'Limited-time house pairings and seasonal reserve reductions.',
      seeFullMenu: 'View All Menu Items',
      craftTitle: 'Every Cup Measured to the Gram',
      craftBody:
        'From hand-calibrated dual-boiler extraction to freshly laminated morning pastries, COFFEE HOUSE brings calm hospitality and luxury craft to every cup.',
      craftPoint1Title: 'Precision Extraction',
      craftPoint1Desc: '9-bar pressure profiling at 93°C for hazelnut-sweet crema without bitterness.',
      craftPoint2Title: 'Spiced Tea Heritage',
      craftPoint2Desc: 'Aromatic cardamom, cinnamon, and clove Somali Shaah brewed fresh to order.',
      craftPoint3Title: 'Real-Time Ordering',
      craftPoint3Desc: 'Live kitchen tracking from espresso pull to counter pickup or doorstep delivery.',
    },
    menu: {
      title: 'The Artisanal Menu',
      subtitle: 'Filter by craft category, explore special reductions, or search your favorite brew.',
      searchPlaceholder: 'Search drinks, pastries, or flavor notes...',
      allCategories: 'All',
      sortFeatured: 'Featured First',
      sortPriceAsc: 'Price: Low to High',
      sortPriceDesc: 'Price: High to Low',
      onlyOffers: 'Special Offers Only',
      noResults: 'No menu items match your current filter.',
      clearFilters: 'Reset Filters',
      addToCart: 'Add to Bag',
      added: 'Added',
      unavailable: 'Sold Out',
      prepMinutes: 'min',
    },
    categories: {
      espresso: 'Espresso',
      cappuccino: 'Cappuccino',
      latte: 'Latte',
      mocha: 'Mocha',
      'iced-coffee': 'Iced Coffee',
      tea: 'Tea',
      'snacks-desserts': 'Snacks & Desserts',
    },
    cart: {
      title: 'Your Order Bag',
      emptyTitle: 'Your bag is currently empty',
      emptyDesc: 'Select handcrafted coffee or pastries from our menu to start your order.',
      browseMenu: 'Browse Menu',
      subtotal: 'Subtotal',
      discount: 'Promo Discount',
      deliveryFee: 'Delivery Fee',
      free: 'Complimentary',
      total: 'Total',
      promoPlaceholder: 'Promo code (GOLD15)',
      applyPromo: 'Apply',
      promoApplied: 'Discount applied',
      promoInvalid: 'Invalid code (try GOLD15 or SHAAH10)',
      proceedCheckout: 'Proceed to Checkout',
      backToCart: 'Back to Bag',
      checkoutTitle: 'Complete Your Order',
      pickup: 'Café Pickup',
      delivery: 'Doorstep Delivery',
      fullName: 'Full Name',
      phone: 'Phone Number',
      address: 'Delivery Address',
      notes: 'Barista Notes',
      notesPlaceholder: 'Extra hot, oat milk, light sugar...',
      paymentMethod: 'Payment Method',
      cashTitle: 'Cash Payment',
      cashDesc: 'Pay in cash at pickup or upon delivery.',
      cardTitle: 'Online Card Payment',
      cardDesc: 'Instant encrypted checkout (integration ready).',
      evcTitle: 'Mobile Money (EVC Plus / Zaad)',
      evcDesc: 'Pay seamlessly via mobile wallet.',
      cardNumber: 'Card Number',
      cardExpiry: 'MM/YY',
      cardCvc: 'CVC',
      evcNumber: 'Mobile Wallet Number',
      placeOrder: 'Confirm & Place Order',
      placingOrder: 'Submitting Order...',
      signInRequired: 'Sign in required to place an order',
      signInToOrder: 'Continue with Google to Place Order',
      verifyEmailNotice: 'Please verify your email address in your Account tab before placing an order.',
    },
    tracking: {
      title: 'Live Order Tracking',
      subtitle: 'Real-time preparation status synced directly from our barista bar.',
      orderNumber: 'Order Reference',
      placedAt: 'Placed',
      estimatedReady: 'Estimated Ready',
      cancelOrder: 'Cancel Order',
      cancelledNotice: 'This order has been cancelled.',
      orderItems: 'Items Ordered',
      paymentSummary: 'Payment & Fulfillment',
      noOrderTitle: 'No active order selected',
      noOrderDesc: 'Place an order or select one from your Account Order History to track live progress.',
      goToAccount: 'View Order History',
      statuses: {
        placed: 'Order Placed',
        preparing: 'Barista Preparing',
        ready: 'Ready for Pickup',
        out_for_delivery: 'Out for Delivery',
        completed: 'Completed',
        cancelled: 'Cancelled',
      },
      paymentMethods: {
        cash: 'Cash Payment',
        online_card: 'Online Card',
        evc_plus: 'EVC Plus / Mobile Money',
      },
    },
    account: {
      title: 'Customer Account',
      subtitle: 'Manage your profile, favorite drinks, and real-time order history.',
      signInGoogle: 'Continue with Google',
      orEmail: 'Or use email and password',
      loginTab: 'Sign In',
      registerTab: 'Create Account',
      emailLabel: 'Email Address',
      passwordLabel: 'Password',
      nameLabel: 'Full Name',
      loginBtn: 'Sign In',
      registerBtn: 'Create Account',
      signOut: 'Sign Out',
      profileTab: 'Profile',
      ordersTab: 'Order History',
      favoritesTab: 'Favorites',
      saveProfile: 'Save Changes',
      profileSaved: 'Profile updated',
      languagePreference: 'Preferred Language',
      noOrders: 'You have not placed any orders yet.',
      noFavorites: 'Tap the heart on any drink or pastry to save it to your favorites.',
      trackOrderBtn: 'Track Live',
      unverifiedBanner: 'Your email is not verified yet. Verify your inbox to place orders.',
      resendVerification: 'Resend Verification Email',
      verificationSent: 'Verification email sent.',
    },
    admin: {
      title: 'COFFEE HOUSE Console',
      subtitle: 'Live catalog, pricing, order fulfillment, customer, and sales management.',
      restrictedTitle: 'Admin Access Required',
      restrictedDesc:
        'Sign in with an authorized administrator account to manage menu items, prices, orders, and customers.',
      overviewTab: 'Sales & Analytics',
      productsTab: 'Menu & Prices',
      ordersTab: 'Manage Orders',
      customersTab: 'Customers',
      setupTab: 'Setup & Rules',
      totalRevenue: 'Gross Revenue',
      totalOrders: 'Total Orders',
      avgOrderValue: 'Avg. Ticket',
      activeCustomers: 'Registered Guests',
      categoryBreakdown: 'Revenue by Category',
      recentOrders: 'Recent Orders',
      addProduct: 'Add Product',
      editProduct: 'Edit Product',
      syncSamples: 'Sync Sample Menu to Firestore',
      syncSuccess: 'Sample catalog synced to Firestore.',
      productNameEn: 'Product Name (English)',
      productNameSo: 'Product Name (Somali)',
      productDescEn: 'Description (English)',
      productDescSo: 'Description (Somali)',
      categoryLabel: 'Category',
      priceLabel: 'Price ($)',
      originalPriceLabel: 'Original Price ($ optional)',
      prepTimeLabel: 'Prep Time (min)',
      imageLabel: 'Product Image',
      uploadImage: 'Upload to Firebase Storage',
      uploading: 'Uploading...',
      saveProduct: 'Save Product',
      deleteProduct: 'Delete',
      cancel: 'Cancel',
      featuredFlag: 'Featured',
      popularFlag: 'Popular',
      offerFlag: 'Special Offer',
      availableFlag: 'Available',
      markPaid: 'Mark Paid',
      grantAdmin: 'Grant Admin',
      revokeAdmin: 'Revoke Admin',
    },
    footer: {
      tagline: 'Crafted specialty coffee, Somali spiced tea, and artisanal pastries.',
      hoursTitle: 'Roastery Hours',
      hoursText: 'Daily · 06:30 AM – 10:30 PM',
      locationTitle: 'Flagship Café',
      locationText: 'KM4 Boulevard · Specialty Roastery & Lounge',
      rights: '© 2026 COFFEE HOUSE. All rights reserved.',
    },
  },
  so: {
    brand: 'COFFEE HOUSE',
    promoBanner: 'Keenis bilaash ah dalabyada ka badan $25 · Isticmaal koodhka GOLD15 si aad u hesho 15% dhimis',
    authGate: {
      kicker: 'Gelitaanka Xubnaha & Macaamiisha',
      title: 'Ku Soo Dhawoow COFFEE HOUSE',
      subtitle:
        'Fadlan soo gal si aan kuugu kaydino magacaaga, cabitaannada aad jeceshahay, iyo la-socodka dalabyadaada tooska ah.',
      secureNote:
        'Waxaa ilaalinaya Firebase Authentication. Hal gujin kaga soo gal akoonkaaga Google.',
    },
    nav: {
      home: 'Bogga Hore',
      menu: 'Liiska',
      offers: 'Qiimo Dhimis',
      account: 'Akoonka',
      track: 'La Soco Dalabka',
      admin: 'Maamulka',
      cart: 'Dambiisha',
    },
    hero: {
      kicker: 'Dubista Qaxwaha & Maqaaxida Casriga ah',
      title: 'Qaxwe Tayadiisu Sareyso & Dhadhan Raaxo Leh',
      subtitle:
        'Digirta qaxwaha oo si gaar ah loo dubay, caano jilicsan, shaah xawaash leh oo Soomaali ah, iyo doolshooyin diirran.',
      exploreMenu: 'Eeg Liiska Oo Dhan',
      viewOffers: 'Qiimo Dhimista',
      searchPlaceholder: 'Raadi espresso, latte, shaah Soomaali, croissant...',
      roastStatLabel: 'Nooca Dubista',
      roastStatValue: 'Arabica Khaas ah',
      originStatLabel: 'Asalka Digirta',
      originStatValue: 'Itoobiya · Kolombiya',
      prepStatLabel: 'Waqtiga Diyaarinta',
      prepStatValue: '3–6 Daqiiqo',
    },
    home: {
      featuredTitle: 'Kuwa Ugu Wanaagsan',
      featuredSubtitle: 'Xulashada barista-ha ee si cusub loo diyaariyo markaad dalbato.',
      popularTitle: 'Cabitaannada Loogu Jecel Yahay',
      popularSubtitle: 'Cabitaannada maalin kasta loogu dalabka badan yahay.',
      offersTitle: 'Dalabyo Gaar Ah',
      offersSubtitle: 'Qiimo dhimis kooban iyo xulashooyin gaar ah.',
      seeFullMenu: 'Eeg Dhammaan Liiska',
      craftTitle: 'Koob Kasta Si Taxaddar Leh Loo Miisaamay',
      craftBody:
        'Laga bilaabo soo saarista espresso-ga ilaa doolshooyinka subaxdii, COFFEE HOUSE waxay kuu keenaysaa adeeg heer sare ah iyo dhadhan aan la ilaawi karin.',
      craftPoint1Title: 'Soo Saarista Saxda Ah',
      craftPoint1Desc: 'Cadaadis 9-bar ah oo heerkulkiisu yahay 93°C si loo helo kareem macaan.',
      craftPoint2Title: 'Dhaxalka Shaaha Xawaashka',
      craftPoint2Desc: 'Shaah Soomaali leh hayl, qorfe, iyo dhegayare oo cusub markasta.',
      craftPoint3Title: 'Dalabka Tooska Ah',
      craftPoint3Desc: 'La soco heerka dalabkaaga laga bilaabo diyaarinta ilaa keenista.',
    },
    menu: {
      title: 'Liiska Cabitaanka & Cuntada',
      subtitle: 'Ka dooro qaybaha kala duwan, arag qiimo dhimista, ama raadi cabitaanka aad jeceshahay.',
      searchPlaceholder: 'Raadi cabitaan, doolsho, ama dhadhan...',
      allCategories: 'Dhammaan',
      sortFeatured: 'Kuwa Hore',
      sortPriceAsc: 'Qiimaha: Yar ilaa Weyn',
      sortPriceDesc: 'Qiimaha: Weyn ilaa Yar',
      onlyOffers: 'Qiimo Dhimista Kaliya',
      noResults: 'Wax alaab ah lagama helin raadintaada.',
      clearFilters: 'Nadiifi Raadinta',
      addToCart: 'Ku Dar Dambiisha',
      added: 'Waa La Daray',
      unavailable: 'Wuu Dhammaaday',
      prepMinutes: 'daqiiqo',
    },
    categories: {
      espresso: 'Espresso',
      cappuccino: 'Cappuccino',
      latte: 'Latte',
      mocha: 'Mocha',
      'iced-coffee': 'Qaxwe Qabow',
      tea: 'Shaah',
      'snacks-desserts': 'Cunto Fudud & Macmacaan',
    },
    cart: {
      title: 'Dambiisha Dalabkaaga',
      emptyTitle: 'Dambiishaadu hadda way madhan tahay',
      emptyDesc: 'Ka dooro qaxwe ama macmacaan liiska si aad u bilowdo dalabkaaga.',
      browseMenu: 'Eeg Liiska',
      subtotal: 'Wadarta Hore',
      discount: 'Qiimo Dhimis',
      deliveryFee: 'Khidmadda Keenista',
      free: 'Bilaash',
      total: 'Wadarta Guud',
      promoPlaceholder: 'Koodhka dhimista (GOLD15)',
      applyPromo: 'Codso',
      promoApplied: 'Dhimista waa la daray',
      promoInvalid: 'Koodh khaldan (isku day GOLD15 ama SHAAH10)',
      proceedCheckout: 'U Gudub Bixinta',
      backToCart: 'Ku Noqo Dambiisha',
      checkoutTitle: 'Dhameystir Dalabkaaga',
      pickup: 'Ka Qaado Maqaaxida',
      delivery: 'Keenis Gurigaaga',
      fullName: 'Magaca Oo Buuxa',
      phone: 'Lambarka Telefoonka',
      address: 'Cinwaanka Keenista',
      notes: 'Fariin Barista-ha',
      notesPlaceholder: 'Kuleyl dheeraad ah, sonkor yar...',
      paymentMethod: 'Habka Lacag Bixinta',
      cashTitle: 'Lacag Kaash Ah',
      cashDesc: 'Bixi kaash marka aad qaadanayso ama laguu keeno.',
      cardTitle: 'Kaarka Bangiga (Online)',
      cardDesc: 'Bixin degdeg ah oo internetka ah (diyaar u ah isku xirka).',
      evcTitle: 'Lacagta Mobilka (EVC Plus / Zaad)',
      evcDesc: 'Si fudud ugu bixi jeebkaaga mobilka.',
      cardNumber: 'Lambarka Kaarka',
      cardExpiry: 'BB/SS',
      cardCvc: 'CVC',
      evcNumber: 'Lambarka Mobilka Lacagta',
      placeOrder: 'Xaqiiji & Dir Dalabka',
      placingOrder: 'Diraya Dalabka...',
      signInRequired: 'Soo gal si aad dalab u dirto',
      signInToOrder: 'Ku Soo Gal Google Si Aad U Dalbato',
      verifyEmailNotice: 'Fadlan xaqiiji iimaylkaaga ka hor intaadan dalab dirin.',
    },
    tracking: {
      title: 'La Socodka Dalabka Tooska Ah',
      subtitle: 'Xaaladda diyaarinta oo toos uga imaanaysa jikada maqaaxida.',
      orderNumber: 'Tixraaca Dalabka',
      placedAt: 'La Diray',
      estimatedReady: 'Waqtiga La Filayo',
      cancelOrder: 'Jooji Dalabka',
      cancelledNotice: 'Dalabkan waa la joojiyay.',
      orderItems: 'Alaabta La Dalbaday',
      paymentSummary: 'Faahfaahinta Bixinta',
      noOrderTitle: 'Ma jiro dalab la doortay',
      noOrderDesc: 'Dir dalab cusub ama ka dooro Taariikhda Dalabyada ee Akoonkaaga.',
      goToAccount: 'Eeg Taariikhda Dalabyada',
      statuses: {
        placed: 'Dalabka La Helay',
        preparing: 'Waa La Diyaarinayaa',
        ready: 'Diyaar U Ah Qaadasho',
        out_for_delivery: 'Waddada Ayuu Ku Jiraa',
        completed: 'Waa La Dhameystiray',
        cancelled: 'Waa La Joojiyay',
      },
      paymentMethods: {
        cash: 'Lacag Kaash Ah',
        online_card: 'Kaarka Online-ka',
        evc_plus: 'EVC Plus / Mobilka',
      },
    },
    account: {
      title: 'Akoonka Macmiilka',
      subtitle: 'Maamul xogtaada, cabitaannada aad jeceshahay, iyo taariikhda dalabyada.',
      signInGoogle: 'Ku Soo Gal Google',
      orEmail: 'Ama isticmaal iimayl iyo eray sir ah',
      loginTab: 'Soo Gal',
      registerTab: 'Samee Akoon',
      emailLabel: 'Cinwaanka Iimaylka',
      passwordLabel: 'Erayga Sirta ah',
      nameLabel: 'Magaca Oo Buuxa',
      loginBtn: 'Soo Gal',
      registerBtn: 'Samee Akoon',
      signOut: 'Ka Bax',
      profileTab: 'Xogtaada',
      ordersTab: 'Taariikhda Dalabyada',
      favoritesTab: 'Kuwa La Jecel Yahay',
      saveProfile: 'Keydi Isbeddelka',
      profileSaved: 'Xogta waa la keydiyay',
      languagePreference: 'Luqadda La Doorbiday',
      noOrders: 'Weli wax dalab ah ma aadan samayn.',
      noFavorites: 'Guji wadnaha si aad u kaydiso cabitaannada aad jeceshahay.',
      trackOrderBtn: 'La Soco',
      unverifiedBanner: 'Iimaylkaaga weli lama xaqiijin. Fadlan eeg sanduuqaaga iimaylka.',
      resendVerification: 'Dib U Dir Xaqiijinta',
      verificationSent: 'Fariinta xaqiijinta waa la diray.',
    },
    admin: {
      title: 'Maamulka COFFEE HOUSE',
      subtitle: 'Maamulka liiska, qiimaha, dalabyada, macaamiisha, iyo tirakoobka iibka.',
      restrictedTitle: 'Ogolaansho Maamul Ayaa Loo Baahan Yahay',
      restrictedDesc:
        'Ku soo gal akoon maamule ah oo la oggol yahay si aad u maamusho alaabta, qiimaha, iyo dalabyada.',
      overviewTab: 'Iibka & Tirakoobka',
      productsTab: 'Liiska & Qiimaha',
      ordersTab: 'Maamul Dalabyada',
      customersTab: 'Macaamiisha',
      setupTab: 'Habaynta & Amniga',
      totalRevenue: 'Dakhliga Guud',
      totalOrders: 'Wadarta Dalabyada',
      avgOrderValue: 'Celceliska Dalabka',
      activeCustomers: 'Macaamiisha Diiwaangashan',
      categoryBreakdown: 'Dakhliga Qaybaha',
      recentOrders: 'Dalabyadii Ugu Dambeeyay',
      addProduct: 'Ku Dar Alaab',
      editProduct: 'Wax Ka Beddel',
      syncSamples: 'Ku Keydi Liiska Tusaalaha Firestore',
      syncSuccess: 'Liiska tusaalaha waxaa lagu keydiyay Firestore.',
      productNameEn: 'Magaca Alaabta (Ingiriisi)',
      productNameSo: 'Magaca Alaabta (Soomaali)',
      productDescEn: 'Sharaxaadda (Ingiriisi)',
      productDescSo: 'Sharaxaadda (Soomaali)',
      categoryLabel: 'Qaybta',
      priceLabel: 'Qiimaha ($)',
      originalPriceLabel: 'Qiimihii Hore ($ ikhtiyaari)',
      prepTimeLabel: 'Waqtiga Diyaarinta (daqiiqo)',
      imageLabel: 'Sawirka Alaabta',
      uploadImage: 'Ku Shub Firebase Storage',
      uploading: 'Shubaya...',
      saveProduct: 'Keydi Alaabta',
      deleteProduct: 'Tirtir',
      cancel: 'Jooji',
      featuredFlag: 'La Soo Xulay',
      popularFlag: 'Caan Ah',
      offerFlag: 'Qiimo Dhimis',
      availableFlag: 'Diyaar Ah',
      markPaid: 'Calaamadee In La Bixiyay',
      grantAdmin: 'Sii Maamule',
      revokeAdmin: 'Ka Qaad Maamule',
    },
    footer: {
      tagline: 'Qaxwe tayo sare leh, shaah Soomaali xawaash leh, iyo macmacaan cusub.',
      hoursTitle: 'Saacadaha Shaqada',
      hoursText: 'Maalin Kasta · 06:30 AM – 10:30 PM',
      locationTitle: 'Xarunta Koowaad',
      locationText: 'Waddada KM4 · Xarunta Dubista & Nasashada',
      rights: '© 2026 COFFEE HOUSE. Xuquuqda oo dhan way dhowran tahay.',
    },
  },
};
