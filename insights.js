// Weather Overview: words and decision rules (tips, best times, rain outlook, health advice).
// Plain script: the page reads it as window.WO; tests load it in a sandbox.
(function (root) {
  const STR = {
    en: {
      language: 'Language', units: 'Switch temperature units', myLocation: 'My location', install: 'Install app',
      tabOne: 'One city', tabCompare: 'Compare', search: 'Search', addCity: 'Add city',
      searchPh: 'Search a city, e.g. Udupi', comparePh: 'Add a city, e.g. Durgapur, West Bengal',
      searchLabel: 'Search a city, pin code or lat,lon', compareLabel: 'Add a city to compare',
      popular: 'Popular cities', saved: 'Saved cities',
      getting: 'Getting the weather for {x}…', stale: 'Showing the last saved weather. The weather service is busy.',
      tryAgain: 'Try again', yourLocation: 'your location', findingLocation: 'Finding your location…',
      noGeo: 'Location is not available here', geoDenied: 'Location permission was denied. Search for a city instead.',
      greet_morning: 'Good morning', greet_afternoon: 'Good afternoon', greet_evening: 'Good evening', greet_night: 'Good evening',
      localTime: 'Local time', feelsLine: 'Feels like {f}. High {h}, low {l}.', updatedAt: 'Weather updated at {t}',
      share: 'Share', save: 'Save', savedBtn: 'Saved', savedToast: '{x} saved', removedToast: '{x} removed from saved',
      alertsBtn: 'Rain & AQI alerts', alertsOn: 'Alerts on',
      next24: 'Next 24 hours', next24Note: 'Bars show the chance of rain', now: 'Now',
      aqiTitle: 'Air quality', aqiNote: 'US AQI from PM2.5 and PM10', aqiNone: "There's no air quality reading for this place right now.",
      forecastTitle: '{n}-day forecast', forecastNote: 'Tap a day for its hours', today: 'Today',
      dayLine: '{c}. {mm} mm of rain expected. Sunrise {r}, sunset {s}.',
      details: 'Details', humidity: 'Humidity', wind: 'Wind', uv: 'UV index', rain: 'Rain', cloud: 'Cloud cover', visibility: 'Visibility', pressure: 'Pressure',
      dewPoint: 'Dew point {x}.', fromDir: 'From the {d}', gusts: ', gusts {x}', rainNote: 'Chance in the next 3 hours. {mm} mm today.',
      dry: 'Dry air', comfy: 'Comfortable', sticky: 'Humid and sticky',
      uv_low: 'Low', uv_mod: 'Moderate', uv_high: 'High', uv_vhigh: 'Very high', uv_ext: 'Extreme',
      cloud_most: 'Mostly covered', cloud_some: 'Some cloud', cloud_clear: 'Mostly clear',
      vis_poor: 'Poor', vis_red: 'Reduced', vis_clear: 'Clear view', p_low: 'Low', p_high: 'High', p_norm: 'Normal',
      aqi_0: 'Good', aqi_1: 'Moderate', aqi_2: 'Unhealthy for sensitive groups', aqi_3: 'Unhealthy', aqi_4: 'Very unhealthy', aqi_5: 'Hazardous',
      adv_0: 'Air is clean. A great time to be outside.',
      adv_1: 'Acceptable for most people. If you are unusually sensitive, ease off long outdoor exertion.',
      adv_2: 'Children, older adults and people with asthma should cut down long outdoor activity.',
      adv_3: 'Everyone may feel the effects. Keep time outdoors short and consider a mask.',
      adv_4: 'Health alert. Avoid outdoor activity, and wear an N95 mask if you go out.',
      adv_5: 'Emergency conditions. Stay indoors with windows closed.',
      healthTitle: 'Who should take care', g_kids: 'Children', g_elderly: 'Older adults', g_asthma: 'Asthma or heart conditions', g_exercise: 'Running and sport',
      h_ok: 'Fine to go out', h_care: 'Limit long outdoor time', h_avoid: 'Stay indoors if you can', h_mask: 'Short trips only, wear a mask',
      bestAir: 'Cleanest air today: around {t} (AQI {v}).',
      alertTitle: 'Weather alert', until: 'Until {x}', moreInfo: 'What to do',
      tip_rainNow: 'Rain likely right now. Carry an umbrella.', tip_rainAt: 'Rain likely around {t}. Carry an umbrella.',
      tip_rainMaybe: 'Small chance of rain later ({p}%). An umbrella in the bag won’t hurt.',
      tip_aqiBad: 'Air is unhealthy (AQI {v}). Wear a mask outdoors.', tip_aqiSens: 'Air is poor for sensitive people (AQI {v}). Go easy outdoors.',
      tip_uv: 'UV gets very high around midday. Use sunscreen and a cap.',
      tip_heat: 'Feels like {f}. Drink water and avoid the afternoon sun.', tip_cold: 'Feels like {f}. Carry a jacket.',
      tip_nice: 'No rain and clean air ahead. A good day to be outside.',
      sunTitle: 'Sun and moon', sunrise: 'Sunrise', sunset: 'Sunset', daylight: '{h} h {m} min of daylight',
      sunUp: 'Sunset in {x}', sunDown: 'Sunrise in {x}', moonrise: 'Moonrise {x}', moonset: 'Moonset {x}', moonLit: '{p}% lit',
      planTitle: 'Best time today', planNote: 'Pick what you want to do',
      act_walk: 'Walk or run', act_commute: 'Commute', act_laundry: 'Dry laundry', act_play: 'Outdoor play',
      planBest: 'Best: {a} to {b}', planNone: 'No good window in the next 24 hours. Try again tomorrow.',
      planWhy_walk: 'Low rain, cleaner air and comfortable temperature.', planWhy_commute: 'Driest stretch of the rush hours.',
      planWhy_laundry: 'Dry, sunny and breezy hours dry clothes fastest.', planWhy_play: 'Dry daylight hours without harsh heat or UV.',
      rainTitle: 'Rain outlook', monsoonTitle: 'Monsoon watch', rainWeek: '{mm} mm expected over {n} days, {d} rainy days.',
      rainNoneWeek: 'No real rain expected this week.',
      heavy: 'Heavy rain', vheavy: 'Very heavy rain', xheavy: 'Extremely heavy rain',
      floodHint: '{lvl} expected {day} ({mm} mm). Avoid low-lying roads and underpasses, and keep your phone charged.',
      shareCard: 'Share as image', shareMaking: 'Making your image…', linkCopied: 'Link copied',
      alertsAsk: 'Allow notifications to get rain and AQI alerts for {x}.', alertsSet: 'You’ll get rain and AQI alerts for {x}.',
      alertsBlocked: 'Notifications are blocked. Turn them on in your browser settings.', alertsNo: 'This browser can’t show notifications.',
      n_rain: 'Rain expected around {t} in {x} ({p}% chance). Carry an umbrella.', n_aqi: 'Air quality in {x} is {lbl} (AQI {v}). Wear a mask outdoors.',
      addTwo: 'Add 2 to 4 cities above, for example Durgapur, Bhopal and Udupi.', comparing: 'Comparing {n} cities…', maxCompare: 'You can compare up to 4 cities',
      remove: 'Remove {x}', open: 'Open {x}', sideBySide: 'Side by side', bestGreen: 'Best value in each row is in green',
      r_temp: 'Temperature', r_feels: 'Feels like', r_aqi: 'Air quality', r_hum: 'Humidity', r_rain3: 'Rain in next 3 hours', r_wind: 'Wind', r_uv: 'UV index', r_sun: 'Sunrise and sunset',
      noAqi: 'No reading', aqiShort: 'Air quality {v}, {l}', noAqiShort: 'No air quality reading',
      offline: "You're offline. Showing saved weather.", installed: 'Weather Overview is on your home screen',
      footer: 'Weather data by {a}. Free for everyone.',
      iosInstall: 'Install on your iPhone: tap Share, then “Add to Home Screen”.', dismiss: 'Close',
      dur_hm: '{h} h {m} min', dur_m: '{m} min',
      moon_new: 'New moon', moon_waxcres: 'Waxing crescent', moon_first: 'First quarter', moon_waxgib: 'Waxing gibbous',
      moon_full: 'Full moon', moon_wangib: 'Waning gibbous', moon_last: 'Last quarter', moon_wancres: 'Waning crescent',
    },
    hi: {
      language: 'भाषा', units: 'तापमान इकाई बदलें', myLocation: 'मेरी लोकेशन', install: 'ऐप इंस्टॉल करें',
      tabOne: 'एक शहर', tabCompare: 'तुलना', search: 'खोजें', addCity: 'शहर जोड़ें',
      searchPh: 'शहर खोजें, जैसे उडुपी', comparePh: 'शहर जोड़ें, जैसे दुर्गापुर, पश्चिम बंगाल',
      searchLabel: 'शहर, पिन कोड या lat,lon खोजें', compareLabel: 'तुलना के लिए शहर जोड़ें',
      popular: 'लोकप्रिय शहर', saved: 'सहेजे गए शहर',
      getting: '{x} का मौसम लाया जा रहा है…', stale: 'आख़िरी सहेजा गया मौसम दिखा रहे हैं। मौसम सेवा व्यस्त है।',
      tryAgain: 'फिर कोशिश करें', yourLocation: 'आपकी लोकेशन', findingLocation: 'आपकी लोकेशन ढूँढ रहे हैं…',
      noGeo: 'यहाँ लोकेशन उपलब्ध नहीं है', geoDenied: 'लोकेशन की अनुमति नहीं मिली। कोई शहर खोजें।',
      greet_morning: 'सुप्रभात', greet_afternoon: 'नमस्ते', greet_evening: 'शुभ संध्या', greet_night: 'शुभ संध्या',
      localTime: 'स्थानीय समय', feelsLine: 'महसूस {f}। अधिकतम {h}, न्यूनतम {l}।', updatedAt: 'मौसम {t} बजे अपडेट हुआ',
      share: 'शेयर करें', save: 'सहेजें', savedBtn: 'सहेजा गया', savedToast: '{x} सहेजा गया', removedToast: '{x} सहेजे गए शहरों से हटाया गया',
      alertsBtn: 'बारिश और AQI अलर्ट', alertsOn: 'अलर्ट चालू',
      next24: 'अगले 24 घंटे', next24Note: 'बार बारिश की संभावना दिखाते हैं', now: 'अभी',
      aqiTitle: 'हवा की गुणवत्ता', aqiNote: 'PM2.5 और PM10 से US AQI', aqiNone: 'इस जगह के लिए अभी हवा की गुणवत्ता की जानकारी नहीं है।',
      forecastTitle: '{n} दिन का पूर्वानुमान', forecastNote: 'घंटों के लिए किसी दिन पर टैप करें', today: 'आज',
      dayLine: '{c}। {mm} मिमी बारिश की उम्मीद। सूर्योदय {r}, सूर्यास्त {s}।',
      details: 'विवरण', humidity: 'नमी', wind: 'हवा', uv: 'UV इंडेक्स', rain: 'बारिश', cloud: 'बादल', visibility: 'दृश्यता', pressure: 'दबाव',
      dewPoint: 'ओस बिंदु {x}।', fromDir: '{d} दिशा से', gusts: ', झोंके {x}', rainNote: 'अगले 3 घंटों में संभावना। आज {mm} मिमी।',
      dry: 'सूखी हवा', comfy: 'आरामदायक', sticky: 'उमस भरा',
      uv_low: 'कम', uv_mod: 'मध्यम', uv_high: 'ज़्यादा', uv_vhigh: 'बहुत ज़्यादा', uv_ext: 'अत्यधिक',
      cloud_most: 'ज़्यादातर ढका', cloud_some: 'कुछ बादल', cloud_clear: 'ज़्यादातर साफ़',
      vis_poor: 'ख़राब', vis_red: 'कम', vis_clear: 'साफ़', p_low: 'कम', p_high: 'ज़्यादा', p_norm: 'सामान्य',
      aqi_0: 'अच्छी', aqi_1: 'मध्यम', aqi_2: 'संवेदनशील लोगों के लिए हानिकारक', aqi_3: 'हानिकारक', aqi_4: 'बहुत हानिकारक', aqi_5: 'ख़तरनाक',
      adv_0: 'हवा साफ़ है। बाहर जाने का बढ़िया समय।',
      adv_1: 'ज़्यादातर लोगों के लिए ठीक। अगर आप संवेदनशील हैं तो बाहर लंबी मेहनत कम करें।',
      adv_2: 'बच्चे, बुज़ुर्ग और अस्थमा वाले लोग बाहर लंबा समय कम करें।',
      adv_3: 'सभी पर असर हो सकता है। बाहर कम समय रहें और मास्क पहनें।',
      adv_4: 'स्वास्थ्य चेतावनी। बाहर जाने से बचें, जाएँ तो N95 मास्क पहनें।',
      adv_5: 'आपात स्थिति। घर के अंदर रहें और खिड़कियाँ बंद रखें।',
      healthTitle: 'किसे सावधान रहना चाहिए', g_kids: 'बच्चे', g_elderly: 'बुज़ुर्ग', g_asthma: 'अस्थमा या दिल के मरीज़', g_exercise: 'दौड़ और खेल',
      h_ok: 'बाहर जाना ठीक है', h_care: 'बाहर लंबा समय कम करें', h_avoid: 'हो सके तो घर में रहें', h_mask: 'सिर्फ़ छोटे काम, मास्क पहनें',
      bestAir: 'आज सबसे साफ़ हवा: लगभग {t} (AQI {v})।',
      alertTitle: 'मौसम चेतावनी', until: '{x} तक', moreInfo: 'क्या करें',
      tip_rainNow: 'अभी बारिश की संभावना है। छाता साथ रखें।', tip_rainAt: 'लगभग {t} बारिश की संभावना। छाता साथ रखें।',
      tip_rainMaybe: 'बाद में हल्की बारिश की संभावना ({p}%)। बैग में छाता रख लें।',
      tip_aqiBad: 'हवा हानिकारक है (AQI {v})। बाहर मास्क पहनें।', tip_aqiSens: 'संवेदनशील लोगों के लिए हवा ख़राब है (AQI {v})। बाहर संभलकर रहें।',
      tip_uv: 'दोपहर में UV बहुत ज़्यादा होगा। सनस्क्रीन और टोपी लगाएँ।',
      tip_heat: 'महसूस {f}। पानी पीते रहें और दोपहर की धूप से बचें।', tip_cold: 'महसूस {f}। जैकेट साथ रखें।',
      tip_nice: 'न बारिश, न प्रदूषण। बाहर जाने के लिए अच्छा दिन।',
      sunTitle: 'सूरज और चाँद', sunrise: 'सूर्योदय', sunset: 'सूर्यास्त', daylight: '{h} घंटे {m} मिनट दिन की रोशनी',
      sunUp: 'सूर्यास्त {x} में', sunDown: 'सूर्योदय {x} में', moonrise: 'चंद्रोदय {x}', moonset: 'चंद्रास्त {x}', moonLit: '{p}% रोशन',
      planTitle: 'आज का सबसे अच्छा समय', planNote: 'चुनें कि आप क्या करना चाहते हैं',
      act_walk: 'टहलना या दौड़ना', act_commute: 'आना-जाना', act_laundry: 'कपड़े सुखाना', act_play: 'बाहर खेलना',
      planBest: 'सबसे अच्छा: {a} से {b}', planNone: 'अगले 24 घंटों में कोई अच्छा समय नहीं। कल फिर देखें।',
      planWhy_walk: 'कम बारिश, साफ़ हवा और आरामदायक तापमान।', planWhy_commute: 'भीड़ के घंटों में सबसे सूखा समय।',
      planWhy_laundry: 'सूखे, धूप वाले और हवादार घंटों में कपड़े जल्दी सूखते हैं।', planWhy_play: 'तेज़ गर्मी और UV के बिना सूखे दिन के घंटे।',
      rainTitle: 'बारिश का अनुमान', monsoonTitle: 'मानसून निगरानी', rainWeek: '{n} दिनों में {mm} मिमी बारिश की उम्मीद, {d} बारिश वाले दिन।',
      rainNoneWeek: 'इस हफ़्ते ख़ास बारिश की उम्मीद नहीं।',
      heavy: 'भारी बारिश', vheavy: 'बहुत भारी बारिश', xheavy: 'अत्यधिक भारी बारिश',
      floodHint: '{day} {lvl} की उम्मीद ({mm} मिमी)। निचले इलाक़ों और अंडरपास से बचें, फ़ोन चार्ज रखें।',
      shareCard: 'तस्वीर के रूप में शेयर करें', shareMaking: 'आपकी तस्वीर बन रही है…', linkCopied: 'लिंक कॉपी हो गया',
      alertsAsk: '{x} के लिए बारिश और AQI अलर्ट पाने के लिए नोटिफ़िकेशन की अनुमति दें।', alertsSet: 'आपको {x} के लिए बारिश और AQI अलर्ट मिलेंगे।',
      alertsBlocked: 'नोटिफ़िकेशन बंद हैं। ब्राउज़र सेटिंग में इन्हें चालू करें।', alertsNo: 'यह ब्राउज़र नोटिफ़िकेशन नहीं दिखा सकता।',
      n_rain: '{x} में लगभग {t} बारिश की उम्मीद ({p}% संभावना)। छाता साथ रखें।', n_aqi: '{x} में हवा {lbl} है (AQI {v})। बाहर मास्क पहनें।',
      addTwo: 'ऊपर 2 से 4 शहर जोड़ें, जैसे दुर्गापुर, भोपाल और उडुपी।', comparing: '{n} शहरों की तुलना हो रही है…', maxCompare: 'आप ज़्यादा से ज़्यादा 4 शहरों की तुलना कर सकते हैं',
      remove: '{x} हटाएँ', open: '{x} खोलें', sideBySide: 'साथ-साथ', bestGreen: 'हर पंक्ति में सबसे अच्छा हरे रंग में है',
      r_temp: 'तापमान', r_feels: 'महसूस', r_aqi: 'हवा की गुणवत्ता', r_hum: 'नमी', r_rain3: 'अगले 3 घंटों में बारिश', r_wind: 'हवा', r_uv: 'UV इंडेक्स', r_sun: 'सूर्योदय और सूर्यास्त',
      noAqi: 'जानकारी नहीं', aqiShort: 'हवा की गुणवत्ता {v}, {l}', noAqiShort: 'हवा की गुणवत्ता की जानकारी नहीं',
      offline: 'आप ऑफ़लाइन हैं। सहेजा गया मौसम दिखा रहे हैं।', installed: 'Weather Overview आपकी होम स्क्रीन पर है',
      footer: 'मौसम डेटा {a} से। सबके लिए मुफ़्त।',
      iosInstall: 'iPhone पर इंस्टॉल करें: शेयर बटन दबाएँ, फिर “होम स्क्रीन पर जोड़ें” चुनें।', dismiss: 'बंद करें',
      dur_hm: '{h} घंटे {m} मिनट', dur_m: '{m} मिनट',
      moon_new: 'अमावस्या', moon_waxcres: 'शुक्ल पक्ष, बढ़ता चाँद', moon_first: 'शुक्ल अष्टमी', moon_waxgib: 'शुक्ल पक्ष, लगभग पूरा',
      moon_full: 'पूर्णिमा', moon_wangib: 'कृष्ण पक्ष, घटता चाँद', moon_last: 'कृष्ण अष्टमी', moon_wancres: 'कृष्ण पक्ष, पतला चाँद',
    },
  };

  // code: app language; api: WeatherAPI lang code (null = condition text stays English); file: translation file.
  const LANGS = [
    { code: 'en', name: 'English', locale: 'en-IN' },
    { code: 'hi', name: 'हिंदी', api: 'hi', locale: 'hi-IN', stop: '। ' },
    { code: 'bn', name: 'বাংলা', api: 'bn', locale: 'bn-IN', stop: '। ' },
    { code: 'mr', name: 'मराठी', api: 'mr', locale: 'mr-IN' },
    { code: 'ta', name: 'தமிழ்', api: 'ta', locale: 'ta-IN' },
    { code: 'te', name: 'తెలుగు', api: 'te', locale: 'te-IN' },
    { code: 'kn', name: 'ಕನ್ನಡ', api: null, locale: 'kn-IN' },
    { code: 'gu', name: 'ગુજરાતી', api: null, locale: 'gu-IN' },
    { code: 'ml', name: 'മലയാളം', api: null, locale: 'ml-IN' },
    { code: 'or', name: 'ଓଡ଼ିଆ', api: null, locale: 'or-IN', stop: '। ' },
    { code: 'bg', name: 'Български', api: 'bg', locale: 'bg-BG' },
    { code: 'zh_tw', name: '繁體中文', api: 'zh_tw', locale: 'zh-TW', stop: '。' },
    { code: 'zh_yue', name: '粵語', api: 'zh_yue', locale: 'zh-HK', file: 'zh_tw', stop: '。' },
    { code: 'zh_cmn', name: '普通话', api: 'zh_cmn', locale: 'zh-CN', file: 'zh', stop: '。' },
    { code: 'zh_wuu', name: '吴语（上海话）', api: 'zh_wuu', locale: 'zh-CN', file: 'zh', stop: '。' },
    { code: 'zh_hsn', name: '湘语', api: 'zh_hsn', locale: 'zh-CN', file: 'zh', stop: '。' },
    { code: 'cs', name: 'Čeština', api: 'cs', locale: 'cs-CZ' },
    { code: 'da', name: 'Dansk', api: 'da', locale: 'da-DK' },
    { code: 'nl', name: 'Nederlands', api: 'nl', locale: 'nl-NL' },
    { code: 'fi', name: 'Suomi', api: 'fi', locale: 'fi-FI' },
    { code: 'el', name: 'Ελληνικά', api: 'el', locale: 'el-GR' },
    { code: 'hu', name: 'Magyar', api: 'hu', locale: 'hu-HU' },
    { code: 'it', name: 'Italiano', api: 'it', locale: 'it-IT' },
    { code: 'jv', name: 'Basa Jawa', api: 'jv', locale: 'jv-ID' },
    { code: 'ko', name: '한국어', api: 'ko', locale: 'ko-KR' },
    { code: 'pl', name: 'Polski', api: 'pl', locale: 'pl-PL' },
    { code: 'ro', name: 'Română', api: 'ro', locale: 'ro-RO' },
    { code: 'sr', name: 'Српски', api: 'sr', locale: 'sr-RS' },
    { code: 'si', name: 'සිංහල', api: 'si', locale: 'si-LK' },
    { code: 'sk', name: 'Slovenčina', api: 'sk', locale: 'sk-SK' },
    { code: 'sv', name: 'Svenska', api: 'sv', locale: 'sv-SE' },
    { code: 'tr', name: 'Türkçe', api: 'tr', locale: 'tr-TR' },
    { code: 'uk', name: 'Українська', api: 'uk', locale: 'uk-UA' },
    { code: 'vi', name: 'Tiếng Việt', api: 'vi', locale: 'vi-VN' },
    { code: 'zu', name: 'isiZulu', api: 'zu', locale: 'zu-ZA' },
  ];
  const langInfo = (code) => LANGS.find((l) => l.code === code) || LANGS[0];

  // Load a language's words on demand (English and Hindi are built in). Works in the page and the service worker.
  async function load(code) {
    const L = langInfo(code), file = L.file || L.code;
    if (STR[L.code]) return true;
    if (STR[file]) { STR[L.code] = STR[file]; return true; }
    try {
      const res = await fetch('/i18n/' + file + '.json');
      if (!res.ok) return false;
      STR[file] = STR[L.code] = await res.json();
      return true;
    } catch { return false; }
  }

  const translator = (lang) => (key, p = {}) => {
    const s = (STR[lang] && STR[lang][key]) || STR.en[key] || key;
    return s.replace(/\{(\w+)\}/g, (_, k) => (p[k] == null ? '' : String(p[k])));
  };

  // AQI band 0..5 by US AQI value.
  const aqiIndex = (v) => (v <= 50 ? 0 : v <= 100 ? 1 : v <= 150 ? 2 : v <= 200 ? 3 : v <= 300 ? 4 : 5);

  const hourText = (hhmm, lang) => {
    const h = +String(hhmm).slice(0, 2);
    if (lang && lang !== 'en' && lang !== 'hi') {
      try { return new Intl.DateTimeFormat(langInfo(lang).locale, { hour: 'numeric', timeZone: 'UTC' }).format(Date.UTC(2026, 0, 1, h)); } catch { /* fall through to English */ }
    }
    if (lang === 'hi') return h === 0 ? 'रात 12' : h < 12 ? `सुबह ${h}` : h === 12 ? 'दोपहर 12' : h < 16 ? `दोपहर ${h - 12}` : h < 19 ? `शाम ${h - 12}` : `रात ${h - 12}`;
    return h === 0 ? '12 am' : h < 12 ? h + ' am' : h === 12 ? '12 pm' : (h - 12) + ' pm';
  };

  // Up to 3 short tips for the top of the page.
  function tips(d, t, lang) {
    const out = [], c = d.current, next = d.next24h || [];
    const soon = next.slice(0, 12);
    const wet = soon.findIndex((h) => h.rainChance >= 50);
    if (wet === 0) out.push({ icon: '☔', text: t('tip_rainNow') });
    else if (wet > 0) out.push({ icon: '☔', text: t('tip_rainAt', { t: hourText(soon[wet].time, lang) }) });
    else {
      const maybe = Math.max(0, ...soon.map((h) => h.rainChance || 0));
      if (maybe >= 30) out.push({ icon: '🌂', text: t('tip_rainMaybe', { p: maybe }) });
    }
    const aqi = c.aqi?.value;
    if (aqi > 150) out.push({ icon: '😷', text: t('tip_aqiBad', { v: aqi }) });
    else if (aqi > 100) out.push({ icon: '😷', text: t('tip_aqiSens', { v: aqi }) });
    const uvPeak = Math.max(0, ...soon.filter((h) => h.isDay).map((h) => h.uv || 0));
    if (uvPeak >= 8) out.push({ icon: '🧴', text: t('tip_uv') });
    if (c.feelsLike >= 40) out.push({ icon: '💧', text: t('tip_heat', { f: Math.round(c.feelsLike) + '°' }) });
    else if (c.feelsLike <= 10) out.push({ icon: '🧥', text: t('tip_cold', { f: Math.round(c.feelsLike) + '°' }) });
    if (!out.length) out.push({ icon: '🌤️', text: t('tip_nice') });
    return out.slice(0, 3);
  }

  // Health advice per group for an AQI value.
  function healthGroups(v) {
    const i = aqiIndex(v);
    const pick = (lim) => (i <= lim[0] ? 'h_ok' : i <= lim[1] ? 'h_care' : i <= lim[2] ? 'h_mask' : 'h_avoid');
    return [
      { key: 'g_kids', icon: '🧒', status: pick([1, 2, 3]), level: i },
      { key: 'g_elderly', icon: '🧓', status: pick([1, 2, 3]), level: i },
      { key: 'g_asthma', icon: '🫁', status: pick([0, 1, 2]), level: i },
      { key: 'g_exercise', icon: '🏃', status: pick([1, 1, 2]), level: i },
    ];
  }

  // Daylight hour in the next 24 with the lowest AQI.
  function bestAirHour(hours) {
    const day = (hours || []).filter((h) => h.isDay && h.aqiValue != null);
    if (!day.length) return null;
    return day.reduce((a, b) => (b.aqiValue < a.aqiValue ? b : a));
  }

  // Score each of the next 24 hours 0..100 for an activity, then find the best 2-hour window.
  const ACTIVITIES = ['walk', 'commute', 'laundry', 'play'];
  function hourScore(h, act) {
    const hr = +String(h.time).slice(0, 2);
    const allowed = {
      walk: hr >= 5 && hr <= 21, commute: (hr >= 7 && hr <= 11) || (hr >= 16 && hr <= 21),
      laundry: h.isDay && hr >= 8 && hr <= 17, play: h.isDay && hr >= 6 && hr <= 18,
    }[act];
    if (!allowed) return { allowed: false, score: 0 };
    const rain = h.rainChance || 0, aqi = h.aqiValue ?? 50, feels = h.feelsLike ?? h.temp, uv = h.uv || 0;
    let s = 100 - rain * (act === 'laundry' || act === 'commute' ? 1 : 0.8);
    if (act !== 'laundry') s -= Math.max(0, aqi - 50) * (act === 'commute' ? 0.1 : 0.25);
    if (act === 'walk' || act === 'play') s -= Math.max(0, feels - 30) * 4 + Math.max(0, 12 - feels) * 3 + Math.max(0, uv - 6) * 4;
    if (act === 'laundry') s -= Math.max(0, (h.humidity ?? 60) - 50) * 0.6 - Math.min(20, (h.windKph || 0)) * 0.5 - Math.min(8, uv) * 1.5;
    if ((h.precipMm || 0) > 0.5) s -= 25;
    return { allowed: true, score: Math.max(0, Math.min(100, Math.round(s))) };
  }
  function bestTimes(hours, act) {
    const scored = (hours || []).slice(0, 24).map((h) => ({ time: h.time, ...hourScore(h, act) }));
    let best = null;
    for (let i = 0; i < scored.length - 1; i++) {
      const a = scored[i], b = scored[i + 1];
      if (!a.allowed || !b.allowed) continue;
      const avg = (a.score + b.score) / 2;
      if (avg >= 45 && (!best || avg > best.score)) best = { start: a.time, end: String((+b.time.slice(0, 2) + 1) % 24).padStart(2, '0') + ':00', score: Math.round(avg), index: i };
    }
    return { hours: scored, best };
  }

  // Week rainfall with IMD heavy-rain levels (64.5 / 115.6 / 204.5 mm in 24 h).
  function rainOutlook(forecast, country, monthIndex) {
    const days = (forecast || []).map((f) => ({ date: f.date, mm: Number(f.totalPrecipMm) || 0, chance: f.rainChance || 0 }));
    const total = Math.round(days.reduce((s, d) => s + d.mm, 0) * 10) / 10;
    const rainyDays = days.filter((d) => d.mm >= 2.5).length;
    const levelOf = (mm) => (mm >= 204.5 ? 'xheavy' : mm >= 115.6 ? 'vheavy' : mm >= 64.5 ? 'heavy' : null);
    const worst = days.reduce((a, b) => (b.mm > a.mm ? b : a), days[0] || { mm: 0 });
    const heavy = worst && levelOf(worst.mm) ? { ...worst, level: levelOf(worst.mm) } : null;
    const monsoon = country === 'India' && monthIndex >= 5 && monthIndex <= 8;
    return { days, total, rainyDays, heavy, monsoon, show: total >= 5 || monsoon || !!heavy };
  }

  // "07:05 AM" -> minutes after midnight.
  const toMin = (s) => {
    const m = /^(\d{1,2}):(\d{2})\s*(AM|PM)$/i.exec(String(s || '').trim());
    if (!m) return null;
    let h = +m[1] % 12; if (/pm/i.test(m[3])) h += 12;
    return h * 60 + +m[2];
  };
  function sunInfo(sunrise, sunset, localTime) {
    const r = toMin(sunrise), s = toMin(sunset), now = +String(localTime).slice(11, 13) * 60 + +String(localTime).slice(14, 16);
    if (r == null || s == null || s <= r) return null;
    const frac = Math.max(0, Math.min(1, (now - r) / (s - r)));
    const up = now >= r && now <= s;
    const until = up ? s - now : (now < r ? r - now : 1440 - now + r);
    return { frac, up, daylight: s - r, until };
  }

  const api = { STR, LANGS, langInfo, load, translator, aqiIndex, hourText, tips, healthGroups, bestAirHour, ACTIVITIES, hourScore, bestTimes, rainOutlook, toMin, sunInfo };
  root.WO = api;
})(typeof window !== 'undefined' ? window : globalThis);
