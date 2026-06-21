export type WorkItem = {
  id: string;
  title: string;
  description: string;
  date?: string;
  image?: {
    url: string;
    width?: number;
    height?: number;
  };
};

export type AvailabilityStatus = string | string[];

export type AvailabilityItem = {
  id: string;
  date: string;
  status: AvailabilityStatus;
  statusSelect?: AvailabilityStatus;
  note: string;
};

export type Profile = {
  name: string;
  title: string;
  message: string;
  association: string[];
  licenses: string[];
  specialties: string[];
  image?: {
    url: string;
    width?: number;
    height?: number;
  };
};

type EditableTextList = string | Array<string | { text?: string; title?: string; name?: string }>;

type EditableProfile = Omit<Profile, "association" | "licenses" | "specialties"> & {
  association: EditableTextList;
  licenses: EditableTextList;
  specialties: EditableTextList;
};

type MicroCMSListResponse<T> = {
  contents: T[];
  totalCount?: number;
  limit?: number;
  offset?: number;
};

const serviceDomain = process.env.MICROCMS_SERVICE_DOMAIN;
const apiKey = process.env.MICROCMS_API_KEY;

async function fetchMicroCMS<T>(endpoint: string): Promise<T | null> {
  if (!serviceDomain || !apiKey) return null;

  let response: Response;

  try {
    response = await fetch(
      `https://${serviceDomain}.microcms.io/api/v1/${endpoint}`,
      {
        headers: {
          "X-MICROCMS-API-KEY": apiKey
        },
        next: { revalidate: 300 }
      }
    );
  } catch {
    console.warn(`microCMS request failed: ${endpoint}`);
    return null;
  }

  if (!response.ok) {
    console.warn(`microCMS request failed: ${endpoint}`);
    return null;
  }

  return response.json() as Promise<T>;
}

export async function getProfile(): Promise<Profile> {
  const data = await fetchMicroCMS<EditableProfile | MicroCMSListResponse<EditableProfile>>(
    "profile?limit=1"
  );

  if (data && "contents" in data) {
    return normalizeProfile(data.contents[0] ?? fallbackProfile);
  }

  return normalizeProfile(data ?? fallbackProfile);
}

export async function getWorks(): Promise<WorkItem[]> {
  const data = await fetchMicroCMS<MicroCMSListResponse<WorkItem>>(
    "works?orders=-date&limit=6"
  );
  return data?.contents?.length ? data.contents : fallbackWorks;
}

export async function getAvailability(): Promise<AvailabilityItem[]> {
  const firstPage = await fetchMicroCMS<MicroCMSListResponse<AvailabilityItem>>(
    "availability?orders=date&limit=100&offset=0"
  );

  if (!firstPage?.contents?.length) return fallbackAvailability;

  const totalCount = firstPage.totalCount ?? firstPage.contents.length;
  const pages = [firstPage.contents];

  for (let offset = 100; offset < totalCount; offset += 100) {
    const page = await fetchMicroCMS<MicroCMSListResponse<AvailabilityItem>>(
      `availability?orders=date&limit=100&offset=${offset}`
    );
    if (page?.contents?.length) pages.push(page.contents);
  }

  return pages.flat();
}

export const statusLabel: Record<string, string> = {
  available: "対応可",
  afternoon: "予定あり",
  consult: "予定あり",
  unavailable: "対応不可",
  working: "予定あり",
  対応可: "対応可",
  午後相談可: "予定あり",
  要相談: "予定あり",
  対応不可: "対応不可",
  作業予定あり: "予定あり",
  予定あり: "予定あり"
};

export const statusClass: Record<string, string> = {
  available: "statusAvailable",
  afternoon: "statusWorking",
  consult: "statusWorking",
  unavailable: "statusUnavailable",
  working: "statusWorking",
  対応可: "statusAvailable",
  午後相談可: "statusWorking",
  要相談: "statusWorking",
  対応不可: "statusUnavailable",
  作業予定あり: "statusWorking",
  予定あり: "statusWorking"
};

export function getAvailabilityStatus(item?: AvailabilityItem) {
  const value = normalizeStatusValue(item?.statusSelect || item?.status || "予定あり");
  const label = statusLabel[value] ?? normalizeAvailabilityLabel(value);
  return {
    value,
    label,
    className: statusClass[value] ?? getStatusClassFromLabel(label)
  };
}

function normalizeStatusValue(value: AvailabilityStatus) {
  if (Array.isArray(value)) return value[0] ?? "予定あり";
  return value;
}

function normalizeAvailabilityLabel(value: string) {
  if (value.includes("不可")) return "対応不可";
  if (value.includes("対応可")) return "対応可";
  return "予定あり";
}

function getStatusClassFromLabel(value: string) {
  if (value.includes("不可")) return "statusUnavailable";
  if (value.includes("対応可")) return "statusAvailable";
  return "statusWorking";
}

function normalizeProfile(profile: EditableProfile): Profile {
  return {
    ...profile,
    association: normalizeTextList(profile.association),
    licenses: normalizeTextList(profile.licenses),
    specialties: normalizeTextList(profile.specialties)
  };
}

function normalizeTextList(items: EditableTextList = []): string[] {
  if (typeof items === "string") {
    return items
      .split(/\r?\n/)
      .map((item) => item.trim())
      .filter(Boolean);
  }

  return items
    .map((item) => {
      if (typeof item === "string") return item;
      return item.text ?? item.title ?? item.name ?? "";
    })
    .map((item) => item.trim())
    .filter(Boolean);
}

const fallbackProfile: Profile = {
  name: "淡嶋 良",
  title: "あわしま電気管理",
  message:
    "高圧受電設備の保安管理・電気点検を中心に、内容を伺ったうえで対応可能な範囲を正直にお伝えします。まずは状況をお聞かせください。",
  association: [
    "公益社団法人 東京電気管理技術者協会 東京第7080号",
    "中部第121001894号"
  ],
  licenses: [
    "第2種電気主任技術者",
    "第1種電気工事士",
    "エネルギー管理士",
    "高圧・特別高圧電気取扱業務証",
    "危険物取扱者 丙種・乙種1・2・3・4・5・6類",
    "簿記3級"
  ],
  specialties: [
    "電気関係全般",
    "各種装置類の制御・シーケンス",
    "PLC・タッチパネルソフト構築",
    "生産ライン工程分析・改善"
  ]
};

const fallbackWorks: WorkItem[] = [
  {
    id: "sample-1",
    title: "高圧受電設備の点検",
    description: "キュービクルまわりの状態確認、点検項目の確認を行います。",
    date: "2026-06-01"
  },
  {
    id: "sample-2",
    title: "制御盤まわりの確認",
    description: "設備の状態や制御まわりについて、現地状況を確認します。",
    date: "2026-05-20"
  },
  {
    id: "sample-3",
    title: "電気設備の相談対応",
    description: "工場・店舗・事業所の電気設備に関する相談を承ります。",
    date: "2026-05-10"
  }
];

const today = new Date();
const iso = (offset: number) => {
  const date = new Date(today);
  date.setDate(today.getDate() + offset);
  return date.toISOString().slice(0, 10);
};

const fallbackAvailability: AvailabilityItem[] = [
  {
    id: "today",
    date: iso(0),
    status: "予定あり",
    note: "本日は状況により折り返し対応します。"
  },
  {
    id: "tomorrow",
    date: iso(1),
    status: "予定あり",
    note: "午後から相談可能です。"
  },
  {
    id: "after-2",
    date: iso(2),
    status: "予定あり",
    note: "作業予定があります。"
  },
  {
    id: "after-3",
    date: iso(3),
    status: "対応可",
    note: "対応可能です。"
  },
  {
    id: "after-4",
    date: iso(4),
    status: "対応不可",
    note: "対応不可です。"
  }
];
