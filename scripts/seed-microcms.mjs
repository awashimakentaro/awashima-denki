import fs from "node:fs";

const env = Object.fromEntries(
  fs
    .readFileSync(".env.local", "utf8")
    .split(/\r?\n/)
    .filter(Boolean)
    .map((line) => line.split("="))
);

const serviceDomain = env.MICROCMS_SERVICE_DOMAIN;
const apiKey = env.MICROCMS_WRITE_API_KEY || env.MICROCMS_API_KEY;

if (!serviceDomain || !apiKey) {
  throw new Error("microCMS env is missing");
}

const baseUrl = `https://${serviceDomain}.microcms.io/api/v1`;

async function request(endpoint, options = {}) {
  const response = await fetch(`${baseUrl}/${endpoint}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      "X-MICROCMS-API-KEY": apiKey,
      ...options.headers
    }
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(`${endpoint}: ${response.status} ${text}`);
  }

  return response.json();
}

async function isEmpty(endpoint) {
  const data = await request(`${endpoint}?limit=1`);
  return !data.contents?.length;
}

const today = new Date();
const iso = (offset) => {
  const date = new Date(today);
  date.setDate(today.getDate() + offset);
  return date.toISOString();
};

if (await isEmpty("profile")) {
  await request("profile", {
    method: "POST",
    body: JSON.stringify({
      name: "淡嶋 良",
      title: "あわしま電気管理",
      message:
        "高圧受電設備の保安管理・電気点検を中心に、内容を伺ったうえで対応可能な範囲を正直にお伝えします。まずは状況をお聞かせください。",
      association:
        "公益社団法人 東京電気管理技術者協会 東京第7080号\n中部第121001894号",
      licenses:
        "第2種電気主任技術者\n第1種電気工事士\nエネルギー管理士\n高圧・特別高圧電気取扱業務証\n危険物取扱者 丙種・乙種1・2・3・4・5・6類\n簿記3級",
      specialties:
        "電気関係全般\n各種装置類の制御・シーケンス\nPLC・タッチパネルソフト構築\n生産ライン工程分析・改善"
    })
  });
  console.log("created profile");
}

if (await isEmpty("works")) {
  await request("works", {
    method: "POST",
    body: JSON.stringify({
      title: "高圧受電設備の点検",
      description: "キュービクルまわりの状態確認、点検項目の確認を行います。",
      date: iso(-7)
    })
  });
  console.log("created works");
}

if (await isEmpty("availability")) {
  const items = [
    ["予定あり", "本日は状況により折り返し対応します。", 0],
    ["予定あり", "午後から相談可能です。", 1],
    ["予定あり", "作業予定があります。", 2],
    ["対応可", "対応可能です。", 3],
    ["対応不可", "対応不可です。", 4]
  ];

  for (const [status, note, offset] of items) {
    await request("availability", {
      method: "POST",
      body: JSON.stringify({
        date: iso(offset),
        status,
        statusSelect: status,
        note
      })
    });
  }
  console.log("created availability");
}
