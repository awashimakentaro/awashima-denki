import { NextResponse } from "next/server";

const serviceDomain = process.env.MICROCMS_SERVICE_DOMAIN;
const writeApiKey = process.env.MICROCMS_WRITE_API_KEY ?? process.env.MICROCMS_API_KEY;

const requiredFields = ["name", "tel", "email", "message"];

export async function POST(request: Request) {
  const formData = await request.formData();
  const payload = {
    name: String(formData.get("name") ?? "").trim(),
    company: String(formData.get("company") ?? "").trim(),
    tel: String(formData.get("tel") ?? "").trim(),
    email: String(formData.get("email") ?? "").trim(),
    area: String(formData.get("area") ?? "").trim(),
    replyTime: String(formData.get("replyTime") ?? "").trim(),
    message: String(formData.get("message") ?? "").trim()
  };

  const missing = requiredFields.filter((field) => !payload[field as keyof typeof payload]);
  if (missing.length) {
    return NextResponse.json(
      { ok: false, message: "必須項目を入力してください。" },
      { status: 400 }
    );
  }

  if (!serviceDomain || !writeApiKey) {
    return NextResponse.json(
      { ok: false, message: "問い合わせ送信の環境変数が未設定です。" },
      { status: 500 }
    );
  }

  const response = await fetch(
    `https://${serviceDomain}.microcms.io/api/v1/contacts`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-MICROCMS-API-KEY": writeApiKey
      },
      body: JSON.stringify(payload)
    }
  );

  if (!response.ok) {
    return NextResponse.json(
      { ok: false, message: "送信に失敗しました。電話でお問い合わせください。" },
      { status: 502 }
    );
  }

  return NextResponse.json({
    ok: true,
    message: "お問い合わせを受け付けました。内容確認後、折り返します。"
  });
}
