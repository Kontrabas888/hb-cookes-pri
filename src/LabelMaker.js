import UpcA, { isValidUpcA } from "./UpcA";
import React, { useEffect, useMemo, useState } from "react";
import "./LabelMaker.css";

/* ==========================
   КОНСТАНТЫ И ХЕЛПЕРЫ
   ========================== */

const STORAGE_KEY = "hb-label-template-v1";     // последний использованный конфиг
const PROFILES_KEY = "hb-label-profiles-v1";   // список сохранённых профилей
const DEFAULT_LOGO_URL = `${process.env.PUBLIC_URL}/qr-code.png`;
const DOP_LOGO_URL = `${process.env.PUBLIC_URL}/NutsFREE.png`;
const DEFAULT_ORIGIN_ICON_URL = `${process.env.PUBLIC_URL}/HardCanada-NoBack.png`;


// форматирование даты
function formatDate(date, format) {
  if (!date) return "";
  const dd = String(date.getDate()).padStart(2, "0");
  const mm = String(date.getMonth() + 1).padStart(2, "0");
  const yyyy = date.getFullYear();

  switch (format) {
    case "eu":
      return `${dd}.${mm}.${yyyy}`;
    case "iso":
      return `${yyyy}-${mm}-${dd}`;
    case "us":
    default:
      return `${mm}/${dd}/${yyyy}`;
  }
}

const DEFAULT_FONT_SIZES = {
  brand: 11,
  subtitle: 6,
  ingredients: 5.2,
  calories: 5.2,
  dates: 5,
  contacts: 5,
  weight: 10,
  tolerance: 5,
  footer: 4.8,
  note: 4.5,
};

const WEIGHT_PRESETS = [
  {
    id: "45",
    label: "45 г — пряник с рисунком",
    weight: "45g",
    upc: "627146502689",
    tolerance: "+/-5g",
    calories: "Calories: 151 kcal",
  },
  {
    id: "85",
    label: "85 г — пряник-раскраска",
    weight: "85g",
    upc: "627146502672",
    tolerance: "+/-5g",
    calories: "Calories per 100g: 370 kcal",
  },
  {
    id: "custom",
    label: "Свои значения",
  },
];

function normalizeUpcSize(value) {
  return Number.isFinite(value) && value > 0 ? value : 0;
}

// собрать объект конфига из стейта
function buildConfigFromState(state) {
  const {
    brand,
    subtitle,
    ingredients,
    calories,
    storage,
    mfgDate,
    shelfLifeDays,
    dateFormat,
    website,
    email,
    instagram,
    note,
    upc,
    upcSizePercent,
    upcHeightMM,
    weightPreset,
    weight,
    tolerance,
    origin,
    logoSizeMM,
    logoUrl,
    count,
    cols,
    labelWidthMM,
    labelHeightMM,
    topOffsetMM,
    leftOffsetMM,
    horizontalGapMM,
    verticalGapMM,
    badgeUrl,
    badgeSizeMM,
    originIconUrl,
    originIconSizeMM,
    fontSizes,
    } = state;

  return {
    brand,
    subtitle,
    ingredients,
    calories,
    storage,
    mfgDate,
    shelfLifeDays,
    dateFormat,
    website,
    email,
    instagram,
    note,
    upc,
    upcSizePercent,
    upcHeightMM,
    weightPreset,
    weight,
    tolerance,
    origin,
    logoSizeMM,
    logoUrl,
    count,
    cols,
    labelWidthMM,
    labelHeightMM,
    topOffsetMM,
    leftOffsetMM,
    horizontalGapMM,
    verticalGapMM,
    badgeUrl,
    badgeSizeMM,
    originIconUrl,
    originIconSizeMM,
    fontSizes,
  };
}

/* ==========================
   ГЛАВНЫЙ КОМПОНЕНТ
   ========================== */

export default function LabelMaker() {
  /* --- ОСНОВНОЙ ТЕКСТ --- */
  const [brand, setBrand] = useState('"Honey Bunny"');
  const [subtitle, setSubtitle] = useState("Handmade cookies by Olha Moroz");
  const [ingredients, setIngredients] = useState(
    "Ingredients: flour, natural honey, butter, sugar, powdered sugar, eggs, soda, spices (cinnamon, ginger, cloves), food coloring."
  );
  const [calories, setCalories] = useState("Calories: 151 kcal");
  const [storage, setStorage] = useState(
    "Keep in a cool (+18°C (+/-5), dry place (less 75%)."
  );

  /* --- ДАТЫ --- */
  const [mfgDate, setMfgDate] = useState(
    () => formatDate(new Date(), "iso")
  );
  const [shelfLifeDays, setShelfLifeDays] = useState(180);
  const [dateFormat, setDateFormat] = useState("us");

  /* --- КОНТАКТЫ --- */
  const [website, setWebsite] = useState("hb-cookies.com");
  const [email, setEmail] = useState("info@hb-cookies.com");
  const [instagram, setInstagram] = useState("@honey_bunny_canada");
  const [upc, setUpc] = useState("");
  const [upcSizePercent, setUpcSizePercent] = useState(0);
  const [upcHeightMM, setUpcHeightMM] = useState(0);
  const [note, setNote] = useState("‘not for resale’");

  /* --- ВЕС / ПРЕСЕТЫ --- */
  const [weightPreset, setWeightPreset] = useState("45");
  const [weight, setWeight] = useState("45g");
  const [tolerance, setTolerance] = useState("+/-5g");
  const [origin, setOrigin] = useState("Made in CANADA");
  const [fontSizes, setFontSizes] = useState(DEFAULT_FONT_SIZES);

  /* --- ЛОГОТИП / QR --- */
  const [logoUrl, setLogoUrl] = useState(DEFAULT_LOGO_URL);
  const [logoSizeMM, setLogoSizeMM] = useState(18);

// --- ДОП. ЗНАЧОК (иконка "Nut free", vegan и т.п.) ---
  const [badgeUrl, setBadgeUrl] = useState(DOP_LOGO_URL);
  const [badgeSizeMM, setBadgeSizeMM] = useState(11);

  //  — иконка происхождения
  const [originIconUrl, setOriginIconUrl] = useState(DEFAULT_ORIGIN_ICON_URL);
  const [originIconSizeMM, setOriginIconSizeMM] = useState(3);

  /* --- РАСКЛАДКА / КАЛИБРОВКА --- */
  const [count, setCount] = useState(12);
  const [cols, setCols] = useState(3);
  const [labelWidthMM, setLabelWidthMM] = useState(50);
  const [labelHeightMM, setLabelHeightMM] = useState(66);

  const [topOffsetMM, setTopOffsetMM] = useState(5);
  const [leftOffsetMM, setLeftOffsetMM] = useState(5);
  const [horizontalGapMM, setHorizontalGapMM] = useState(2);
  const [verticalGapMM, setVerticalGapMM] = useState(2);

  /* --- ПРОФИЛИ --- */
  const [profiles, setProfiles] = useState([]); // [{id, name, config}]
  const [selectedProfileId, setSelectedProfileId] = useState(null);

  /* ==========================
     ПРОИЗВОДНЫЕ ЗНАЧЕНИЯ
     ========================== */

  const mfgDateObj = useMemo(() => {
    const d = new Date(mfgDate + "T12:00:00");
    return isNaN(d.getTime()) ? null : d;
  }, [mfgDate]);

  const bestBeforeDate = useMemo(() => {
    if (!mfgDateObj) return null;
    const out = new Date(mfgDateObj);
    out.setDate(out.getDate() + Number(shelfLifeDays));
    return isNaN(out.getTime()) ? null : out;
  }, [mfgDateObj, shelfLifeDays]);

  const mfgDateFormatted = useMemo(
    () => formatDate(mfgDateObj, dateFormat),
    [mfgDateObj, dateFormat]
  );
  const bestBeforeFormatted = useMemo(
    () => formatDate(bestBeforeDate, dateFormat),
    [bestBeforeDate, dateFormat]
  );

  const expirationLine = useMemo(
    () => `Expiration date: ${shelfLifeDays} days`,
    [shelfLifeDays]
  );
  const bestBeforeLine = useMemo(
    () => `Best Before: ${bestBeforeFormatted}`,
    [bestBeforeFormatted]
  );

  const labels = useMemo(
    () => Array.from({ length: Math.max(1, Number(count) || 1) }),
    [count]
  );

  /* ==========================
     LOCALSTORAGE: ЗАГРУЗКА
     ========================== */

  useEffect(() => {
    try {
      // последний использованный конфиг
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const data = JSON.parse(raw);

        if (typeof data.logoUrl === "string") setLogoUrl(data.logoUrl);
    if (typeof data.brand === "string") setBrand(data.brand);
        if (typeof data.subtitle === "string") setSubtitle(data.subtitle);
        if (typeof data.ingredients === "string") setIngredients(data.ingredients);
        if (typeof data.calories === "string") setCalories(data.calories);
        if (typeof data.storage === "string") setStorage(data.storage);

          setBadgeUrl(data.badgeUrl || DOP_LOGO_URL);
        if (typeof data.badgeSizeMM === "number") setBadgeSizeMM(data.badgeSizeMM);

        if (data.mfgDate) setMfgDate(data.mfgDate);
        if (typeof data.shelfLifeDays === "number")
          setShelfLifeDays(data.shelfLifeDays);
        if (data.dateFormat) setDateFormat(data.dateFormat);

        if (typeof data.website === "string") setWebsite(data.website);
        if (typeof data.email === "string") setEmail(data.email);
        if (typeof data.instagram === "string") setInstagram(data.instagram);
        setUpc(typeof data.upc === "string" ? data.upc : "");
        setUpcSizePercent(normalizeUpcSize(data.upcSizePercent));
    setUpcHeightMM(Number.isFinite(data.upcHeightMM) ? Math.max(0, data.upcHeightMM) : 0);
        if ("note" in data) setNote(data.note); // допускаем и пустую строку

        if (data.weightPreset) setWeightPreset(data.weightPreset);
        if (data.weight) setWeight(data.weight);
        if (typeof data.tolerance === "string") setTolerance(data.tolerance);
        if (typeof data.origin === "string") setOrigin(data.origin);

        if (typeof data.originIconUrl === "string") setOriginIconUrl(data.originIconUrl);
        if (typeof data.originIconSizeMM === "number")
          setOriginIconSizeMM(data.originIconSizeMM);

        if (typeof data.logoSizeMM === "number")
          setLogoSizeMM(data.logoSizeMM);

        if (Number.isFinite(Number(data.count))) setCount(Math.max(1, Math.floor(Number(data.count))));
        if (typeof data.cols === "number") setCols(data.cols);
        if (typeof data.labelWidthMM === "number")
          setLabelWidthMM(data.labelWidthMM);
        if (typeof data.labelHeightMM === "number")
          setLabelHeightMM(data.labelHeightMM);

        if (typeof data.topOffsetMM === "number")
          setTopOffsetMM(data.topOffsetMM);
        if (typeof data.leftOffsetMM === "number")
          setLeftOffsetMM(data.leftOffsetMM);
        if (typeof data.horizontalGapMM === "number")
          setHorizontalGapMM(data.horizontalGapMM);
        if (typeof data.verticalGapMM === "number")
          setVerticalGapMM(data.verticalGapMM);
        if (data.fontSizes) {
        setFontSizes({
          ...DEFAULT_FONT_SIZES,
          ...data.fontSizes,
        });
}
      }

      // профили
      const rawProfiles = localStorage.getItem(PROFILES_KEY);
      if (rawProfiles) {
        const arr = JSON.parse(rawProfiles);
        if (Array.isArray(arr)) {
          setProfiles(arr);
          if (arr[0]) {
            setSelectedProfileId(arr[0].id);
          }
        }
      }
    } catch (e) {
      console.warn("Failed to load config", e);
    }
  }, []);

  /* ==========================
     LOCALSTORAGE: СОХРАНЕНИЕ
     ========================== */

  const handleSaveSettings = () => {
    const payload = buildConfigFromState({
      brand,
      subtitle,
      ingredients,
      calories,
      storage,
      mfgDate,
      shelfLifeDays,
      dateFormat,
      website,
      email,
      instagram,
      note,
      upc,
      upcSizePercent,
      upcHeightMM,
      weightPreset,
      weight,
      tolerance,
      origin,
      logoSizeMM,
      logoUrl,
      count,
      cols,
      labelWidthMM,
      labelHeightMM,
      topOffsetMM,
      leftOffsetMM,
      horizontalGapMM,
      verticalGapMM,
      badgeUrl,
      badgeSizeMM,
      originIconUrl,
      originIconSizeMM,
      fontSizes,
    });

    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch (e) {
      window.alert("Не удалось сохранить настройки в браузере.");
    }
  };

  /* ==========================
     ЛОГИКА ПРОФИЛЕЙ
     ========================== */

  const saveProfilesToStorage = (next) => {
    try {
      localStorage.setItem(PROFILES_KEY, JSON.stringify(next));
    } catch (e) {
      console.warn("Failed to save profiles", e);
    }
  };

  const handleSaveAsNewProfile = () => {
    const name = window.prompt(
      "Название профиля (например: 15 шт 50x66 / 18 шт 39x64):"
    );
    if (!name) return;

    const config = buildConfigFromState({
      brand,
      subtitle,
      ingredients,
      calories,
      storage,
      mfgDate,
      shelfLifeDays,
      dateFormat,
      website,
      email,
      instagram,
      note,
      upc,
      upcSizePercent,
      upcHeightMM,
      weightPreset,
      weight,
      tolerance,
      origin,
      logoSizeMM,
      logoUrl,
      count,
      cols,
      labelWidthMM,
      labelHeightMM,
      topOffsetMM,
      leftOffsetMM,
      horizontalGapMM,
      verticalGapMM,
      badgeUrl,
      badgeSizeMM,
      originIconUrl,
      originIconSizeMM,
      fontSizes,
    });

    const newProfile = {
      id: Date.now().toString(),
      name,
      config,
    };

    const next = [...profiles, newProfile];
    setProfiles(next);
    setSelectedProfileId(newProfile.id);
    saveProfilesToStorage(next);
  };

  const handleApplyProfile = (id) => {
    setSelectedProfileId(id);
    const profile = profiles.find((p) => p.id === id);
    if (!profile) return;
    const cfg = profile.config || {};

    if (typeof cfg.logoUrl === "string") setLogoUrl(cfg.logoUrl);
    if (typeof cfg.brand === "string") setBrand(cfg.brand);
    if (typeof cfg.subtitle === "string") setSubtitle(cfg.subtitle);
    if (typeof cfg.ingredients === "string") setIngredients(cfg.ingredients);
    if (typeof cfg.calories === "string") setCalories(cfg.calories);
    if (typeof cfg.storage === "string") setStorage(cfg.storage);

    if (cfg.mfgDate) setMfgDate(cfg.mfgDate);
    if (typeof cfg.shelfLifeDays === "number")
      setShelfLifeDays(cfg.shelfLifeDays);
    if (cfg.dateFormat) setDateFormat(cfg.dateFormat);

    if (typeof cfg.website === "string") setWebsite(cfg.website);
    if (typeof cfg.email === "string") setEmail(cfg.email);
    if (typeof cfg.instagram === "string") setInstagram(cfg.instagram);
    setUpc(typeof cfg.upc === "string" ? cfg.upc : "");
    setUpcSizePercent(normalizeUpcSize(cfg.upcSizePercent));
    setUpcHeightMM(Number.isFinite(cfg.upcHeightMM) ? Math.max(0, cfg.upcHeightMM) : 0);
    if ("note" in cfg) setNote(cfg.note);

    if (cfg.weightPreset) setWeightPreset(cfg.weightPreset);
    if (cfg.weight) setWeight(cfg.weight);
    if (typeof cfg.tolerance === "string") setTolerance(cfg.tolerance);
    if (typeof cfg.origin === "string") setOrigin(cfg.origin);

    if (typeof cfg.badgeUrl === "string") setBadgeUrl(cfg.badgeUrl);
    if (typeof cfg.badgeSizeMM === "number") setBadgeSizeMM(cfg.badgeSizeMM);

    if (typeof cfg.originIconUrl === "string") setOriginIconUrl(cfg.originIconUrl);
    if (typeof cfg.originIconSizeMM === "number")
      setOriginIconSizeMM(cfg.originIconSizeMM);

    if (typeof cfg.logoSizeMM === "number") setLogoSizeMM(cfg.logoSizeMM);

    if (Number.isFinite(Number(cfg.count))) setCount(Math.max(1, Math.floor(Number(cfg.count))));
    if (typeof cfg.cols === "number") setCols(cfg.cols);
    if (typeof cfg.labelWidthMM === "number")
      setLabelWidthMM(cfg.labelWidthMM);
    if (typeof cfg.labelHeightMM === "number")
      setLabelHeightMM(cfg.labelHeightMM);
    if (typeof cfg.topOffsetMM === "number") setTopOffsetMM(cfg.topOffsetMM);
    if (typeof cfg.leftOffsetMM === "number") setLeftOffsetMM(cfg.leftOffsetMM);
    if (typeof cfg.horizontalGapMM === "number")
      setHorizontalGapMM(cfg.horizontalGapMM);
    if (typeof cfg.verticalGapMM === "number")
      setVerticalGapMM(cfg.verticalGapMM);
    if (cfg.fontSizes) {
      setFontSizes({
        ...DEFAULT_FONT_SIZES,
        ...cfg.fontSizes,
      });
    }
  };

  const handleUpdateCurrentProfile = () => {
    if (!selectedProfileId) return;
    const idx = profiles.findIndex((p) => p.id === selectedProfileId);
    if (idx === -1) return;

    const config = buildConfigFromState({
      brand,
      subtitle,
      ingredients,
      calories,
      storage,
      mfgDate,
      shelfLifeDays,
      dateFormat,
      website,
      email,
      instagram,
      note,
      upc,
      upcSizePercent,
      upcHeightMM,
      weightPreset,
      weight,
      tolerance,
      origin,
      logoSizeMM,
      logoUrl,
      count,
      cols,
      labelWidthMM,
      labelHeightMM,
      topOffsetMM,
      leftOffsetMM,
      horizontalGapMM,
      verticalGapMM,
      badgeUrl,
      badgeSizeMM,
      originIconUrl,
      originIconSizeMM,
      fontSizes,
    });

    const next = [...profiles];
    next[idx] = { ...next[idx], config };
    setProfiles(next);
    saveProfilesToStorage(next);
  };

  const handleDeleteProfile = () => {
    if (!selectedProfileId) return;
    if (!window.confirm("Точно удалить этот профиль?")) return;

    const next = profiles.filter((p) => p.id !== selectedProfileId);
    setProfiles(next);
    saveProfilesToStorage(next);
    setSelectedProfileId(next[0]?.id || null);
  };

  /* ==========================
     ПРОЧИЕ ХЕНДЛЕРЫ
     ========================== */

  const handleWeightChange = (value) => {
    if (value !== weight) {
      setUpc("");
      setWeightPreset("custom");
    }
    setWeight(value);
  };

  const handleWeightPresetChange = (id) => {
    setWeightPreset(id);
    const preset = WEIGHT_PRESETS.find((p) => p.id === id);
    setUpc(preset?.upc ?? "");
    if (!preset?.weight) return;

    setWeight(preset.weight);
    if (preset.tolerance) setTolerance(preset.tolerance);
    if (preset.calories) setCalories(preset.calories);
  };

  const retail = upc !== "" || weightPreset === "custom";
  const validUpc = isValidUpcA(upc);
  const effectiveUpcSize = upcSizePercent || 80;
  const upcError = upc !== "" && !validUpc
    ? "Введите 12 цифр UPC‑A с верной контрольной цифрой."
    : "";

  const handlePrint = () => {
    if (!upcError) window.print();
  };

  const handleReset = () => {
    localStorage.removeItem(STORAGE_KEY);
    // профили НЕ трогаем, чтобы не потерять настройки листов
    window.location.reload();
  };

  /* ==========================
     РЕНДЕР
     ========================== */

  return (
    <div className="label-page">
      {/* Верхний блок: заголовок + кнопки */}
      <div className="label-header print-hide">
        <div>
          <h1 className="label-title">HB Cookies — генератор этикеток</h1>
          <p className="label-subtitle">
            Изменения применяются ко всем этикеткам. Сохранение — по кнопке.
          </p>
        </div>

        <div className="label-header-buttons">
          <button className="btn" onClick={handleSaveSettings}>Сохранить настройки</button>
          <button className="btn btn-primary" onClick={handlePrint} disabled={Boolean(upcError)}>
            Печать
          </button>
          <button className="btn btn-danger" onClick={handleReset}>
            Сбросить по умолчанию
          </button>
        </div>
      </div>

      {/* Левая колонка — панель, правая — предпросмотр */}
      <div className="label-layout">
        <div className="label-controls print-hide">
          {/* Профили */}
          <Panel title="Шаблоны листов (профили)">
            <div className="field">
              <div className="field-label">Выбрать профиль</div>
              <select
                className="field-input"
                value={selectedProfileId || ""}
                onChange={(e) => handleApplyProfile(e.target.value)}
              >
                <option value="">– не выбран –</option>
                {profiles.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="adjust-row">
              <button
                type="button"
                className="btn btn-small"
                onClick={handleSaveAsNewProfile}
              >
                Сохранить как новый
              </button>
              <button
                type="button"
                className="btn btn-small"
                onClick={handleUpdateCurrentProfile}
                disabled={!selectedProfileId}
              >
                Обновить выбранный
              </button>
              <button
                type="button"
                className="btn btn-small"
                onClick={handleDeleteProfile}
                disabled={!selectedProfileId}
              >
                Удалить
              </button>
            </div>
          </Panel>

          <Panel title="Розничный штрихкод">
            <label className="field">
              <span className="field-label">UPC‑A</span>
              <input
                className="field-input"
                type="text"
                inputMode="numeric"
                value={upc}
                onChange={event => setUpc(event.target.value.replace(/\s/g, ""))}
                aria-invalid={Boolean(upcError)}
                aria-describedby="upc-help"
              />
            </label>
            <p className="upc-help" id="upc-help" role={upcError ? "alert" : undefined}>
              {upcError || "Выберите пресет по весу или введите 12 цифр вручную. Пустое поле скрывает UPC‑A."}
            </p>
            <ul className="upc-catalog">
              {WEIGHT_PRESETS.filter(preset => preset.upc).map(preset => (
                <li key={preset.id}>{preset.label} · <code>{preset.upc}</code></li>
              ))}
            </ul>
            <label className="field">
              <span className="field-label">
                Ширина с белыми полями · {(37.29 * effectiveUpcSize / 100).toFixed(2)} мм
              </span>
              <input type="range" min="1.34" max={Math.max(160, effectiveUpcSize)} step="0.1"
                aria-label="Ширина UPC-A" value={effectiveUpcSize}
                onChange={event => setUpcSizePercent(Number(event.target.value))} />
            </label>
            <label className="field">
              <span className="field-label">
                Высота с цифрами · {(upcHeightMM || 20.856).toFixed(2)} мм
              </span>
              <input type="range" min="0.5" max={Math.max(50, upcHeightMM)} step="0.5"
                aria-label="Высота UPC-A"
                value={upcHeightMM || 20.856}
                onChange={event => setUpcHeightMM(Number(event.target.value))} />
            </label>
            <AdjustInput label="Ширина UPC‑A, мм"
              value={Number((37.29 * effectiveUpcSize / 100).toFixed(2))}
              onChange={value => setUpcSizePercent(value / 37.29 * 100)}
              step={0.5} min={0.5} />
            <AdjustInput label="Высота UPC‑A, мм"
              value={upcHeightMM || 20.856}
              onChange={setUpcHeightMM} step={0.5} min={0.5} />
          </Panel>

          {/* Основные данные */}
          <Panel title="Основные данные">
            <LabeledInput
              label="Бренд / Название"
              value={brand}
              onChange={setBrand}
            />
            <LabeledInput
              label="Подзаголовок"
              value={subtitle}
              onChange={setSubtitle}
            />
            <LabeledTextarea
              label="Ингредиенты"
              value={ingredients}
              onChange={setIngredients}
            />
          </Panel>

          {/* Даты */}
          <Panel title="Даты и срок годности">
            <LabeledInput
              type="date"
              label="Дата изготовления (исходная)"
              value={mfgDate}
              onChange={setMfgDate}
            />
            <LabeledInput
              type="number"
              label="Срок годности, дней"
              value={String(shelfLifeDays)}
              onChange={(v) => setShelfLifeDays(Number(v) || 0)}
            />

            <div className="field">
              <div className="field-label">Формат даты</div>
              <select
                className="field-input"
                value={dateFormat}
                onChange={(e) => setDateFormat(e.target.value)}
              >
                <option value="us">MM/DD/YYYY (US)</option>
                <option value="eu">DD.MM.YYYY (EU)</option>
                <option value="iso">YYYY-MM-DD (ISO)</option>
              </select>
            </div>

            <ReadOnlyField
              label="Дата изготовления (на этикетке)"
              value={mfgDateFormatted}
            />
            <ReadOnlyField label="Expiration" value={expirationLine} />
            <ReadOnlyField label="Best Before" value={bestBeforeLine} />
          </Panel>

          {/* Контакты */}
          <Panel title={retail ? "Контакты" : "Контакты и пометки"}>
            <LabeledInput
              label="Website"
              value={website}
              onChange={setWebsite}
            />
            <LabeledInput label="Mail" value={email} onChange={setEmail} />
            {!retail && (<>
              <LabeledInput
                label="Instagram"
                value={instagram}
                onChange={setInstagram}
              />
              <LabeledInput label="Примечание" value={note} onChange={setNote} />
            </>)}
          </Panel>

          <Panel title="Размер текста">
            <AdjustInput
              label="Бренд"
              value={fontSizes.brand}
              onChange={(v) => setFontSizes((p) => ({ ...p, brand: v }))}
              step={0.5}
              min={3}
            />

            <AdjustInput
              label="Подзаголовок"
              value={fontSizes.subtitle}
              onChange={(v) => setFontSizes((p) => ({ ...p, subtitle: v }))}
              step={0.5}
              min={3}
            />

            <AdjustInput
              label="Ингредиенты"
              value={fontSizes.ingredients}
              onChange={(v) => setFontSizes((p) => ({ ...p, ingredients: v }))}
              step={0.2}
              min={3}
            />

            <AdjustInput
              label="Калории / Storage"
              value={fontSizes.calories}
              onChange={(v) => setFontSizes((p) => ({ ...p, calories: v }))}
              step={0.2}
              min={3}
            />

            <AdjustInput
              label="Даты"
              value={fontSizes.dates}
              onChange={(v) => setFontSizes((p) => ({ ...p, dates: v }))}
              step={0.2}
              min={3}
            />

            <AdjustInput
              label="Контакты"
              value={fontSizes.contacts}
              onChange={(v) => setFontSizes((p) => ({ ...p, contacts: v }))}
              step={0.2}
              min={3}
            />

            <AdjustInput
              label="Вес"
              value={fontSizes.weight}
              onChange={(v) => setFontSizes((p) => ({ ...p, weight: v }))}
              step={0.5}
              min={3}
            />

            <AdjustInput
              label="Допуск веса"
              value={fontSizes.tolerance}
              onChange={(v) => setFontSizes((p) => ({ ...p, tolerance: v }))}
              step={0.2}
              min={3}
            />

            <AdjustInput
              label={retail ? "Происхождение" : "Низ этикетки"}
              value={fontSizes.footer}
              onChange={(v) => setFontSizes((p) => ({ ...p, footer: v }))}
              step={0.2}
              min={3}
            />

            {!retail && (<>
              <AdjustInput
                label="Примечание"
                value={fontSizes.note}
                onChange={(v) => setFontSizes((p) => ({ ...p, note: v }))}
                step={0.2}
                min={3}
              />
            </>)}
          </Panel>

          {/* Вес и происхождение */}
          <Panel title="Вес, происхождение и пресеты">
            <div className="field">
              <div className="field-label">Пресет по весу</div>
              <select
                className="field-input"
                value={upc || weightPreset === "custom" ? weightPreset : ""}
                aria-label="Пресет по весу"
                onChange={(e) => handleWeightPresetChange(e.target.value)}
              >
                <option value="" disabled>Выберите вес товара</option>
                {WEIGHT_PRESETS.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.label}
                  </option>
                ))}
              </select>
            </div>

            <LabeledInput label="Вес" value={weight} onChange={handleWeightChange} />
            <LabeledInput
              label="Допуск веса"
              value={tolerance}
              onChange={setTolerance}
            />
            <LabeledInput
              label="Калорийность"
              value={calories}
              onChange={setCalories}
            />
            <LabeledInput
              label="Страна / происхождение"
              value={origin}
              onChange={setOrigin}
            />
              <LabeledInput
                label="URL иконки происхождения"
                value={originIconUrl}
                onChange={setOriginIconUrl}
              />
              <AdjustInput
                label="Размер иконки происхождения, мм"
                value={originIconSizeMM}
                onChange={setOriginIconSizeMM}
                step={0.5}
                min={0.5}
              />
          </Panel>

          {/* Логотип / QR */}
          <Panel title="Логотип / QR">
            <LabeledInput
              label="URL логотипа / QR"
              value={logoUrl}
              onChange={setLogoUrl}
            />
            <AdjustInput
              label="Размер QR, мм"
              value={logoSizeMM}
              onChange={setLogoSizeMM}
              step={0.5}
              min={0.5}
            />
          </Panel>

          <Panel title="Доп. значок (NutFree)">
            <LabeledInput
              label="URL значка"
              value={badgeUrl}
              onChange={setBadgeUrl}
            />
            <AdjustInput
              label="Размер значка, мм"
              value={badgeSizeMM}
              onChange={setBadgeSizeMM}
              step={0.5}
              min={0.5}
            />
          </Panel>

          {/* Раскладка / калибровка */}
          <Panel title="Печать, раскладка и калибровка">
            <LabeledInput
              type="number"
              label="Количество этикеток"
              value={String(count)}
              onChange={value => setCount(Math.max(1, Math.floor(Number(value) || 1)))}
            />
            <LabeledInput
              type="number"
              label="Колонок на странице"
              value={String(cols)}
              onChange={(v) => setCols(Math.max(1, Number(v) || 1))}
            />

            <div className="field-row">
              <LabeledInput
                type="number"
                label="Ширина этикетки, мм"
                value={String(labelWidthMM)}
                onChange={(v) =>
                  setLabelWidthMM(Math.max(0.5, Number(v) || 0.5))
                }
              />
              <LabeledInput
                type="number"
                label="Высота этикетки, мм"
                value={String(labelHeightMM)}
                onChange={(v) =>
                  setLabelHeightMM(Math.max(0.5, Number(v) || 0.5))
                }
              />
            </div>

            <AdjustInput
              label="Отступ сверху, мм"
              value={topOffsetMM}
              onChange={setTopOffsetMM}
              step={0.2}
              min={0}
            />
            <AdjustInput
              label="Отступ слева, мм"
              value={leftOffsetMM}
              onChange={setLeftOffsetMM}
              step={0.2}
              min={0}
            />
            <AdjustInput
              label="Расстояние между колонками, мм"
              value={horizontalGapMM}
              onChange={setHorizontalGapMM}
              step={0.2}
              min={0}
            />
            <AdjustInput
              label="Расстояние между рядами, мм"
              value={verticalGapMM}
              onChange={setVerticalGapMM}
              step={0.2}
              min={0}
            />

          </Panel>
        </div>

        {/* ПРЕДПРОСМОТР / ПЕЧАТЬ */}
        <div className="label-preview">
          <div className={`label-sheet${upcError ? " print-hide" : ""}`}>
            <div
              className="label-grid"
              style={{
                gridTemplateColumns: `repeat(${cols}, auto)`,
                paddingTop: `${topOffsetMM}mm`,
                paddingLeft: `${leftOffsetMM}mm`,
                columnGap: `${horizontalGapMM}mm`,
                rowGap: `${verticalGapMM}mm`,
              }}
            >
              {labels.map((_, i) => (
                <LabelCard
                  key={i}
                  brand={brand}
                  subtitle={subtitle}
                  ingredients={ingredients}
                  calories={calories}
                  storage={storage}
                  expirationLine={expirationLine}
                  bestBeforeLine={bestBeforeLine}
                  website={website}
                  email={email}
                  instagram={instagram}
                  note={note}
                  retail={retail}
                  upc={validUpc ? upc : ""}
                  upcSizePercent={effectiveUpcSize}
                  upcHeightMM={upcHeightMM || 20.856}
                  weight={weight}
                  tolerance={tolerance}
                  origin={origin}
                  mfgDateFormatted={mfgDateFormatted}
                  logoUrl={logoUrl}
                  logoSizeMM={logoSizeMM}
                  widthMM={labelWidthMM}
                  heightMM={labelHeightMM}
                  badgeUrl={badgeUrl}
                  badgeSizeMM={badgeSizeMM}
                  originIconUrl={originIconUrl}
                  originIconSizeMM={originIconSizeMM}
                  fontSizes={fontSizes}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ==========================
   ВСПОМОГАТЕЛЬНЫЕ КОМПОНЕНТЫ
   ========================== */

function Panel({ title, children }) {
  return (
    <div className="panel">
      <div className="panel-title">{title}</div>
      <div className="panel-body">{children}</div>
    </div>
  );
}

function LabeledInput({ label, value, onChange, type = "text" }) {
  return (
    <div className="field">
      <div className="field-label">{label}</div>
      <input
        type={type}
        className="field-input"
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
    </div>
  );
}

function LabeledTextarea({ label, value, onChange }) {
  return (
    <div className="field">
      <div className="field-label">{label}</div>
      <textarea
        className="field-input textarea"
        rows={3}
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
    </div>
  );
}

function ReadOnlyField({ label, value }) {
  return (
    <div className="field">
      <div className="field-label">{label}</div>
      <div className="field-readonly">{value}</div>
    </div>
  );
}

function AdjustInput({ label, value, onChange, step = 0.5, min = 0, max = Infinity }) {
  const num = Number(value) || 0;

  const update = (next) => {
  const raw = Math.min(max, Math.max(min, Number(next)));
  const rounded = Number(raw.toFixed(2)); // ← ВОТ ЭТО ВАЖНО
  onChange(rounded);
};

  return (
    <div className="field">
      <div className="field-label">{label}</div>
      <div className="adjust-row">
        <button
          type="button"
          className="btn btn-small"
          onClick={() => update(num - step)}
        >
          -
        </button>
        <input
          type="number"
          className="field-input"
          value={String(num)}
          onChange={(e) => update(e.target.value)}
          step={step}
          min={min}
          max={Number.isFinite(max) ? max : undefined}
        />
        <button
          type="button"
          className="btn btn-small"
          disabled={num >= max}
          onClick={() => update(num + step)}
        >
          +
        </button>
      </div>
    </div>
  );
}

/* карточка этикетки */

function LabelCard({
  brand,
  subtitle,
  ingredients,
  calories,
  storage,
  expirationLine,
  bestBeforeLine,
  website,
  email,
  instagram,
  note,
  upc,
  retail,
  upcSizePercent,
  upcHeightMM,
  weight,
  tolerance,
  origin,
  mfgDateFormatted,
  logoUrl,
  logoSizeMM,
  widthMM,
  heightMM,
  badgeUrl,
  badgeSizeMM,
  originIconUrl,
  originIconSizeMM,
  fontSizes,
}) {
  const weightBlock = (
    <div className="hb-label-weight">
      <div className="hb-label-weight-main"
        style={{ fontSize: `${fontSizes?.weight ?? DEFAULT_FONT_SIZES.weight}px` }}>
        {weight}
      </div>
      <div className="hb-label-weight-tolerance"
        style={{ fontSize: `${fontSizes?.tolerance ?? DEFAULT_FONT_SIZES.tolerance}px` }}>
        {tolerance}
      </div>
    </div>
  );

  return (
    <div
      className={`hb-label-card${retail ? " hb-label-card-retail" : ""}`}
      style={{ width: `${widthMM}mm`, height: `${heightMM}mm` }}
    >
      {/* верх */}
      <div className="hb-label-header">
        <div
          className="hb-label-brand"
          style={{ fontSize: `${fontSizes?.brand ?? DEFAULT_FONT_SIZES.brand}px` }}
        >
          {brand}
        </div>
          <div
            className="hb-label-subtitle"
            style={{ fontSize: `${fontSizes?.subtitle ?? DEFAULT_FONT_SIZES.subtitle}px` }}
          >
            {subtitle}
        </div>
      </div>

      {/* тело */}
      <div className="hb-label-body">
        <div className="hb-label-body-left">
          <div
            className="hb-label-ingredients"
            style={{ fontSize: `${fontSizes?.ingredients ?? DEFAULT_FONT_SIZES.ingredients}px` }}
          >
            {ingredients}
          </div>
          
          <div className="hb-label-calories"
            style={{ fontSize: `${fontSizes?.calories ?? DEFAULT_FONT_SIZES.calories}px` }}>
            {calories}
            <br />
            {storage}
          </div>

            <div
              className="hb-label-dates"
              style={{ fontSize: `${fontSizes?.dates ?? DEFAULT_FONT_SIZES.dates}px` }}
          >
            {`Expiration date: ${shelfLifeDaysFromLine(expirationLine)}`}
            <br />
            {bestBeforeLine}
            <br />
            {`Mfg date: ${mfgDateFormatted}`}
          </div>

          <div
            className="hb-label-contacts"
            style={{ fontSize: `${fontSizes?.contacts ?? DEFAULT_FONT_SIZES.contacts}px` }}
          >
            {`Website: ${website}`}
            <br />
            {`Mail: ${email}`}
          </div>
          {retail && origin && (
            <div className="hb-label-retail-origin"
              style={{ fontSize: `${fontSizes?.footer ?? DEFAULT_FONT_SIZES.footer}px` }}>
              <span>{origin}</span>
              {originIconUrl && (
                <img className="hb-origin-icon" src={originIconUrl} alt="Origin"
                  style={{ width: `${originIconSizeMM}mm` }} />
              )}
            </div>
          )}
        </div>

        {!retail && badgeUrl && (
          <div className="hb-label-body-center">
            <div
              className="hb-label-badge"
              style={{
                width: `${badgeSizeMM}mm`,
                height: `${badgeSizeMM}mm`,
              }}
            >
              <img src={badgeUrl} alt={badgeUrl === DOP_LOGO_URL ? "NUTS FREE" : "Значок продукта"} />
            </div>
          </div>
        )}

        {!retail && (
          <div className="hb-label-body-right">
            {!retail && logoUrl && (
              <div
                className="hb-label-qr"
                style={{
                  width: `${logoSizeMM}mm`,
                  height: `${logoSizeMM}mm`,
                }}
              >
                <img src={logoUrl} alt="QR" />
              </div>
            )}

            {weightBlock}
          </div>
        )}
      </div>

      {/* низ */}
      {!retail && <div className="hb-label-footer">
        {!retail && instagram && (
          <div style={{ fontSize: `${fontSizes?.footer ?? DEFAULT_FONT_SIZES.footer}px` }}>
            {instagram}
          </div>
                )}
        {!retail && (
        <div
          className="hb-origin"
          style={{ fontSize: `${fontSizes?.footer ?? DEFAULT_FONT_SIZES.footer}px` }}
                >
          <span>{origin}</span>
          {originIconUrl && (
            <img
              className="hb-origin-icon"
              src={originIconUrl}
              alt="Origin"
              style={{ width: `${originIconSizeMM}mm` }}
            />
          )}
        </div>

        )}
        {!retail && note && (
          <div
            className="hb-label-note"
            style={{ fontSize: `${fontSizes?.note ?? DEFAULT_FONT_SIZES.note}px` }}
          >
            {note}
          </div>
        )}
      </div>}
      {retail && (
        <div className="hb-label-retail-barcode">
          {logoUrl && (
            <img className="hb-label-retail-qr" src={logoUrl}
              alt="QR" style={{ width: `${logoSizeMM}mm` }} />
          )}
          {upc ? (
            <UpcA value={upc} sizePercent={upcSizePercent} heightMM={upcHeightMM} />
          ) : (
            <div className="hb-label-upc" aria-hidden="true"
              style={{
                width: `${37.29 * upcSizePercent / 100}mm`,
                height: `${upcHeightMM}mm`,
              }} />
          )}
          <div className="hb-label-retail-weight">
            {badgeUrl && (
              <img className="hb-label-retail-badge" src={badgeUrl}
                alt={badgeUrl === DOP_LOGO_URL ? "NUTS FREE" : "Значок продукта"}
                style={{ width: `${badgeSizeMM}mm` }} />
            )}
            {weightBlock}
          </div>
        </div>
      )}
    </div>
  );
}

function shelfLifeDaysFromLine(line) {
  const m = String(line).match(/(\d+)\s*days/);
  return m ? `${m[1]} days` : line;
}
