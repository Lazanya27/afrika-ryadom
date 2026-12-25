/* Африка рядом — кликабельная карта Африки (только для главной)
   Границы стран: Natural Earth через пакет world-atlas.
   Чтобы добавить материалы о стране, допишите её в INFO по коду (см. RU). */

(function () {
  var svg = document.getElementById('africa');
  if (!svg) return;
  var wrap = document.getElementById('mapWrap');
  var status = document.getElementById('mapStatus');
  var tip = document.getElementById('mapTip');
  var nameEl = document.getElementById('mapName');
  var textEl = document.getElementById('mapText');

  /* Редакционная база тематических ориентиров: география, памятники и культурные инициативы.
     25.12.2026. Список не является перечнем безопасных или открытых маршрутов.
     Для тематических фильтров ключи примеров — единственный источник состава стран. */
  var THEME_EXAMPLES = {
    "beach": {
      "120": "Лимбе и Криби",
      "132": "Сал и Боа-Вишта",
      "174": "Гранд-Комор, пляж Мицамиули",
      "178": "Атлантическое побережье Пуэнт-Нуара",
      "180": "Атлантика в районе Моанды",
      "204": "Гвинейский залив, Гран-Попо",
      "226": "Биоко, побережье Малабо",
      "232": "Красное море и архипелаг Дахлак",
      "262": "Таджура и острова Муша",
      "266": "Пляжи Либревиля и Лоанго",
      "270": "Кололи и Коту",
      "288": "Бусуа и пляжи Аккры",
      "324": "Острова Лос у Конакри",
      "384": "Ассини и Гран-Басам",
      "404": "Диани, Ватаму и Ламу",
      "430": "Побережье Робертспорта",
      "434": "Средиземноморское побережье",
      "450": "Нуси-Бе и остров Сент-Мари",
      "478": "Атлантические пляжи Нуакшота",
      "480": "Флик-ан-Флак, Бель-Мар, Ле-Морн",
      "504": "Агадир, Эс-Сувейра и Атлантика",
      "508": "Базаруто, Тофу, Виланкулуш",
      "516": "Свакопмунд и побережье Намибии (холодный океан)",
      "566": "Побережье Лагоса, пляжи Лекки",
      "624": "Архипелаг Бижагош",
      "678": "Сан-Томе и остров Принсипи",
      "686": "Малый Берег и Сали",
      "690": "Маэ, Праслин, Ла-Диг",
      "694": "Пляжи полуострова Фритаун",
      "706": "Индийский океан, пляж Лидо",
      "710": "Кейптаун, Дурбан, Garden Route; Атлантический и Индийский океаны",
      "729": "Красное море, Порт-Судан",
      "768": "Побережье Ломе",
      "788": "Хаммамет, Джерба, Сусс",
      "818": "Красное море и Средиземноморье",
      "834": "Занзибар, Пемба и материковое побережье",
      "012": "Средиземноморское побережье, Типаза",
      "024": "Атлантика: полуостров Муссулу, Луанда"
    },
    "safari": {
      "108": "Национальные парки Рувубу и Русизи",
      "120": "Ваза",
      "140": "Дзанга-Санга",
      "148": "Закума",
      "178": "Одзала-Кокуа",
      "180": "Вирунга и Гарамба",
      "204": "Пенджари",
      "226": "Монте-Ален",
      "231": "Аваш и горы Бале",
      "266": "Лоанго",
      "270": "Заповедники Абуко и реки Гамбия (птицы и приматы)",
      "288": "Моле",
      "324": "Национальный парк Верхнего Нигера",
      "384": "Комоэ",
      "404": "Масаи-Мара, Амбосели, Цаво",
      "450": "Андасибе-Мантадия, наблюдение за лемурами",
      "454": "Ливонде и Маджете",
      "508": "Горонгоза и национальный парк Мапуту",
      "516": "Этоша",
      "562": "Национальный парк W",
      "566": "Янкари",
      "624": "Оранго, в том числе гиппопотамы",
      "646": "Акагера и Вулканический национальный парк",
      "686": "Ниоколо-Коба",
      "710": "Крюгер, Аддо, Пиланесберг",
      "716": "Хванге, Мана-Пулс",
      "728": "Бома и Бадингило",
      "748": "Хлане",
      "768": "Фазао-Мальфакасса",
      "800": "Королева Елизавета, Мерчисон-Фолс, Бвинди",
      "834": "Серенгети, Нгоронгоро, Руаха",
      "854": "Назинга",
      "894": "Южная Луангва, Кафуэ",
      "024": "Кисама и Иона",
      "072": "Чобе, дельта Окаванго"
    },
    "desert": {
      "148": "Сахара и Эннеди",
      "231": "Данакильская впадина",
      "232": "Данакильская пустыня",
      "262": "Пустынные ландшафты озера Ассаль и Гранд-Бара",
      "404": "Пустыня Чалби",
      "434": "Ливийская пустыня и Акакус",
      "466": "Сахара и северные пустынные районы",
      "478": "Сахара, Адрар",
      "504": "Сахара, Эрг-Шебби",
      "516": "Намиб и Калахари",
      "562": "Тенере и Сахара",
      "706": "Прибрежная пустыня Губан",
      "710": "Калахари и Рихтерсвелд",
      "729": "Нубийская пустыня",
      "788": "Сахара, Дуз и солончак Шотт-эль-Джерид",
      "818": "Белая и Чёрная пустыни, Сахара",
      "012": "Сахара, Эрг-Шеш и Ахаггар",
      "024": "Пустыня Намиб на юго-западе",
      "072": "Калахари"
    },
    "mountain": {
      "108": "Конго-Нильский водораздел, Кибира",
      "120": "Гора Камерун",
      "132": "Пику-ду-Фогу и Санту-Антан",
      "148": "Эннеди и Тибести",
      "174": "Вулкан Картала",
      "180": "Рувензори и горный массив Вирунга",
      "226": "Пико-Басиле на Биоко",
      "231": "Сыменские горы, Бале",
      "232": "Эритрейское нагорье",
      "262": "Горы Года и лес Дай",
      "288": "Гора Афаджа и холмы Акуапем",
      "324": "Фута-Джаллон и Нимба",
      "404": "Гора Кения, Абердэр",
      "426": "Драконовы горы и горные маршруты Малоти",
      "430": "Гора Нимба",
      "450": "Царатанана, Андрингитра и Исалу",
      "454": "Муландже и плато Зомба",
      "480": "Ле-Морн, Блэк-Ривер-Горджес",
      "504": "Высокий Атлас, Тубкаль",
      "508": "Гора Намули и горы Чиманимани",
      "516": "Брандберг, каньон Фиш-Ривер",
      "562": "Массив Аир",
      "646": "Вирунга, треккинг по Конго-Нильской тропе",
      "678": "Пику-де-Сан-Томе",
      "690": "Морн-Сейшелуа и тропы Маэ",
      "710": "Драконовы горы и Столовая гора",
      "716": "Восточное нагорье и Чиманимани",
      "729": "Горы Красного моря",
      "748": "Малолотжа и горы Мдзимба",
      "768": "Горы Атакора и Мон-Агу",
      "788": "Горы Крумирии и Джебель-Шамби",
      "800": "Рувензори и Элгон",
      "818": "Синайские горы",
      "834": "Килиманджаро, Меру и Удзунгва",
      "854": "Скальный массив Синду и холмы Банфоры",
      "012": "Атлас и Ахаггар",
      "024": "Серра-да-Леба и горы Тундавала"
    },
    "history": {
      "120": "Археология Шум-Лака",
      "148": "Наскальное искусство Эннеди",
      "231": "Аксум, Лалибэла, долина Аваша",
      "232": "Археологические памятники Кохайто и Адулес",
      "266": "Археология и наскальное искусство Лопе-Оканда",
      "270": "Каменные круги Сенегамбии",
      "288": "Археология культуры Кинтампо и средневекового Бего",
      "404": "Геди, Ламу, археология Кооби-Фора",
      "434": "Лептис-Магна, Сабрата, Акакус",
            "466": "Тимбукту и Дженне",
      "478": "Древние ксуры Уадан, Шингетти, Тишит и Уалата",
      "504": "Волюбилис, Фес, наскальные рисунки",
      "508": "Остров Мозамбик, средневековые торговые связи",
      "516": "Наскальные гравировки Твифелфонтейна",
      "562": "Исторический центр Агадеса, наскальное искусство Аира",
      "566": "Культура Нок, Ифе, Бенинское царство",
      "686": "Каменные круги Сенегамбии",
      "706": "Наскальная живопись Лаас-Гааль (Сомалиленд)",
      "710": "Колыбель человечества, Мапунгубве",
      "716": "Большой Зимбабве, Хами",
      "729": "Мероэ, Гебель-Баркал и Нубия",
      "788": "Карфаген, Дугга, Эль-Джем",
      "800": "Археологические находки и наскальное искусство Ньеро",
      "818": "Гиза, Луксор, Абу-Симбел",
      "834": "Олдувай, Килва-Кисивани, наскальное искусство Кондоа",
      "854": "Древняя железная металлургия ЮНЕСКО и Лоропени",
      "894": "Наскальное искусство и археология водопада Каламбо",
      "012": "Тассили-н-Адджер, Типаза, Тимгад",
      "024": "Наскальное искусство Тчитунду-Хулу",
      "072": "Наскальные рисунки Цодило"
    },
    "masks": {
      "120": "Маски и скульптура бамилеке, бамум и фанг",
      "140": "Деревянная скульптура и традиционные ремёсла",
      "178": "Маски и скульптура конго и теке",
      "180": "Маски куба, пенде, сонге и луба",
      "204": "Геледе, латунное литьё и аппликация Абомея",
      "231": "Церковная живопись, кресты, текстиль",
      "266": "Маски фанг, пуну и кота",
      "270": "Канкуранг, традиционное творчество мандинка",
      "288": "Аканские золотые гирьки, кенте, адинкра",
      "324": "Маски бага, в том числе нимба",
      "384": "Маски дан, бауле, сенуфо и заули",
      "404": "Бисерные украшения и резьба по дереву",
      "430": "Маски дан, кру и гребо",
      "450": "Резьба зафиманири, текстиль ламба",
      "454": "Маски и танцы гуле-вамкулу",
      "466": "Маски догонов, бамана, чивара",
      "504": "Амазигские ковры, украшения, керамика",
      "508": "Маски маконде, гуле-вамкулу",
      "516": "Ремесло и украшения гереро, химба и сан",
      "566": "Маски йоруба, игбо, эфик; бронзы Бенина",
      "624": "Маски и деревянная скульптура Бижагош",
      "686": "Канкуранг, текстиль и ремесло",
      "694": "Маски менде и сандэ",
      "710": "Бисерное искусство ндебеле и зулу",
      "716": "Традиционная скульптура и ремесло шона",
      "768": "Геледе и ремесленные традиции",
      "788": "Мозаика, керамика Седжнана, ткачество",
      "800": "Изготовление ткани из коры дерева",
      "818": "Традиционное ремесло: хиямия, керамика, ткачество",
      "834": "Резьба и маски маконде",
      "854": "Маски бва и мосси",
      "894": "Маски макиши, гуле-вамкулу",
      "024": "Маски чокве, скульптура и плетение",
      "072": "Плетение корзин и ремёсла сан"
    },
    "modern": {
      "120": "doual’art, Дуала",
      "180": "Биеннале Лубумбаши / PICHA",
      "204": "Fondation Zinsou",
      "231": "Addis Fine Art",
      "288": "Gallery 1957, Аккра",
      "384": "Galerie Cécile Fakhoury, Абиджан",
      "404": "Circle Art Gallery, Найроби",
      "450": "Fondation H, Антананариву",
      "466": "Bamako Encounters — фотографическая биеннале",
      "504": "MACAAL, Марракеш",
      "508": "Мапуту: галереи и Núcleo de Arte",
      "516": "National Art Gallery of Namibia, Виндхук",
      "566": "ART X Lagos, Nike Art Gallery",
      "646": "Inema Arts Center, Кигали",
      "686": "Dak’Art, галереи Дакара",
      "710": "Zeitz MOCAA, Norval Foundation",
      "716": "National Gallery of Zimbabwe",
      "788": "B7L9, Тунис",
      "800": "Afriart Gallery, Кампала",
      "818": "Современные галереи Каира, Art D’Égypte",
      "894": "Lechwe Trust Art Gallery, Лусака",
      "024": "Jahmek Contemporary Art, Луанда"
    },
    "fashion": {
      "231": "African Fashion Week / Hub of Africa Fashion Week, Аддис-Абеба",
      "288": "Accra Fashion Week",
      "404": "Nairobi Fashion Week",
      "504": "Marrakech Fashion Week",
      "508": "Mozambique Fashion Week, Мапуту",
      "566": "Lagos Fashion Week",
      "646": "Kigali Fashion Week",
      "686": "Dakar Fashion Week",
      "710": "SA Fashion Week / Week of Fashion",
      "818": "Egypt Fashion Week, Каир",
      "834": "Swahili Fashion Week, Дар-эс-Салам",
      "024": "Angola Fashion Week, Луанда"
    },
    "music": {
      "132": "Kriol Jazz Festival, Прая",
      "204": "Festival SICA, Котону",
      "231": "Addis Jazz Festival",
      "288": "Chale Wote (искусство и музыка) / AfroFuture",
      "384": "MASA, Абиджан (сценические искусства и музыка)",
      "404": "Blankets & Wine",
      "450": "Madajazzcar, Антананариву",
      "454": "Lake of Stars",
      "466": "Festival sur le Niger / Ségou’Art",
      "504": "Gnaoua, Essaouira; Visa For Music, Рабат",
      "508": "AZGO, Мапуту",
      "566": "Felabration, Лагос",
      "646": "Volkano Fest, Руанда",
      "686": "Saint-Louis Jazz",
      "710": "Cape Town International Jazz Festival",
      "748": "MTN Bushfire",
      "788": "Jazz à Carthage и Международный фестиваль Карфагена",
      "800": "Nyege Nyege",
      "818": "Cairo Jazz Festival",
      "834": "Sauti za Busara, Занзибар",
      "894": "Stanbic Music Festival, Лусака"
    }
  };

  /* Визы для обычного загранпаспорта РФ, краткосрочный туристический въезд. */
  var VISA_FREE = {
    "132": "до 60 дней; нужна предварительная регистрация EASE",
    "480": "60 дней, максимум 90 за 180 дней",
    "504": "90 дней",
    "508": "до 30 дней (туризм); предварительная электронная авторизация/регистрация не менее чем за 48 часов и сбор",
    "516": "90 дней за 180 дней",
    "690": "30 дней; требуется электронное разрешение на поездку до вылета",
    "710": "90 дней",
    "788": "90 дней",
    "072": "30 дней, максимум 90 за 180 дней",
    "024": "до 30 дней за поездку, максимум 90 дней в год (туризм)"
  };

  var VISA_FREE_SOURCE = {
    "132": "https://www.gov.cv/en/paises-isentos-de-visto-para-cabo-verde",
    "508": "https://www.kdmid.ru/docs/mozambique/information-about-the-country/",
    "690": "https://www.kdmid.ru/info-for-traveling-abroad/reference-information-for-traveling-abroad/list-of-countries-with-simplified-entry/"
  };

  var VISA_ON_ARRIVAL = {
    "174": {
      "text": "Туристическая виза в основных аэропортах и портах; проверь документы и сбор.",
      "source": "https://www.comorostourism.com/fr/preparersonvoyage/visa_et_formalites_d_entree"
    },
    "231": {
      "text": "В международном аэропорту Боле, Аддис-Абеба; электронная виза заранее рекомендована МИД РФ.",
      "source": "https://www.kdmid.ru/docs/ethiopia/information-about-the-country/"
    },
    "450": {
      "text": "В международном аэропорту; нужен обратный билет, сбор уточняй перед вылетом.",
      "source": "https://www.kdmid.ru/docs/madagascar/information-about-the-country/"
    },
    "646": {
      "text": "До 30 дней, в аэропорту Кигали и на сухопутной границе; возможна заявка онлайн.",
      "source": "https://www.migration.gov.rw/visa-on-arrival"
    },
    "694": {
      "text": "Туристическая виза по прибытии; национальный туристический совет включает граждан РФ в соответствующий перечень.",
      "source": "https://ntb.gov.sl/visa-on-arrival-to-sierra-leone/"
    },
    "716": {
      "text": "Виза в пункте въезда (категория B) либо электронная виза заранее.",
      "source": "https://zimmoscow.ru/visa"
    },
    "818": {
      "text": "Туристическая виза в аэропорту или электронная виза заранее; в Каире действует цифровое оформление по прибытии. Уточни условия аэропорта.",
      "source": "https://www.experienceegypt.eg/en/usefulinfo"
    },
    "834": {
      "text": "Туристическая виза в пункте въезда либо онлайн заранее.",
      "source": "https://www.kdmid.ru/docs/tanzania/information-about-the-country/"
    },
    "894": {
      "text": "Виза на границе или электронная виза заранее; требуется соблюдение условий въезда.",
      "source": "https://www.zambiaimmigration.gov.zm/nationals-who-require-visa/"
    }
  };

  var VISA_OTHER = {
    "108": {
      "text": "МИД РФ рекомендует получить визу заранее; возможность выдачи на границе россиянам не гарантирована.",
      "source": "https://www.kdmid.ru/docs/burundi/information-about-the-country/"
    },
    "262": {
      "text": "Требуется электронная виза до поездки; она заменяет прежнюю визу в пункте въезда.",
      "source": "https://www.evisa.gouv.dj/applicant-api/"
    },
    "270": {
      "text": "Источники расходятся о праве на безвизовый въезд; необходимо подтвердить условия в консульстве и авиакомпании до поездки.",
      "source": "https://gid.gov.gm/visa/"
    },
    "404": {
      "text": "До поездки требуется электронное разрешение eTA; это не виза по прилёту.",
      "source": "https://etakenya.go.ke/general-information"
    },
    "454": {
      "text": "Условия выдачи визы по прибытии для граждан РФ требуют уточнения; МИД РФ указывает предварительную eVisa.",
      "source": "https://www.kdmid.ru/docs/malawi/information-about-the-country/"
    },
    "478": {
      "text": "Требуется электронная виза до посадки на рейс.",
      "source": "https://www.eoinouakchott.gov.in/pdf/E-visa%20by%20Mauritania_0001_0002.pdf"
    },
    "624": {
      "text": "Визу следует оформить заранее; выдача визы на границе не гарантирована.",
      "source": "https://embaixadagbruss.ru/en/vistos"
    },
    "748": {
      "text": "Источники расходятся о праве на безвизовый въезд; уточни в консульстве до поездки.",
      "source": "https://www.gov.sz/index.php?id=315&view=article"
    }
  };

  var VISA_UPD = '25.12.2026';
  var VISA_SOURCE = 'https://www.kdmid.ru/info-for-traveling-abroad/reference-information-for-traveling-abroad/list-of-countries-with-simplified-entry/';
  /* Цвета и фильтры путешествия */
  var THEMES = [
    { id: 'direct',   name: 'Прямой рейс из России',  c: '#2EC4B6', ids: ['818','504','834','231','788','690'] },
    { id: 'visa-free', name: 'Без визы', c: '#A8D86E', ids: Object.keys(VISA_FREE) },
    { id: 'visa-arrival', name: 'Виза по прилёту', c: '#D5B0E8', ids: Object.keys(VISA_ON_ARRIVAL) },
    { id: 'safari',   name: 'Сафари',                 c: '#FFC81F', ids: Object.keys(THEME_EXAMPLES.safari) },
    { id: 'beach',    name: 'Пляжи и океан',          c: '#3FC1C9', ids: Object.keys(THEME_EXAMPLES.beach) },
    { id: 'desert',   name: 'Пустыня',                c: '#E8A86B', ids: Object.keys(THEME_EXAMPLES.desert) },
    { id: 'mountain', name: 'Горы и треккинг',        c: '#7DBE6A', ids: Object.keys(THEME_EXAMPLES.mountain) },
    { id: 'history',  name: 'Древняя история',        c: '#B8A2FF', ids: Object.keys(THEME_EXAMPLES.history) },
    { id: 'masks',    name: 'Маски и традиционное искусство', c: '#FF7A45', ids: Object.keys(THEME_EXAMPLES.masks) },
    { id: 'modern',   name: 'Современное искусство',  c: '#5B8CFF', ids: Object.keys(THEME_EXAMPLES.modern) },
    { id: 'fashion',  name: 'Неделя моды',            c: '#FF9ED2', ids: Object.keys(THEME_EXAMPLES.fashion) },
    { id: 'music',    name: 'Музыкальный фестиваль',  c: '#F4F1EA', ids: Object.keys(THEME_EXAMPLES.music) }
  ];
  var MULTI = '#C80B83';
  var selected = [], currentCountry = null, matchMode = 'any';
  try { var savedMap = JSON.parse(sessionStorage.getItem('ar_map_state') || '{}'); selected = (savedMap.themes || []).filter(function(id){return THEMES.some(function(t){return t.id===id;});}); currentCountry = savedMap.country || null; matchMode = savedMap.mode === 'all' ? 'all' : 'any'; } catch(e) {}
  function saveMap(){try{sessionStorage.setItem('ar_map_state',JSON.stringify({themes:selected,country:currentCountry,mode:matchMode}));}catch(e){}}
  function themesOf(id) { return THEMES.filter(function (t) { return t.ids.indexOf(id) > -1; }); }

  var linkEl = document.getElementById('mapLink');
  var DEF = { name: nameEl.textContent, text: textEl.textContent, cta: linkEl.textContent, link: linkEl.getAttribute('href') };

  /* Страны Африки: код ISO → название по-русски */
  var RU = {
    '012': 'Алжир', '024': 'Ангола', '204': 'Бенин', '072': 'Ботсвана', '854': 'Буркина-Фасо',
    '108': 'Бурунди', '120': 'Камерун', '132': 'Кабо-Верде', '140': 'ЦАР', '148': 'Чад',
    '174': 'Коморы', '178': 'Республика Конго', '180': 'ДР Конго', '384': 'Кот-д’Ивуар',
    '262': 'Джибути', '818': 'Египет', '226': 'Экваториальная Гвинея', '232': 'Эритрея',
    '748': 'Эсватини', '231': 'Эфиопия', '266': 'Габон', '270': 'Гамбия', '288': 'Гана',
    '324': 'Гвинея', '624': 'Гвинея-Бисау', '404': 'Кения', '426': 'Лесото', '430': 'Либерия',
    '434': 'Ливия', '450': 'Мадагаскар', '454': 'Малави', '466': 'Мали', '478': 'Мавритания',
    '480': 'Маврикий', '504': 'Марокко', '508': 'Мозамбик', '516': 'Намибия', '562': 'Нигер',
    '566': 'Нигерия', '646': 'Руанда', '678': 'Сан-Томе и Принсипи', '686': 'Сенегал',
    '690': 'Сейшелы', '694': 'Сьерра-Леоне', '706': 'Сомали', '710': 'ЮАР', '728': 'Южный Судан',
    '729': 'Судан', '834': 'Танзания', '768': 'Того', '788': 'Тунис', '800': 'Уганда',
    '732': 'Западная Сахара', '894': 'Замбия', '716': 'Зимбабве'
  };

  /* Страны, о которых уже есть материалы (подсвечены охрой). Тексты и ссылки — заготовки, поменяйте на свои */
  var INFO = {
    '818': { text: 'Не только пирамиды: музеи Каира, маршруты и местная кухня.', link: 'shop.html#guide-eg', cta: 'Хочу гайд по Египту' }
  };

  /* Прямые рейсы из России: откуда летят и кто летает. Данные Минтранса и перевозчиков на декабрь 2026 — проверяй перед поездкой */
  var FLIGHTS = {
    '818': 'Москва, Санкт-Петербург, Екатеринбург, Казань, Уфа, Пермь, Калининград, Минеральные Воды, Краснодар и другие города — в Хургаду и Шарм-эль-Шейх',
    '504': 'Москва (Домодедово) и Санкт-Петербург — Касабланка, Royal Air Maroc',
    '834': 'Москва (Внуково) — Занзибар и Дар-эс-Салам, Air Tanzania, 3 раза в неделю',
    '231': 'Москва (Домодедово) — Аддис-Абеба, Ethiopian Airlines, 6 раз в неделю',
    '788': 'Москва — рейсы тунисских авиакомпаний, расписание зависит от сезона',
    '690': 'Москва — Маэ, «Аэрофлот»'
  };
  var FLIGHTS_UPD = 'декабрь 2026';

  var SOON = {
    text: 'Гайд по этой стране пока готовится. Можно подготовить запрос о том, что тебе интересно.',
    link: '#news', cta: 'Хочу гайд'
  };
  /* Страны без гайда → окно «Запрос гайда» (js/main.js, window.arRequest) */
  linkEl.addEventListener('click', function (e) {
    var w = linkEl.dataset.wish; if (!w) return;
    e.preventDefault();
    if (window.arRequest) window.arRequest.open({ countries: [w], kind: 'travel' });
  });
  document.addEventListener('ar:requested', function (e) {
    var w = linkEl.dataset.wish;
    if (w && e.detail.countries.indexOf(w) > -1) linkEl.textContent = '✓ Запрос отправлен: ' + w;
  });

  var chips = document.getElementById('mapChips');
  var countEl = document.getElementById('mapCount');
  var resetBtn = document.getElementById('mapReset');
  var mobileMap = window.matchMedia('(max-width: 859px)');
  var countryJump = document.getElementById('mapCountryJump');
  var countryJumpName = '';
  var listPage = 0;
  var modeSelect=document.getElementById('mapMatchMode');
  if(modeSelect){modeSelect.value=matchMode;modeSelect.addEventListener('change',function(){matchMode=modeSelect.value==='all'?'all':'any';listPage=0;applyFilter();});}
  function pageSize(){return window.innerHeight < 620 ? 4 : 6;}
  function renderReset(){ resetBtn.disabled = !selected.length && currentCountry === null; }
  function renderCountryJump(){
    renderReset();
    if(!countryJump) return;
    countryJump.hidden = !mobileMap.matches || !countryJumpName;
    if(countryJumpName) countryJump.querySelector('.map-country-jump__name').textContent = countryJumpName + ' — подробнее';
  }
  if(countryJump) countryJump.addEventListener('click', function(){
    if(!mobileMap.matches || !countryJumpName) return;
    var card = document.getElementById('mapCard');
    if(!card) return;
    nameEl.setAttribute('tabindex','-1');
    nameEl.focus({preventScroll:true});
    card.scrollIntoView({block:'start',behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
  });
  function mapHint(){ return 'Выбери интересы или нажми на страну на карте'; }
  function renderCount(){
    var n = matchedIds().filter(function(id){return RU[id];}).length;
    countEl.textContent = selected.length ? (n % 10 === 1 && n % 100 !== 11 ? 'Подходит ' : 'Подходят ') + n + ' ' + word(n) : (!mobileMap.matches && currentCountry ? 'Выбрана страна: ' + RU[currentCountry] : 'Выбери интересы');
  }
  function renderBack(){
    var back = document.getElementById('mapBack');
    if (!back || currentCountry === null) return;
    var n = matchedIds().length;
    back.textContent = mobileMap.matches ? '← Ко всем ' + n + ' ' + (n % 10 === 1 && n % 100 !== 11 ? 'стране' : 'странам') : (selected.length ? '← Ко всем результатам' : '× Закрыть карточку');
    back.hidden = mobileMap.matches && !selected.length;
  }
  function resultHeading(n){
    return !selected.length ? mapHint() : n ? (mobileMap.matches ? 'Тебе ' + (n % 10 === 1 && n % 100 !== 11 ? 'подходит ' : 'подходят ') + n + '\u00a0' + word(n) : 'Выбери страну') : 'Таких стран пока нет';
  }
  function updateMapViewport(){ renderCount(); renderCountryJump(); renderBack(); if(currentCountry === null){ nameEl.textContent = resultHeading(matchedIds().filter(function(id){return RU[id];}).length); renderList(); } }
  window.addEventListener('resize',function(){if(!mobileMap.matches && currentCountry===null)renderList();});
  if(mobileMap.addEventListener) mobileMap.addEventListener('change', updateMapViewport); else mobileMap.addListener(updateMapViewport);
  var legend = document.getElementById('mapLegend');
  THEMES.forEach(function (t) {
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'map-chip'; b.setAttribute('aria-pressed', 'false'); b.dataset.theme = t.id;
    b.style.setProperty('--c', t.c);
    b.innerHTML = '<i aria-hidden="true"></i>';
    b.appendChild(document.createTextNode(t.name));
    chips.appendChild(b);
  });
  function word(n) { var a = n % 10, b = n % 100; return a === 1 && b !== 11 ? 'страна' : a >= 2 && a <= 4 && (b < 12 || b > 14) ? 'страны' : 'стран'; }
  /* Список подходящих стран под заголовком «Вам подходят N стран» */
  function selectedThemes(){ return THEMES.filter(function(t){return selected.indexOf(t.id)>-1;}); }
  function matches(id,sel){
    return !!sel.length && (matchMode === 'all' ? sel.every(function(t){return t.ids.indexOf(id)>-1;}) : sel.some(function(t){return t.ids.indexOf(id)>-1;}));
  }
  function matchedIds() {
    var sel=selectedThemes();
    return Object.keys(RU).filter(function(id){return id !== '732' && matches(id,sel);});
  }
  function listBox() {
    var box = document.getElementById('mapList');
    if (!box) { box = document.createElement('ul'); box.id = 'mapList'; box.className = 'map-list'; nameEl.parentNode.insertBefore(box, nameEl.nextSibling); }
    return box;
  }
  function pageNav(){
    var nav=document.getElementById('mapPageNav');
    if(!nav){
      nav=document.createElement('div'); nav.id='mapPageNav'; nav.className='map-page-nav';
      nav.innerHTML='<button type="button" aria-label="Предыдущие страны">‹ Назад</button><span aria-live="polite"></span><button type="button" aria-label="Следующие страны">Далее ›</button>';
      nav.firstElementChild.addEventListener('click',function(){if(listPage>0){listPage--;renderList();}});
      nav.lastElementChild.addEventListener('click',function(){listPage++;renderList();});
      listBox().after(nav);
    }
    return nav;
  }
  function renderList() {
    var box = listBox(); box.innerHTML = '';
    var nav=pageNav(); nav.hidden=true;
    var back = document.getElementById('mapBack'); if (back) back.hidden = true;
    if (!selected.length) { box.hidden = true; return; }
    var ids = matchedIds().filter(function (id) { return RU[id]; })
      .sort(function (a, b) { return RU[a].localeCompare(RU[b], 'ru'); });
    var allCount=ids.length;
    if(!mobileMap.matches){
      var size=pageSize(), pages=Math.max(1,Math.ceil(allCount/size));
      listPage=Math.min(listPage,pages-1);
      nav.hidden=pages<=1;
      nav.firstElementChild.disabled=listPage===0;
      nav.lastElementChild.disabled=listPage>=pages-1;
      nav.querySelector('span').textContent=(listPage+1)+' / '+pages;
      ids=ids.slice(listPage*size,(listPage+1)*size);
    }
    ids.forEach(function (id) {
      var hit = THEMES.filter(function (t) { return selected.indexOf(t.id) > -1 && t.ids.indexOf(id) > -1; });
      var li = document.createElement('li'), b = document.createElement('button');
      b.type = 'button'; b.dataset.id = id;
      b.style.setProperty('--c', hit.length > 1 ? MULTI : hit[0].c);
      b.innerHTML = '<i aria-hidden="true"></i>'; b.appendChild(document.createTextNode(RU[id]));
      li.appendChild(b); box.appendChild(li);
    });
    box.hidden = !ids.length;
  }
  /* клик по стране в списке — показываем страну, темы не сбрасываем */
  document.addEventListener('click', function (e) {
    var b = e.target.closest('#mapList button'); if (!b) return;
    showCountry(b.dataset.id, RU[b.dataset.id], true);
  });
  /* Карточка страны: название, чем известна (темы), описание и кнопка */
  function showCountry(id, name, fromList) {
    currentCountry = id; saveMap();
    if (window.__mapMark) window.__mapMark(id);
    var info = INFO[id] || SOON;
    var th = themesOf(id);
    nameEl.textContent = name; nameEl.classList.remove('is-hint');
    countryJumpName = name; renderCountryJump(); renderCount();
    listBox().hidden = true; pageNav().hidden=true;
    var thematic = th.filter(function(t){return THEME_EXAMPLES[t.id] && THEME_EXAMPLES[t.id][id];});
    var chosen = thematic.filter(function(t){return selected.indexOf(t.id)>-1;});
    var examples = (chosen.length ? chosen : thematic.slice(0,3)).map(function(t){return t.name+': '+THEME_EXAMPLES[t.id][id];});
    textEl.textContent = (INFO[id] ? INFO[id].text + (examples.length ? ' ' : '') : '') + (examples.length ? examples.join(' · ') : info.text);
    if(id==='732') textEl.textContent='Территория с оспариваемым статусом; не включена в число 54 государств.';
    linkEl.hidden = false;
    linkEl.setAttribute('href', info.link);
    if (INFO[id]) { delete linkEl.dataset.wish; linkEl.textContent = info.cta; }
    else {
      linkEl.dataset.wish = name;
      var asked = window.arRequest && window.arRequest.has(name);
      linkEl.textContent = asked ? '✓ Запрос отправлен: ' + name : 'Хочу гайд: ' + name;
    }
    var box = document.getElementById('mapThemes');
    if (!box) { box = document.createElement('div'); box.id = 'mapThemes'; box.className = 'map-themes'; nameEl.parentNode.insertBefore(box, textEl); }
    box.innerHTML = th.length ? '<b class="map-themes__lbl">Темы и условия въезда:</b>' : '';
    th.forEach(function (t) {
      var s = document.createElement('span'); s.style.setProperty('--c', t.c); if(THEME_EXAMPLES[t.id])s.title=THEME_EXAMPLES[t.id][id]||'';
      var i = document.createElement('i'); s.appendChild(i); s.appendChild(document.createTextNode(t.name)); box.appendChild(s);
    });
    box.hidden = !th.length;
    var fl = document.getElementById('mapFlight');
    if (!fl) { fl = document.createElement('p'); fl.id = 'mapFlight'; fl.className = 'map-flight'; nameEl.parentNode.insertBefore(fl, textEl); }
    fl.textContent = '';
    var b1 = document.createElement('b');
    b1.textContent = FLIGHTS[id] ? '✈ Прямые рейсы из России' : '✈ Прямых рейсов из России нет';
    fl.appendChild(b1);
    fl.appendChild(document.createTextNode(FLIGHTS[id] ? FLIGHTS[id] + ' · данные на ' + FLIGHTS_UPD : 'Только с пересадкой, например через Стамбул, Дубай или Аддис-Абебу'));
    fl.classList.toggle('is-direct', !!FLIGHTS[id]);
    var v = VISA_FREE[id] ? {text:'Без визы для граждан РФ: '+VISA_FREE[id],source:VISA_FREE_SOURCE[id]||VISA_SOURCE} :
      VISA_ON_ARRIVAL[id] ? {text:'Виза по прилёту для граждан РФ: '+VISA_ON_ARRIVAL[id].text,source:VISA_ON_ARRIVAL[id].source} :
      VISA_OTHER[id] ? VISA_OTHER[id] : null;
    fl.appendChild(document.createElement('br'));
    var visa=document.createElement('strong');
    visa.textContent=v ? v.text : 'Условия въезда для граждан РФ требуют отдельной проверки.';
    fl.appendChild(visa);
    if(v){fl.appendChild(document.createTextNode(' · Проверено '+VISA_UPD+'. '));var src=document.createElement('a');src.href=v.source;src.target='_blank';src.rel='noopener';src.textContent='Источник';src.style.color='inherit';fl.appendChild(src);}
    fl.appendChild(document.createTextNode(' Уточни требования до бронирования и выезда.'));
    fl.hidden = false;
    var card=document.getElementById('mapCard'), more=document.getElementById('mapMore');
    if(!more){
      more=document.createElement('button');more.type='button';more.id='mapMore';more.className='map-more';
      more.addEventListener('click',function(){
        var opened=card.classList.toggle('is-flight');
        more.textContent=opened?'← О стране':'Рейсы и виза ›';
        more.setAttribute('aria-expanded',String(opened));
      });
      more.setAttribute('aria-controls','mapFlight');card.appendChild(more);
    }
    card.classList.remove('is-flight');more.hidden=false;more.textContent='Рейсы и виза ›';more.setAttribute('aria-expanded','false');
    var back = document.getElementById('mapBack');
    if (!back) {
      back = document.createElement('button'); back.type = 'button'; back.id = 'mapBack'; back.className = 'map-back';
      back.addEventListener('click', function () { applyFilter(); });
      nameEl.parentNode.insertBefore(back, nameEl);
    }
    renderBack();
  }

  function applyFilter() {
    currentCountry = null; saveMap();
    countryJumpName = ''; renderCountryJump();
    chips.querySelectorAll('.map-chip').forEach(function (b) { b.setAttribute('aria-pressed', selected.indexOf(b.dataset.theme) > -1 ? 'true' : 'false'); });
    if (window.__mapApply) window.__mapApply();
    var n = matchedIds().filter(function(id){return RU[id];}).length;
    /* Результаты карты и списка считаются одной функцией. */
    renderCount();
    /* заголовок карточки справа: «Вам подходят N стран» вместо «54 страны» */
    if (window.__mapDeselect) window.__mapDeselect();
    nameEl.classList.toggle('is-hint', !selected.length);
    nameEl.textContent = resultHeading(n);
    textEl.textContent = ''; /* в карточке только заголовок; текст появляется у выбранной страны */
    linkEl.hidden = true; /* кнопка появляется только у выбранной страны */
    var tb = document.getElementById('mapThemes'); if (tb) tb.hidden = true;
    var fb = document.getElementById('mapFlight'); if (fb) fb.hidden = true;
    var more=document.getElementById('mapMore');if(more)more.hidden=true;
    document.getElementById('mapCard').classList.remove('is-flight');
    renderList();
    var sel = THEMES.filter(function (t) { return selected.indexOf(t.id) > -1; });
    legend.innerHTML = ''; legend.classList.toggle('is-multi',sel.length>1);
    var items = sel.length
      ? sel.map(function (t) { return [t.c, t.name]; }).concat(sel.length > 1 ? [[MULTI, 'Несколько тем сразу']] : [])
      : [['var(--ochre)', 'Гайд готовится'], ['var(--land)', 'Скоро']];
    items.forEach(function (it) {
      var s = document.createElement('span'), i = document.createElement('i');
      i.style.background = it[0]; s.appendChild(i); s.appendChild(document.createTextNode(it[1])); legend.appendChild(s);
    });
  }
  chips.addEventListener('click', function (e) {
    var b = e.target.closest('.map-chip'); if (!b) return;
    var id = b.dataset.theme, k = selected.indexOf(id);
    if (k > -1) selected.splice(k, 1); else selected.push(id);
    listPage=0; applyFilter();
  });
  resetBtn.addEventListener('click', function () { selected = []; listPage=0; applyFilter(); if(mobileMap.matches) hideTip(); });
  var restoreCountry = currentCountry;
  applyFilter();
  if (restoreCountry && RU[restoreCountry]) showCountry(restoreCountry, RU[restoreCountry], true);

  function fail() { status.textContent = 'Карта не загрузилась. Обнови страницу.'; }

  if (!window.d3 || !d3.geoPath || !window.topojson) { fail(); return; }

  fetch('https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json')
    .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then(draw)
    .catch(fail);

  function featureId(f){return f.properties && f.properties.name === 'Somaliland' ? '706' : String(f.id||'');}
  function nameOf(f) { return f.properties && f.properties.name === 'Somaliland' ? 'Сомалиленд' : RU[featureId(f)] || null; }
  /* Natural Earth 110m не содержит геометрию части малых островных стран.
     Точки в приблизительных центрах островов — условные обозначения, не границы. */
  var ISLANDS={'132':[-23.62,15.10],'174':[43.33,-11.72],'480':[57.55,-20.28],'678':[6.61,0.27],'690':[55.45,-4.62]};

  function draw(topo) {
    var all = topojson.feature(topo, topo.objects.countries).features;
    var africa=all.filter(function(f){return nameOf(f)&&!ISLANDS[featureId(f)];});
    Object.keys(ISLANDS).forEach(function(id){africa.push({type:'Feature',id:id,properties:{name:RU[id],island:true},geometry:{type:'Point',coordinates:ISLANDS[id]}});});
    var projection = d3.geoMercator().fitExtent([[8, 8], [592, 632]], { type: 'FeatureCollection', features: africa });
    var path = d3.geoPath(projection).pointRadius(10);
    var NS = 'http://www.w3.org/2000/svg';
    var active = [];
    var els = [];

    africa.forEach(function (f) {
      var name = nameOf(f), id=featureId(f);
      var el = document.createElementNS(NS, 'path');
      el.setAttribute('d', path(f));
      el.setAttribute('class', 'country' + (INFO[id] ? ' has-info' : '') + (f.properties && f.properties.island ? ' country--island' : ''));
      el.setAttribute('tabindex', '0');
      el.setAttribute('role', 'button');
      el.setAttribute('aria-label', name);

      el.addEventListener('pointermove', function (e) { showTip(tipText(id, name), e); });
      el.addEventListener('pointerleave', hideTip);
      el.addEventListener('pointerup', function (e) { if (e.pointerType !== 'mouse') setTimeout(hideTip, 900); });
      el.addEventListener('focus', function () {
        var b = el.getBBox(), box = svg.getBoundingClientRect(), k = box.width / 600;
        placeTip(tipText(id, name), (b.x + b.width / 2) * k, b.y * k);
      });
      el.addEventListener('blur', hideTip);
      el.addEventListener('click', function () { select(el, id, RU[id]||name); });
      el.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); select(el, id, RU[id]||name); }
      });
      el._id = id; el._name = name;
      els.push(el);
      svg.appendChild(el);
    });
    status.hidden = true;

    function select(el, id, name) { showCountry(id, name, false); if(!mobileMap.matches) hideTip(); }
    /* подсветить выбранную страну на карте */
    window.__mapMark = function (id) {
      active.forEach(function(el){el.classList.remove('is-active');}); active=[];
      els.forEach(function(el){if(el._id===id){active.push(el);el.classList.add('is-active');}});
    };

    window.__mapDeselect = function(){active.forEach(function(el){el.classList.remove('is-active');});active=[];};
    window.__mapApply = function () {
      var sel = THEMES.filter(function (t) { return selected.indexOf(t.id) > -1; });
      svg.parentNode.classList.toggle('is-filtering', sel.length > 0);
      var n = matchedIds().length;
      els.forEach(function (el) {
        var hit = sel.filter(function (t) { return t.ids.indexOf(el._id) > -1; });
        var ok=el._id!=='732'&&matches(el._id,sel);
        el.classList.toggle('is-match',ok);
        if(ok) el.style.setProperty('--c',hit.length>1?MULTI:hit[0].c);
        else el.style.removeProperty('--c');
        el.setAttribute('aria-label',el._name+(ok?': '+hit.map(function(t){return t.name;}).join(', '):''));
      });
      return n;
    };
    var restore = currentCountry;
    applyFilter();
    if (restore && RU[restore]) showCountry(restore, RU[restore], true);
  }

  function tipText(id, name) {
    var hit = THEMES.filter(function (t) { return selected.indexOf(t.id) > -1 && t.ids.indexOf(id) > -1; });
    return matches(id,selectedThemes()) && hit.length ? name + ' — ' + hit.map(function (t) { return t.name.charAt(0).toLowerCase() + t.name.slice(1); }).join(', ') : name;
  }
  function showTip(name, e) {
    var r = wrap.getBoundingClientRect();
    placeTip(name, e.clientX - r.left, e.clientY - r.top);
  }
  function placeTip(name, x, y) {
    tip.textContent = name;
    tip.style.left = x + 'px';
    tip.style.top = y + 'px';
    tip.hidden = false;
  }
  function hideTip() { tip.hidden = true; }
})();
