type TagFix = {
  region?: string;
  district?: string;
};

type DistrictFallback = TagFix & {
  district: string;
};

// применяется только если у точки нет тега addr:region
const regionFallbacks: Record<string, string> = {
  "Минск": "Мінск",
  "Шумилино": "Віцебская вобласць",
  "Витебск": "Віцебская вобласць",
  "Чашники": "Віцебская вобласць",
};

// применяется только если у точки нет тега addr:district;
// region проставляется безусловно внутри этой ветки
const districtFallbacks: Record<string, DistrictFallback> = {
  "Минск": { district: "Мінск" },
  "Шумилино": { district: "Шумілінскі раён" },
  "Витебск": { district: "Віцебскі раён" },
  "Гомель": { district: "Гомельскі раён" }, // не входит в состав района
  "Брест": { district: "Брэсцкі раён" }, // не входит в состав района
  "Новополоцк": {
    district: "Полацкі раён", // город не подчиняется району, полоцкий его только окружает
    region: "Віцебская вобласць",
  },
  "Гродно": { district: "Гродзенскі раён" }, // не входит в состав района
  "Могилёв": { district: "Магілёўскі раён" }, // не входит в состав района
  "Потейки": { district: "Капыльскі раён" },
  "Жодино": { district: "Смалявіцкі раён" }, // без комментариев
  "Пинск": { district: "Пінскі раён" }, // аналогично
  "Барановичи": { district: "Баранавіцкі раён" }, // аналогично
  "Бобруйск": { district: "Бабруйскі раён" }, // аналогично
};

// безусловные правки — применяются всегда
const tagFixes: Record<string, TagFix> = {
  // в одном случае какие-то проблемы с названиями в источнике
  "Будогощь": { region: "Магілёўская вобласць", district: "Мсціслаўскі раён" },
};

// в одном случае район указан неверно
const districtRenames: Record<string, string> = {
  "Мёрскі раён": "Міёрскі раён",
};

/** Applies known corrections and fallbacks to settlement region and district tags. */
export function applyTagFixes ( tags: Record<string, unknown> ): void {
  const nameRu = typeof tags[ "name:ru" ] === "string" ? tags[ "name:ru" ] : undefined;

  if ( nameRu !== undefined ) {
    const fix = tagFixes[ nameRu ];

    if ( fix?.region !== undefined ) {
      tags[ "addr:region" ] = fix.region;
    }
    if ( fix?.district !== undefined ) {
      tags[ "addr:district" ] = fix.district;
    }
  }

  if ( !( "addr:region" in tags ) && nameRu !== undefined ) {
    const region = regionFallbacks[ nameRu ];

    if ( region !== undefined ) {
      tags[ "addr:region" ] = region;
    }
  }

  if ( !( "addr:district" in tags ) && nameRu !== undefined ) {
    const fallback = districtFallbacks[ nameRu ];

    if ( fallback !== undefined ) {
      if ( fallback.region !== undefined ) {
        tags[ "addr:region" ] = fallback.region;
      }
      tags[ "addr:district" ] = fallback.district;
    }
  }

  const district = tags[ "addr:district" ];
  const renamed = typeof district === "string" ? districtRenames[ district ] : undefined;

  if ( renamed !== undefined ) {
    tags[ "addr:district" ] = renamed;
  }
}
