/* ============================================================
   Sorasun Foundation — Site chatbot
   Knowledge base sourced from the organization profile document.
   Simple keyword-matching, no external API required.
   ============================================================ */
(function () {
  'use strict';

  var KB = [
    {
      id: 'greeting',
      keywords: ['hi', 'hello', 'hey', 'good morning', 'good afternoon', 'good evening', 'howdy'],
      label: null,
      answer: "Hello! I'm the Sorasun Foundation assistant. Ask me about our mission, programmes, donating, volunteering, or how to reach us.",
      followups: ['about', 'programs', 'donate']
    },
    {
      id: 'about',
      keywords: ['who are you', 'about sorasun', 'about you', 'what is sorasun', 'what is srf', 'who is sorasun', 'founded', 'history', 'when were you founded', 'motto'],
      label: 'About Sorasun Foundation',
      answer: "Sorasun Foundation (SRF) is a national, non-partisan NGO founded in 2020, delivering humanitarian and sustainable development programmes to communities affected by natural disasters and conflict across Adamawa, Borno, Yobe, Sokoto and Zamfara States, Nigeria. Our motto is “Liberating lives for a better future.”",
      followups: ['mission', 'values', 'registration']
    },
    {
      id: 'mission',
      keywords: ['mission'],
      label: 'Our Mission',
      answer: "To liberate and empower vulnerable individuals and communities through humanitarian and developmental service, ensuring equitable access to basic needs, recovery programs, and sustainable opportunities that promote self-reliance.",
      followups: ['vision', 'values', 'programs']
    },
    {
      id: 'vision',
      keywords: ['vision'],
      label: 'Our Vision',
      answer: "To create a world where every individual has access to the opportunities, resources, and support needed to live with dignity.",
      followups: ['mission', 'values']
    },
    {
      id: 'values',
      keywords: ['value', 'values', 'core value', 'principles'],
      label: 'Our Core Values',
      answer: "Our five core values are Humanity, Integrity, Resilience, Accountability and Inclusivity — they guide every programme we run and every community we serve.",
      followups: ['mission', 'about']
    },
    {
      id: 'programs',
      keywords: ['program', 'programs', 'programme', 'programmes', 'what do you do', 'services', 'sectors', 'thematic', 'sector', 'what we do'],
      label: 'Our Programmes',
      answer: "We run eight programmes: Health, Education, Nutrition, WASH (Water, Sanitation & Hygiene), Food Security & Livelihood, Child Protection, Peacebuilding and Youth Development. Visit our What We Do page (programs.html) to explore each one in detail.",
      followups: ['wash', 'health', 'impact']
    },
    {
      id: 'health',
      keywords: ['health programme', 'healthcare', 'health program', 'clinic', 'maternal'],
      label: null,
      answer: "Our Health programme expands access to primary healthcare, maternal and child health services, and community health education through mobile clinics and trained community health workers. See health.html for details.",
      followups: ['nutrition', 'programs']
    },
    {
      id: 'wash',
      keywords: ['wash', 'water', 'sanitation', 'hygiene', 'borehole', 'clean water'],
      label: null,
      answer: "Our WASH programme builds solar-powered boreholes, tests water quality, and runs sanitation and hygiene training across Hong, Gombi and neighbouring LGAs in Adamawa State. See wash.html for details.",
      followups: ['health', 'nutrition']
    },
    {
      id: 'nutrition',
      keywords: ['nutrition', 'malnutrition', 'feeding', 'sam', 'mam'],
      label: null,
      answer: "Our Nutrition programme screens children for malnutrition, provides therapeutic feeding support, and trains mothers on infant and young child feeding practices. See nutrition.html for details.",
      followups: ['health', 'programs']
    },
    {
      id: 'education',
      keywords: ['education', 'school', 'classroom', 'learning', 'teacher'],
      label: null,
      answer: "Our Education programme rehabilitates classrooms, distributes learning materials and trains teachers so displaced and vulnerable children can keep learning. See education.html for details.",
      followups: ['youth', 'protection']
    },
    {
      id: 'livelihood',
      keywords: ['livelihood', 'food security', 'vocational', 'skills training', 'microfinance', 'income'],
      label: null,
      answer: "Our Food Security & Livelihood programme equips women and youth with vocational skills, start-up grants and market access, while connecting food-insecure households to emergency food and cash assistance. See livelihood.html for details.",
      followups: ['programs', 'impact']
    },
    {
      id: 'protection',
      keywords: ['protection', 'child protection', 'gbv', 'gender based violence', 'safeguarding', 'abuse'],
      label: null,
      answer: "Our Child Protection programme safeguards children and survivors of violence through case management, psychosocial support and community-based protection structures. See protection.html for details.",
      followups: ['peacebuilding', 'programs']
    },
    {
      id: 'peacebuilding',
      keywords: ['peace', 'peacebuilding', 'conflict', 'dialogue', 'mediation'],
      label: null,
      answer: "In partnership with UNDP, our Peacebuilding programme facilitates dialogue and conflict resolution in Lamurde and Guyuk LGAs, helping neighbouring communities rebuild trust. See peacebuilding.html for details.",
      followups: ['protection', 'programs']
    },
    {
      id: 'youth',
      keywords: ['youth', 'young people', 'mentorship', 'sports for peace'],
      label: null,
      answer: "Our Youth Development programme invests in leadership, life skills and economic opportunity for young people, combining mentorship with sports-for-peace and entrepreneurship initiatives. See youth.html for details.",
      followups: ['education', 'livelihood']
    },
    {
      id: 'serve',
      keywords: ['idp', 'idps', 'refugee', 'orphan', 'widow', 'disab', 'women and girls', 'vulnerable', 'who do you serve', 'who do you help', 'beneficiaries'],
      label: 'Who We Serve',
      answer: "We serve internally displaced persons and refugees, orphans and vulnerable children, women and girls, widows, and persons with disabilities — tailoring every programme to their specific needs.",
      followups: ['programs', 'impact']
    },
    {
      id: 'impact',
      keywords: ['impact', 'reach', 'how many', 'lives touched', 'results', 'achievements'],
      label: 'Our Impact',
      answer: "Since 2020 we have reached 170,000+ people across 5 states through 8 programmes, working alongside 15+ partner organisations. See our full impact report on the Our Impact page.",
      followups: ['projects', 'partners']
    },
    {
      id: 'projects',
      keywords: ['project', 'projects', 'current project', 'recent project', 'case study'],
      label: 'Recent Projects',
      answer: "Recent projects include integrated health & nutrition support in Dikwa and Madagali, emergency WASH services for IDPs in Fufore, GBV and financial-literacy support in Monguno & Ngala, and UNDP-backed peacebuilding in Lamurde & Guyuk. See the Projects page for the full list.",
      followups: ['partners', 'impact']
    },
    {
      id: 'partners',
      keywords: ['partner', 'partners', 'unicef', 'undp', 'unfpa', 'world health organization', 'nrc', 'donor', 'donors', 'funding', 'funded', 'funds', 'who funds'],
      label: 'Our Partners',
      answer: "We work with UNICEF, UNDP, UNFPA, WHO, NRC, the National Humanitarian Fund, ADSEMA and NANGO, among other local and international partners, plus individual and corporate donors.",
      followups: ['registration', 'donate']
    },
    {
      id: 'registration',
      keywords: ['registered', 'legal', 'cac', 'registration', 'legit', 'legitimate'],
      label: null,
      answer: "Yes — Sorasun Foundation is a registered Nigerian NGO (CAC/IT/NO 150670), founded in 2020 and governed by a Board of Directors under strict financial oversight.",
      followups: ['about', 'partners']
    },
    {
      id: 'leadership',
      keywords: ['director', 'executive director', 'lead', 'ceo', 'solomon', 'management', 'who runs', 'who leads'],
      label: null,
      answer: "Our Executive Director is Solomon Tashara, who provides strategic leadership across all our programmes, supported by directors of Programs, Finance, MEL, HR, ICT & Communications, and Operations.",
      followups: ['about', 'contact']
    },
    {
      id: 'contact',
      keywords: ['contact', 'phone', 'email', 'call', 'reach you', 'address', 'number'],
      label: 'Contact Us',
      answer: "You can reach us at +234 813 624 8852 or sorasun02@gmail.com. Our head office is in Karewa Malamre, Yola, Adamawa State — or use the Contact page for our full office list.",
      followups: ['offices', 'donate']
    },
    {
      id: 'offices',
      keywords: ['office', 'offices', 'location', 'where are you', 'where do you work', 'state', 'states', 'based', 'address'],
      label: 'Our Offices',
      answer: "We're headquartered in Yola, Adamawa State, with field offices in Borno, Yobe, Sokoto and Zamfara States.",
      followups: ['contact', 'programs']
    },
    {
      id: 'donate',
      keywords: ['donate', 'donation', 'give money', 'give', 'contribute', 'fund', 'support financially'],
      label: 'How to Donate',
      answer: "Thank you for wanting to help! Click “Donate Now” on any page to choose an amount and see exactly what it funds — from a hygiene kit to a nutrition screening.",
      followups: ['volunteer', 'impact']
    },
    {
      id: 'volunteer',
      keywords: ['volunteer', 'get involved', 'involve', 'partner with you', 'join', 'help out'],
      label: 'Get Involved',
      answer: "You can volunteer or partner with us through our Get Involved page — we welcome individuals, corporates and institutional partners.",
      followups: ['careers', 'donate']
    },
    {
      id: 'careers',
      keywords: ['job', 'jobs', 'career', 'careers', 'vacancy', 'vacancies', 'hire', 'hiring', 'work with you', 'employment', 'internship'],
      label: 'Careers',
      answer: "Check our Careers page for current openings and internship opportunities at Sorasun Foundation.",
      followups: ['volunteer', 'about']
    },
    {
      id: 'thanks',
      keywords: ['thanks', 'thank you', 'appreciate', 'thx'],
      label: null,
      answer: "You're welcome! Is there anything else you'd like to know about Sorasun Foundation?",
      followups: ['programs', 'donate', 'contact']
    },
    {
      id: 'bye',
      keywords: ['bye', 'goodbye', 'see you', 'later'],
      label: null,
      answer: "Thank you for stopping by. Feel free to reach out anytime at sorasun02@gmail.com.",
      followups: []
    }
  ];

  var FALLBACK = "I don't have an answer for that yet. Try asking about our mission, programmes, donating, volunteering, or contact details — or email us directly at sorasun02@gmail.com.";

  var INITIAL_CHIPS = ['about', 'programs', 'donate', 'contact', 'careers'];

  var MENU_ICONS = {
    about: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"></circle><line x1="12" y1="11" x2="12" y2="16.5"></line><circle cx="12" cy="7.8" r=".9" fill="currentColor" stroke="none"></circle></svg>',
    programs: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7" rx="1.5"></rect><rect x="14" y="3" width="7" height="7" rx="1.5"></rect><rect x="3" y="14" width="7" height="7" rx="1.5"></rect><rect x="14" y="14" width="7" height="7" rx="1.5"></rect></svg>',
    donate: '<svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" stroke="none"><path d="M12 20.3l-1.4-1.3C5.4 14.6 2 11.5 2 7.7 2 4.6 4.4 2 7.5 2c1.7 0 3.4.8 4.5 2.1C13.1 2.8 14.8 2 16.5 2 19.6 2 22 4.6 22 7.7c0 3.8-3.4 6.9-8.6 11.3L12 20.3z"></path></svg>',
    contact: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="4" width="20" height="16" rx="2"></rect><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"></path></svg>',
    careers: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="7" width="20" height="14" rx="2"></rect><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"></path></svg>'
  };
  var CHEVRON_ICON = '<svg class="chatbot-menu__chevron" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"></polyline></svg>';

  function kbById(id) {
    for (var i = 0; i < KB.length; i++) { if (KB[i].id === id) return KB[i]; }
    return null;
  }

  function normalize(str) {
    return str.toLowerCase().replace(/[^\w\s]/g, ' ').replace(/\s+/g, ' ').trim();
  }

  function keywordMatches(norm, keyword) {
    var escaped = keyword.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/ /g, '\\s+');
    return new RegExp('\\b' + escaped + '\\b').test(norm);
  }

  // Generic words that appear across many programme names ("programme" fits every
  // programme's own name too) — weighted down so a specific programme match always wins ties.
  var WEAK_KEYWORDS = ['program', 'programs', 'programme', 'programmes'];

  function findAnswer(text) {
    var norm = normalize(text);
    var best = null, bestScore = 0;
    KB.forEach(function (entry) {
      var score = 0;
      entry.keywords.forEach(function (k) {
        if (keywordMatches(norm, k)) score += WEAK_KEYWORDS.indexOf(k) !== -1 ? 0.5 : k.split(' ').length;
      });
      if (score > bestScore) { bestScore = score; best = entry; }
    });
    return best;
  }

  document.addEventListener('DOMContentLoaded', function () {
    var fab = document.getElementById('chatbotFab');
    var panel = document.getElementById('chatbotPanel');
    if (!fab || !panel) return;

    var closeBtn = document.getElementById('chatbotClose');
    var messagesEl = document.getElementById('chatbotMessages');
    var chipsEl = document.getElementById('chatbotQuickReplies');
    var form = document.getElementById('chatbotForm');
    var input = document.getElementById('chatbotInput');
    var opened = false;

    function scrollToBottom() { messagesEl.scrollTop = messagesEl.scrollHeight; }

    function addMessage(text, sender) {
      var el = document.createElement('div');
      el.className = 'chatbot-msg chatbot-msg--' + sender;
      el.textContent = text;
      messagesEl.appendChild(el);
      scrollToBottom();
    }

    function renderChips(ids) {
      chipsEl.innerHTML = '';
      (ids || []).forEach(function (id) {
        var entry = kbById(id);
        if (!entry || !entry.label) return;
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.textContent = entry.label;
        btn.addEventListener('click', function () { handleUserText(entry.label); });
        chipsEl.appendChild(btn);
      });
    }

    function renderMenu(ids) {
      var menu = document.createElement('div');
      menu.className = 'chatbot-menu';
      (ids || []).forEach(function (id) {
        var entry = kbById(id);
        if (!entry || !entry.label) return;
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'chatbot-menu__item';
        btn.innerHTML = '<span class="chatbot-menu__icon">' + (MENU_ICONS[id] || '') + '</span><span>' + entry.label + '</span>' + CHEVRON_ICON;
        btn.addEventListener('click', function () { menu.remove(); handleUserText(entry.label); });
        menu.appendChild(btn);
      });
      messagesEl.appendChild(menu);
      scrollToBottom();
    }

    function respond(entry) {
      var typing = document.createElement('div');
      typing.className = 'chatbot-typing';
      typing.innerHTML = '<span></span><span></span><span></span>';
      messagesEl.appendChild(typing);
      scrollToBottom();
      setTimeout(function () {
        typing.remove();
        addMessage(entry ? entry.answer : FALLBACK, 'bot');
        renderChips(entry ? entry.followups : INITIAL_CHIPS);
      }, 500 + Math.random() * 400);
    }

    function handleUserText(text) {
      if (!text.trim()) return;
      addMessage(text, 'user');
      chipsEl.innerHTML = '';
      var entry = findAnswer(text);
      respond(entry);
    }

    function openPanel() {
      panel.classList.add('is-open');
      panel.setAttribute('aria-hidden', 'false');
      if (!opened) {
        opened = true;
        addMessage("Hello! I'm the Sorasun Foundation assistant. Ask me about our mission, programmes, donating, volunteering, or how to reach us.", 'bot');
        renderMenu(INITIAL_CHIPS);
      }
      setTimeout(function () { input.focus(); }, 150);
    }

    function closePanel() {
      panel.classList.remove('is-open');
      panel.setAttribute('aria-hidden', 'true');
    }

    fab.addEventListener('click', function () {
      if (panel.classList.contains('is-open')) closePanel(); else openPanel();
    });
    if (closeBtn) closeBtn.addEventListener('click', closePanel);

    if (form) {
      form.addEventListener('submit', function (e) {
        e.preventDefault();
        var text = input.value;
        input.value = '';
        handleUserText(text);
      });
    }
  });
})();
