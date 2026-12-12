/**
 * Roomio site — 5 languages (en / ja / ko / zh-Hans / zh-Hant)
 * URL: ?lang=en | browser match | persisted preference | default en
 */
(function () {
  const SUPPORTED = ["en", "ja", "ko", "zh-Hans", "zh-Hant"];
  const LABELS = {
    en: "English",
    ja: "日本語",
    ko: "한국어",
    "zh-Hans": "简体中文",
    "zh-Hant": "繁體中文",
  };

  function normalize(raw) {
    if (!raw) return null;
    const s = String(raw).trim().replace("_", "-");
    const lower = s.toLowerCase();
    if (lower === "zh-cn" || lower === "zh-hans" || lower === "zh") return "zh-Hans";
    if (lower === "zh-tw" || lower === "zh-hk" || lower === "zh-hant" || lower === "zh-mo") return "zh-Hant";
    if (lower.startsWith("ja")) return "ja";
    if (lower.startsWith("en")) return "en";
    if (lower.startsWith("ko")) return "ko";
    if (SUPPORTED.includes(s)) return s;
    return null;
  }

  function detectLang() {
    const params = new URLSearchParams(window.location.search);
    const fromUrl = normalize(params.get("lang"));
    if (fromUrl) return fromUrl;
    const stored = normalize(localStorage.getItem("roomio_site_lang"));
    if (stored) return stored;
    const candidates = [navigator.language].concat(navigator.languages || []);
    for (const c of candidates) {
      const n = normalize(c);
      if (n) return n;
    }
    return "en";
  }

  function setLang(code) {
    const lang = normalize(code) || "en";
    const scrollY = window.scrollY;
    localStorage.setItem("roomio_site_lang", lang);
    const url = new URL(window.location.href);
    url.searchParams.set("lang", lang);
    window.history.replaceState({}, "", url.pathname + url.search + url.hash);
    document.documentElement.lang = lang;
    applyPage(lang);
    highlightSwitcher(lang);
    const sel = document.getElementById("lang-select");
    if (sel) sel.value = lang;
    requestAnimationFrame(() => {
      window.scrollTo(0, scrollY);
      requestAnimationFrame(() => window.scrollTo(0, scrollY));
    });
  }

  function t(dict, lang, key) {
    const row = dict[key];
    if (!row) return key;
    return row[lang] || row.en || key;
  }

  function applyAttrs(root, dict, lang) {
    root.querySelectorAll("[data-i18n]").forEach((el) => {
      const key = el.getAttribute("data-i18n");
      el.textContent = t(dict, lang, key);
    });
    root.querySelectorAll("[data-i18n-html]").forEach((el) => {
      const key = el.getAttribute("data-i18n-html");
      el.innerHTML = t(dict, lang, key);
    });
    const titleKey = document.body.getAttribute("data-i18n-title");
    if (titleKey) document.title = t(dict, lang, titleKey);
    const descKey = document.body.getAttribute("data-i18n-desc");
    if (descKey) {
      const meta = document.querySelector('meta[name="description"]');
      if (meta) meta.setAttribute("content", t(dict, lang, descKey));
    }
  }

  function highlightSwitcher(lang) {
    document.querySelectorAll(".lang-btn").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.lang === lang);
    });
  }

  function mountSwitcher(container) {
    // CatLock-style: page uses <select id="lang-select">; keep API for compatibility.
    if (!container) return;
    container.innerHTML = "";
  }

  const INDEX = {
    "title": {
      "en": "Kitspark Studio · Roomio",
      "ja": "Kitspark Studio · Roomio",
      "ko": "Kitspark Studio · Roomio",
      "zh-Hans": "Kitspark Studio · Roomio",
      "zh-Hant": "Kitspark Studio · Roomio"
    },
    "desc": {
      "en": "Roomio — move-in inspections, room blueprints, and roommate utility splitting by Kitspark Studio.",
      "ja": "Roomio — 入居検収、部屋ブループリント、光熱費の割り勘。Kitspark Studio。",
      "ko": "Roomio — 입주 점검, 방 도면, 공과금 분담. Kitspark Studio.",
      "zh-Hans": "Roomio — 验房记录、房间蓝图与合租水电分摊。Kitspark Studio。",
      "zh-Hant": "Roomio — 驗房紀錄、房間藍圖與合租水電分攤。Kitspark Studio。"
    },
    "nav_features": {
      "en": "Features",
      "ja": "機能",
      "ko": "기능",
      "zh-Hans": "功能",
      "zh-Hant": "功能"
    },
    "nav_pricing": {
      "en": "Pricing",
      "ja": "料金",
      "ko": "요금",
      "zh-Hans": "定价",
      "zh-Hant": "定價"
    },
    "nav_disclaimer": {
      "en": "Disclaimer",
      "ja": "免責事項",
      "ko": "면책",
      "zh-Hans": "免责声明",
      "zh-Hant": "免責聲明"
    },
    "nav_support": {
      "en": "Support",
      "ja": "サポート",
      "ko": "지원",
      "zh-Hans": "支持",
      "zh-Hant": "支援"
    },
    "nav_privacy": {
      "en": "Privacy",
      "ja": "プライバシー",
      "ko": "개인정보",
      "zh-Hans": "隐私政策",
      "zh-Hant": "隱私權政策"
    },

    "pill": {
      "en": "iOS · Inspection · Blueprint · Utilities",
      "ja": "iOS · 検収 · ブループリント · 光熱費",
      "ko": "iOS · 점검 · 도면 · 공과금",
      "zh-Hans": "iOS · 验房 · 蓝图 · 水电",
      "zh-Hant": "iOS · 驗房 · 藍圖 · 水電"
    },
    "hero_title": {
      "en": "Roomio",
      "ja": "Roomio",
      "ko": "Roomio",
      "zh-Hans": "Roomio",
      "zh-Hant": "Roomio"
    },
    "hero_lead": {
      "en": "Move-in inspections, rectangular room blueprints, and roommate utility splitting — organized by house, with five-language UI.",
      "ja": "入居検収・矩形ブループリント・光熱費の割り勘を、ハウス単位で整理。5言語対応。",
      "ko": "입주 점검, 직사각형 방 도면, 공과금 분담을 하우스 단위로 정리. 5개 언어 UI.",
      "zh-Hans": "按房屋整理验房、房间蓝图与合租水电分摊，界面支持五种语言。",
      "zh-Hant": "按房屋整理驗房、房間藍圖與合租水電分攤，介面支援五種語言。"
    },
    "cta_pricing": {
      "en": "View pricing",
      "ja": "料金を見る",
      "ko": "요금 보기",
      "zh-Hans": "查看定价",
      "zh-Hant": "查看定價"
    },
    "cta_disclaimer": {
      "en": "Disclaimer & support",
      "ja": "免責・サポート",
      "ko": "면책·지원",
      "zh-Hans": "免责声明与支持",
      "zh-Hant": "免責聲明與支援"
    },
    "preview_bar": {
      "en": "Roomio flow — house · inspect · blueprint · utilities",
      "ja": "Roomio の流れ — ハウス · 検収 · ブループリント · 光熱費",
      "ko": "Roomio 흐름 — 하우스 · 점검 · 도면 · 공과금",
      "zh-Hans": "Roomio 动线 — 房屋 · 验房 · 蓝图 · 水电",
      "zh-Hant": "Roomio 動線 — 房屋 · 驗房 · 藍圖 · 水電"
    },
    "pv1_t": {
      "en": "House switch",
      "ja": "ハウス切替",
      "ko": "하우스 전환",
      "zh-Hans": "房屋切换",
      "zh-Hant": "房屋切換"
    },
    "pv1_p": {
      "en": "Top-level homes, clean switching.",
      "ja": "住まいを最上位で整理して切替。",
      "ko": "집을 최상위로 정리해 전환.",
      "zh-Hans": "按房屋清晰切换管理。",
      "zh-Hant": "按房屋清晰切換管理。"
    },
    "pv2_t": {
      "en": "Inspections",
      "ja": "入居検収",
      "ko": "입주 점검",
      "zh-Hans": "验房报告",
      "zh-Hant": "驗房報告"
    },
    "pv2_p": {
      "en": "Per-house reports, photos, signatures.",
      "ja": "ハウス別レポート・写真・署名。",
      "ko": "하우스별 리포트·사진·서명.",
      "zh-Hans": "按房屋隔离的多报告、照片与签名。",
      "zh-Hant": "按房屋隔離的多報告、照片與簽名。"
    },
    "pv3_t": {
      "en": "Blueprints",
      "ja": "ブループリント",
      "ko": "도면",
      "zh-Hans": "空间蓝图",
      "zh-Hant": "空間藍圖"
    },
    "pv3_p": {
      "en": "Rectangular rooms & furniture layout.",
      "ja": "矩形の部屋と家具配置。",
      "ko": "직사각형 방과 가구 배치.",
      "zh-Hans": "矩形房间尺寸与家具布局。",
      "zh-Hant": "矩形房間尺寸與家具佈局。"
    },
    "pv4_t": {
      "en": "Utilities",
      "ja": "光熱費",
      "ko": "공과금",
      "zh-Hans": "水电记账",
      "zh-Hant": "水電記帳"
    },
    "pv4_p": {
      "en": "Multi-currency bills & Pro charts.",
      "ja": "多通貨の記帳と Pro チャート。",
      "ko": "다중 통화 기록과 Pro 차트.",
      "zh-Hans": "多币种账单与 Pro 趋势图。",
      "zh-Hant": "多幣種帳單與 Pro 趨勢圖。"
    },
    "features_h2": {
      "en": "What Roomio does",
      "ja": "Roomio のできること",
      "ko": "Roomio가 하는 일",
      "zh-Hans": "Roomio 能做什么",
      "zh-Hant": "Roomio 能做什麼"
    },
    "f1_t": {
      "en": "House-first switching",
      "ja": "ハウス単位の切替",
      "ko": "하우스 단위 전환",
      "zh-Hans": "以房屋为一级切换",
      "zh-Hant": "以房屋為一級切換"
    },
    "f1_p": {
      "en": "Keep each home organized on its own, and switch between them in one tap.",
      "ja": "住まいごとに整理し、ワンタップですっきり切り替え。",
      "ko": "집마다 따로 정리하고, 한 번에 깔끔하게 전환합니다.",
      "zh-Hans": "每套房源独立整理，一键在房屋之间切换。",
      "zh-Hant": "每套房源獨立整理，一鍵在房屋之間切換。"
    },
    "f2_t": {
      "en": "Per-house inspections",
      "ja": "ハウス別の検収レポート",
      "ko": "하우스별 점검 리포트",
      "zh-Hans": "按房屋隔离的验房报告",
      "zh-Hant": "按房屋隔離的驗房報告"
    },
    "f2_p": {
      "en": "Multiple move-in reports per house with photos, notes, and signatures.",
      "ja": "ハウスごとに複数の入居検収。写真・メモ・署名に対応。",
      "ko": "하우스마다 여러 입주 점검. 사진·메모·서명 지원.",
      "zh-Hans": "每套房屋可有多份验房报告，支持照片、备注与签名。",
      "zh-Hant": "每套房屋可有多份驗房報告，支援照片、備註與簽名。"
    },
    "f3_t": {
      "en": "Print-ready PDF",
      "ja": "印刷向け PDF 書き出し",
      "ko": "인쇄용 PDF 내보내기",
      "zh-Hans": "印刷级 PDF 导出",
      "zh-Hant": "印刷級 PDF 匯出"
    },
    "f3_p": {
      "en": "Export signed inspection PDFs for move-in handoff and your own records.",
      "ja": "署名付き検収 PDF を書き出し、入居引継ぎや記録に。",
      "ko": "서명된 점검 PDF를 내보내 입주 인수인계와 기록에 활용.",
      "zh-Hans": "导出带签名的验房 PDF，用于交接与自行留存。",
      "zh-Hant": "匯出帶簽名的驗房 PDF，用於交接與自行留存。"
    },
    "f4_t": {
      "en": "Room dimensions & layout",
      "ja": "部屋寸法とレイアウト",
      "ko": "방 치수와 레이아웃",
      "zh-Hans": "房间尺寸与家具布局",
      "zh-Hant": "房間尺寸與家具佈局"
    },
    "f4_p": {
      "en": "Rectangular rooms with doors, windows, AC openings, and furniture placement.",
      "ja": "矩形の部屋にドア・窓・エアコン開口・家具配置を記録。",
      "ko": "직사각형 방에 문·창·에어컨 개구·가구 배치를 기록.",
      "zh-Hans": "矩形房间可记录门窗、空调开口与家具摆放。",
      "zh-Hant": "矩形房間可記錄門窗、空調開口與家具擺放。"
    },
    "f5_t": {
      "en": "Utility ledger & charts",
      "ja": "光熱費台帳とチャート",
      "ko": "공과금 장부와 차트",
      "zh-Hans": "水电记账与趋势图",
      "zh-Hant": "水電記帳與趨勢圖"
    },
    "f5_p": {
      "en": "Track utility bills in multiple currencies, with Pro trend charts to spot patterns over time.",
      "ja": "多通貨で光熱費を記録。Pro なら推移チャートで傾向も把握。",
      "ko": "여러 통화로 공과금을 기록하고, Pro 추세 차트로 변화를 살펴보세요.",
      "zh-Hans": "用多币种记录水电账单，Pro 趋势图帮你看清长期变化。",
      "zh-Hant": "用多幣種記錄水電帳單，Pro 趨勢圖幫你看清長期變化。"
    },
    "f6_t": {
      "en": "Roommate sync (Pro)",
      "ja": "ルームメイト同期（Pro）",
      "ko": "룸메이트 동기화 (Pro)",
      "zh-Hans": "多人同步（Pro）",
      "zh-Hant": "多人同步（Pro）"
    },
    "f6_p": {
      "en": "Share house data with roommates via a pairing code. The app speaks five languages.",
      "ja": "ペアリングコードでハウスデータを共有。アプリは5言語に対応。",
      "ko": "페어링 코드로 룸메이트와 하우스 데이터를 공유. 앱은 5개 언어를 지원합니다.",
      "zh-Hans": "用配对码与室友共享房屋数据，应用支持五种语言。",
      "zh-Hant": "用配對碼與室友共享房屋資料，應用支援五種語言。"
    },
    "pricing_h2": {
      "en": "Pricing",
      "ja": "料金",
      "ko": "요금",
      "zh-Hans": "定价",
      "zh-Hant": "定價"
    },
    "plan_monthly_t": {
      "en": "Monthly",
      "ja": "月額",
      "ko": "월간",
      "zh-Hans": "月付",
      "zh-Hant": "月付"
    },
    "plan_monthly_period": {
      "en": "/ month",
      "ja": "/ 月",
      "ko": "/ 월",
      "zh-Hans": "/ 月",
      "zh-Hant": "/ 月"
    },
    "plan_monthly_p": {
      "en": "Auto-renewing monthly subscription. Flexible access — cancel anytime.",
      "ja": "自動更新の月額プラン。柔軟に利用でき、いつでも解約可能。",
      "ko": "자동 갱신 월간 구독. 유연하게 이용하고 언제든 해지할 수 있습니다.",
      "zh-Hans": "自动续费月付。按月灵活使用，可随时取消。",
      "zh-Hant": "自動續費月付。按月靈活使用，可隨時取消。"
    },
    "plan_yearly_t": {
      "en": "Yearly",
      "ja": "年額",
      "ko": "연간",
      "zh-Hans": "年付",
      "zh-Hant": "年付"
    },
    "plan_yearly_period": {
      "en": "/ year",
      "ja": "/ 年",
      "ko": "/ 년",
      "zh-Hans": "/ 年",
      "zh-Hant": "/ 年"
    },
    "plan_yearly_p": {
      "en": "Auto-renewing yearly subscription. Save about 72% compared with monthly.",
      "ja": "自動更新の年額プラン。月額より約72%お得。",
      "ko": "자동 갱신 연간 구독. 월간 대비 약 72% 절약.",
      "zh-Hans": "自动续费年付。比月付大约节省 72%。",
      "zh-Hant": "自動續費年付。比月付大約節省 72%。"
    },
    "plan_lifetime_t": {
      "en": "Lifetime",
      "ja": "買い切り",
      "ko": "평생",
      "zh-Hans": "终身买断",
      "zh-Hant": "終身買斷"
    },
    "plan_lifetime_period": {
      "en": "one-time",
      "ja": "一度きり",
      "ko": "일회성",
      "zh-Hans": "一次性",
      "zh-Hant": "一次性"
    },
    "plan_lifetime_p": {
      "en": "One-time purchase. Pay once to unlock all Pro features forever.",
      "ja": "買い切りプラン。一度の支払いで Pro 機能を永久解放。",
      "ko": "일회 구매. 한 번 결제로 모든 Pro 기능을 영구 해금.",
      "zh-Hans": "一次买断。一次付费，永久解锁全部 Pro 功能。",
      "zh-Hant": "一次買斷。一次付費，永久解鎖全部 Pro 功能。"
    },
    "plan_best": {
      "en": "Best Value",
      "ja": "おすすめ",
      "ko": "추천",
      "zh-Hans": "推荐",
      "zh-Hant": "推薦"
    },
    "pricing_footnote": {
      "en": "Prices shown are reference USD. The amount charged follows the App Store price in your region. Auto-renewing subscriptions can be managed or canceled anytime in Settings → Apple Account → Subscriptions.",
      "ja": "表示価格は参考（USD）です。実際の請求額は各地域の App Store 表示に従います。自動更新サブスクリプションは「設定 > Apple アカウント > サブスクリプション」からいつでも管理・解約できます。",
      "ko": "표시 가격은 참고용(USD)입니다. 실제 결제 금액은 지역 App Store 표시를 따릅니다. 자동 갱신 구독은 설정 > Apple 계정 > 구독에서 언제든 관리하거나 해지할 수 있습니다.",
      "zh-Hans": "以上为参考美元价格，实际结算以各地区 App Store 显示为准。自动续费订阅可随时在「设置 > Apple 账户 > 订阅」中管理或取消。",
      "zh-Hant": "以上為參考美元價格，實際結算以各地區 App Store 顯示為準。自動續費訂閱可隨時在「設定 > Apple 帳戶 > 訂閱」中管理或取消。"
    },
    "disclaimer_h2": {
      "en": "Disclaimer",
      "ja": "免責事項",
      "ko": "면책 조항",
      "zh-Hans": "免责声明",
      "zh-Hant": "免責聲明"
    },
    "disclaimer_lead": {
      "en": "Roomio is a personal productivity tool. Please read these limits carefully before relying on any report, measurement, or bill figure.",
      "ja": "Roomio は個人向けの記録・計画ツールです。レポート・寸法・金額を頼る前に、以下の限界を必ずご確認ください。",
      "ko": "Roomio는 개인용 기록·계획 도구입니다. 리포트·치수·금액을 신뢰하기 전에 아래 한계를 꼭 읽어 주세요.",
      "zh-Hans": "Roomio 是个人效率与记录工具。在依赖任何报告、尺寸或账单数字前，请仔细阅读下列限制。",
      "zh-Hant": "Roomio 是個人效率與記錄工具。在依賴任何報告、尺寸或帳單數字前，請仔細閱讀下列限制。"
    },
    "d1_t": {
      "en": "Inspections & deposit disputes",
      "ja": "検収記録と敷金・退去トラブル",
      "ko": "점검 기록과 보증금·퇴실 분쟁",
      "zh-Hans": "验房记录与押金/退租纠纷",
      "zh-Hant": "驗房紀錄與押金／退租糾紛"
    },
    "d1_p": {
      "en": "Inspection reports, photos, and signatures are assistive records only. They are not legal advice, property quality certification, or a ruling on deposit / repair liability. Handover details must follow your lease and written confirmation with landlord, tenant, or management.",
      "ja": "検収レポート・写真・署名は補助的な記録にすぎません。法的助言、住宅品質の鑑定、敷金・修繕責任の裁定にはなりません。引継ぎの詳細は賃貸契約および家主・入居者・管理側の書面確認に従ってください。",
      "ko": "점검 리포트·사진·서명은 보조 기록일 뿐입니다. 법률 자문, 주택 품질 감정, 보증금·수선 책임 판정이 아닙니다. 인수인계 세부사항은 임대차 계약과 임대인·임차인·관리측의 서면 확인을 따릅니다.",
      "zh-Hans": "验房报告、照片与签名仅为辅助记录工具，不构成法律意见、房屋质量鉴定或押金/修缮责任裁定。交接细节应以租赁合同及房东/租客/管理方书面确认为准。",
      "zh-Hant": "驗房報告、照片與簽名僅為輔助記錄工具，不構成法律意見、房屋品質鑑定或押金／修繕責任裁定。交接細節應以租賃合約及房東／房客／管理方書面確認為準。"
    },
    "d2_t": {
      "en": "Room sizes & furniture layouts",
      "ja": "部屋寸法と家具レイアウト",
      "ko": "방 치수와 가구 레이아웃",
      "zh-Hans": "房间尺寸与家具蓝图",
      "zh-Hant": "房間尺寸與家具藍圖"
    },
    "d2_p": {
      "en": "Space measurements and blueprints are for layout planning only. Measurement error, walls, pipes, baseboards, door/window swing, or real furniture sizes may differ. Always re-measure on site before construction or ordering.",
      "ja": "空間の計測とブループリントはレイアウト検討用です。測定誤差、壁・配管・巾木、ドア／窓の開閉半径、実家具サイズとの差があり得ます。施工や購入前に必ず現地で再計測してください。",
      "ko": "공간 측정과 도면은 레이아웃 참고용입니다. 측정 오차, 벽·배관·걸레받이, 문/창 개폐 반경, 실제 가구 크기 차이가 있을 수 있습니다. 시공·주문 전 반드시 현장에서 재측정하세요.",
      "zh-Hans": "空间测量与蓝图仅供布局规划参考，可能存在测量误差、墙体/管线/踢脚线、门窗开启半径或实际家具尺寸偏差。施工或下单购买前请务必现场复尺。",
      "zh-Hant": "空間測量與藍圖僅供佈局規劃參考，可能存在測量誤差、牆體／管線／踢腳線、門窗開啟半徑或實際家具尺寸偏差。施工或下單購買前請務必現場複尺。"
    },
    "d3_t": {
      "en": "Utility bills, FX & trends",
      "ja": "光熱費・為替・トレンド",
      "ko": "공과금·환율·추세",
      "zh-Hans": "水电记账与汇率/趋势",
      "zh-Hant": "水電記帳與匯率／趨勢"
    },
    "d3_p": {
      "en": "Utility entries, split calculations, and multi-currency conversion are for everyday logging and budgeting. Actual payable amounts follow your utility invoices and bank / payment-provider settlement.",
      "ja": "光熱費の入力、割り勘計算、多通貨換算は日常の記録と予算の参考です。実際の支払額は水道・電気・ガス会社の請求書および銀行／決済機関の精算に従います。",
      "ko": "공과금 입력, 분담 계산, 다중 통화 환산은 일상 기록과 예산 참고용입니다. 실제 납부액은 수도·전기·가스 청구서와 은행/결제기관 정산을 따릅니다.",
      "zh-Hans": "水电账单、分摊计算与多币种换算仅供日常记录与预算参考，实际缴费金额以水电燃气公司账单及银行/支付机构结算为准。",
      "zh-Hant": "水電帳單、分攤計算與多幣種換算僅供日常記錄與預算參考，實際繳費金額以水電燃氣公司帳單及銀行／支付機構結算為準。"
    },
    "d4_t": {
      "en": "Storage & iCloud sync",
      "ja": "データ保存と iCloud 同期",
      "ko": "데이터 저장과 iCloud 동기화",
      "zh-Hans": "数据存储与 iCloud 同步",
      "zh-Hant": "資料儲存與 iCloud 同步"
    },
    "d4_p": {
      "en": "Local data and iCloud sync depend on device storage, network, and Apple iCloud availability. Before moving or changing phones, export and back up important reports yourself.",
      "ja": "ローカルデータと iCloud 同期は、端末容量・ネットワーク・Apple iCloud の可用性に依存します。引越しや機種変更の前に、重要なレポートを必ずご自身で書き出してバックアップしてください。",
      "ko": "로컬 데이터와 iCloud 동기화는 기기 저장공간·네트워크·Apple iCloud 가용성에 좌우됩니다. 이사나 기기 변경 전에 중요 리포트를 직접 내보내 백업하세요.",
      "zh-Hans": "本地数据与 iCloud 同步受设备存储、网络状态及 Apple iCloud 服务可用性影响。搬家或换机前请自行导出备份重要报告与文件。",
      "zh-Hant": "本地資料與 iCloud 同步受裝置儲存、網路狀態及 Apple iCloud 服務可用性影響。搬家或換機前請自行匯出備份重要報告與檔案。"
    },
    "d5_t": {
      "en": "Subscriptions & lifetime unlock",
      "ja": "サブスクと買い切り",
      "ko": "구독과 평생 구매",
      "zh-Hans": "订阅管理与恢复购买",
      "zh-Hant": "訂閱管理與恢復購買"
    },
    "d5_p": {
      "en": "Auto-renewing subscriptions can be managed or canceled anytime in iPhone Settings → Apple Account → Subscriptions. If purchase status looks wrong, tap Restore Purchases in the app or contact support.",
      "ja": "自動更新サブスクリプションは、iPhone の「設定 > Apple アカウント > サブスクリプション」からいつでも管理・解約できます。購入状態がおかしい場合は、アプリ内の「購入を復元」をタップするかサポートへご連絡ください。",
      "ko": "자동 갱신 구독은 iPhone 설정 > Apple 계정 > 구독에서 언제든 관리·해지할 수 있습니다. 구매 상태가 이상하면 앱에서 「구입 항목 복원」을 누르거나 지원에 문의하세요.",
      "zh-Hans": "自动续费订阅可随时在 iPhone「设置 > Apple 账户 > 订阅」中管理或取消。如遇购买状态异常，可在 App 内点击「恢复购买」或联系技术支持。",
      "zh-Hant": "自動續費訂閱可隨時在 iPhone「設定 > Apple 帳戶 > 訂閱」中管理或取消。如遇購買狀態異常，可在 App 內點擊「恢復購買」或聯絡技術支援。"
    },
    "privacy_h2": {
      "en": "Privacy Policy",
      "ja": "プライバシーポリシー",
      "ko": "개인정보 처리방침",
      "zh-Hans": "隐私政策",
      "zh-Hant": "隱私權政策"
    },
    "privacy_lead": {
      "en": "Kitspark Studio built Roomio to keep your home records practical and private. This page explains how data is stored and when it may move between devices.",
      "ja": "Kitspark Studio の Roomio は、住まいの記録を実用的かつプライベートに保てるよう設計しています。データの保存場所と端末間の移動について以下に説明します。",
      "ko": "Kitspark Studio의 Roomio는 주거 기록을 실용적이면서도 프라이빗하게 유지하도록 설계되었습니다. 데이터가 어디에 저장되고 기기 간에 언제 이동하는지 설명합니다.",
      "zh-Hans": "Kitspark Studio 打造 Roomio，希望你的居住记录既实用又私密。下文说明数据如何保存，以及在何种情况下会在设备间同步。",
      "zh-Hant": "Kitspark Studio 打造 Roomio，希望你的居住紀錄既實用又私密。下文說明資料如何保存，以及在何種情況下會在裝置間同步。"
    },
    "p1_t": {
      "en": "On-device storage & iCloud",
      "ja": "端末内保存と iCloud",
      "ko": "기기 저장과 iCloud",
      "zh-Hans": "本地存储与 iCloud",
      "zh-Hant": "本地儲存與 iCloud"
    },
    "p1_p": {
      "en": "Inspection photos, annotations, signatures, room blueprints, and bill records stay on your device and, when you enable sync, in your own Apple iCloud account. If you use roommate pairing or shared-house features, only the data needed for sync and collaboration is transmitted for that purpose — not for unrelated advertising profiles.",
      "ja": "検収写真・注釈・署名・部屋ブループリント・明細記録は端末に保存され、同期を有効にした場合はお客様自身の Apple iCloud アカウントにも保存されます。ルームメイト連携や共有ハウス機能を使う場合、同期と共同作業に必要なデータのみがその目的で送受信され、無関係な広告プロファイリングには用いません。",
      "ko": "점검 사진, 주석, 서명, 방 도면, 청구 기록은 기기에 저장되며, 동기화를 켠 경우 본인의 Apple iCloud 계정에도 저장됩니다. 룸메이트 페어링이나 공유 하우스 기능을 쓰면 동기화·협업에 필요한 데이터만 그 목적으로 전송되며, 관련 없는 광고 프로파일링에는 사용되지 않습니다.",
      "zh-Hans": "验房照片、标注、签名、房间蓝图与账单记录保存在你的设备上；若开启同步，则会保存在你自己的 Apple iCloud 账户中。使用室友配对或共享房屋功能时，仅传输同步与协作所需的数据，不会用于无关的广告画像。",
      "zh-Hant": "驗房照片、標註、簽名、房間藍圖與帳單紀錄保存在你的裝置上；若開啟同步，則會保存在你自己的 Apple iCloud 帳戶中。使用室友配對或共享房屋功能時，僅傳輸同步與協作所需的資料，不會用於無關的廣告畫像。"
    },
    "p2_t": {
      "en": "Purchases & subscriptions",
      "ja": "購入とサブスクリプション",
      "ko": "구매와 구독",
      "zh-Hans": "购买与订阅",
      "zh-Hant": "購買與訂閱"
    },
    "p2_p": {
      "en": "In-app purchases and subscriptions are processed by the Apple App Store. We do not receive your full payment card details or your Apple ID password.",
      "ja": "アプリ内購入とサブスクリプションは Apple App Store が処理します。開発者はお客様の完全なカード情報や Apple ID パスワードを受け取りません。",
      "ko": "인앱 구매와 구독은 Apple App Store가 처리합니다. 개발자는 전체 카드 정보나 Apple ID 비밀번호를 받지 않습니다.",
      "zh-Hans": "应用内购买与订阅由 Apple App Store 处理。开发者不会获取你的完整银行卡信息或 Apple ID 密码。",
      "zh-Hant": "應用程式內購買與訂閱由 Apple App Store 處理。開發者不會取得你的完整銀行卡資訊或 Apple ID 密碼。"
    },
    "p3_t": {
      "en": "Support email",
      "ja": "サポートメール",
      "ko": "지원 이메일",
      "zh-Hans": "支持邮件",
      "zh-Hant": "支援郵件"
    },
    "p3_p": {
      "en": "If you email kitspark.support@gmail.com for help, the message and any replies are used only to resolve your request and communicate with you.",
      "ja": "kitspark.support@gmail.com へお問い合わせいただいた場合、メール内容とやり取りは問題解決とご連絡の目的にのみ使用します。",
      "ko": "kitspark.support@gmail.com으로 도움을 요청하시면, 메일 내용과 회신은 문의 처리와 소통에만 사용됩니다.",
      "zh-Hans": "若你主动发邮件至 kitspark.support@gmail.com 寻求支持，邮件内容与往来仅用于处理问题与沟通回复。",
      "zh-Hant": "若你主動寄信至 kitspark.support@gmail.com 尋求支援，郵件內容與往來僅用於處理問題與溝通回覆。"
    },
    "p4_t": {
      "en": "Updates & contact",
      "ja": "更新とお問い合わせ",
      "ko": "업데이트와 문의",
      "zh-Hans": "政策更新与联系",
      "zh-Hant": "政策更新與聯絡"
    },
    "p4_p": {
      "en": "This policy may change as Roomio features evolve. For privacy questions, contact kitspark.support@gmail.com.",
      "ja": "本ポリシーは機能の追加・変更に伴い更新されることがあります。プライバシーに関するご質問は kitspark.support@gmail.com までご連絡ください。",
      "ko": "Roomio 기능이 바뀌면 본 방침도 업데이트될 수 있습니다. 개인정보 관련 문의는 kitspark.support@gmail.com으로 연락해 주세요.",
      "zh-Hans": "本政策可能随功能调整而更新。如有隐私相关问题，请联系 kitspark.support@gmail.com。",
      "zh-Hant": "本政策可能隨功能調整而更新。如有隱私相關問題，請聯絡 kitspark.support@gmail.com。"
    },
    "footer_privacy": {
      "en": "Privacy",
      "ja": "プライバシー",
      "ko": "개인정보",
      "zh-Hans": "隐私政策",
      "zh-Hant": "隱私權政策"
    },
    "support_h2": {
      "en": "Support",
      "ja": "サポート",
      "ko": "지원",
      "zh-Hans": "支持",
      "zh-Hant": "支援"
    },
    "support_lead": {
      "en": "Need help or technical support? Email us at:",
      "ja": "ご質問や技術サポートは、次のメールへ：",
      "ko": "도움이 필요하거나 기술 지원이 필요하면 다음 주소로 메일을 보내 주세요:",
      "zh-Hans": "如需帮助或技术支持，请发送邮件至：",
      "zh-Hant": "如需協助或技術支援，請寄信至："
    },
    "copy": {
      "en": "Copy",
      "ja": "コピー",
      "ko": "복사",
      "zh-Hans": "复制",
      "zh-Hant": "複製"
    },
    "copied": {
      "en": "Copied",
      "ja": "コピーしました",
      "ko": "복사됨",
      "zh-Hans": "已复制",
      "zh-Hant": "已複製"
    },
    "footer": {
      "en": "© 2026 Kitspark Studio · Roomio",
      "ja": "© 2026 Kitspark Studio · Roomio",
      "ko": "© 2026 Kitspark Studio · Roomio",
      "zh-Hans": "© 2026 Kitspark Studio · Roomio",
      "zh-Hant": "© 2026 Kitspark Studio · Roomio"
    },
    "footer_disclaimer": {
      "en": "Disclaimer",
      "ja": "免責事項",
      "ko": "면책",
      "zh-Hans": "免责声明",
      "zh-Hant": "免責聲明"
    },
    "footer_support": {
      "en": "Support",
      "ja": "サポート",
      "ko": "지원",
      "zh-Hans": "支持",
      "zh-Hant": "支援"
    },
    "footer_pricing": {
      "en": "Pricing",
      "ja": "料金",
      "ko": "요금",
      "zh-Hans": "定价",
      "zh-Hant": "定價"
    },
  };

  function applyPage(lang) {
    applyAttrs(document, INDEX, lang);
  }

  window.RoomioSiteI18n = {
    detectLang,
    setLang,
    mountSwitcher,
    applyPage,
    highlightSwitcher,
    SUPPORTED,
    INDEX,
  };

  document.addEventListener("DOMContentLoaded", () => {
    const lang = detectLang();
    mountSwitcher(document.getElementById("lang-switcher-root"));
    setLang(lang);
  });
})();
