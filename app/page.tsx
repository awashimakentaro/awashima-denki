import {
  ArrowUpRight,
  CalendarDays,
  CheckCircle2,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  Sparkles,
  Wrench
} from "lucide-react";
import Image from "next/image";
import {
  getAvailability,
  getAvailabilityStatus,
  getProfile,
  getWorks,
  type AvailabilityItem
} from "@/lib/microcms";
import { CalendarView } from "./components/CalendarView";

const phone = "080-7099-3161";
const telHref = "tel:08070993161";
const email = "awashima_rt@yahoo.co.jp";

function formatDate(date: string) {
  const dateOnly = date.slice(0, 10);
  return new Intl.DateTimeFormat("ja-JP", {
    month: "numeric",
    day: "numeric",
    weekday: "short"
  }).format(new Date(`${dateOnly}T00:00:00+09:00`));
}

function getTodayStatus(items: AvailabilityItem[]) {
  const today = new Date().toISOString().slice(0, 10);
  return items.find((item) => item.date.slice(0, 10) === today) ?? items[0];
}

export default async function Home() {
  const [profile, works, availability] = await Promise.all([
    getProfile(),
    getWorks(),
    getAvailability()
  ]);
  const todayStatus = getTodayStatus(availability);
  const todayDisplay = getAvailabilityStatus(todayStatus);

  return (
    <main>
      <header className="siteHeader" aria-label="サイトヘッダー">
        <a className="brand" href="#top" aria-label="あわしま電気管理 トップへ">
          <span className="brandMark">ADK</span>
          <span>あわしま電気管理</span>
        </a>
        <nav className="headerNav" aria-label="主要ナビゲーション">
          <a href="#service">業務内容</a>
          <a href="#availability">空き状況</a>
          <a href="#profile">資格</a>
          <a href="#contact">問い合わせ</a>
        </nav>
        <details className="mobileMenu">
          <summary aria-label="メニューを開く">
            <span />
            <span />
            <span />
          </summary>
          <nav aria-label="スマートフォン用ナビゲーション">
            <a href="#service">業務内容</a>
            <a href="#availability">空き状況</a>
            <a href="#profile">資格</a>
            <a href="#contact">問い合わせ</a>
          </nav>
        </details>
      </header>

      <section className="hero" id="top">
        <div className="heroGrid">
          <div className="heroCopy">
            <p className="eyebrow">群馬県高崎市を中心に対応</p>
            <h1>高圧受電設備の保安管理・点検</h1>
            <p className="lead">
              自家用電気工作物、6600V設備、工場・店舗・事業所の電気設備について、
              内容を伺ったうえで対応可能な範囲を丁寧にお伝えします。
            </p>
            <div className="heroActions">
              <a className="primaryButton" href={telHref}>
                <Phone size={19} />
                電話で相談する
              </a>
              <a className="secondaryButton" href="#contact">
                フォームで問い合わせ
                <ArrowUpRight size={18} />
              </a>
            </div>
          </div>
        </div>
      </section>

      <section className="section intro">
        <div className="sectionHead">
          <p className="eyebrow">ABOUT</p>
          <h2>大手に頼む前の相談先として。</h2>
        </div>
        <div className="introText">
          <p>
            高圧電気を使う建物や工場、店舗では、設備の保安管理や点検が必要になります。
            依頼先が決まっていない、どの規模まで相談してよいかわからない場合も、まずは状況をお聞かせください。
          </p>
          <p>
            あわしま電気管理は、真面目で誠実な対応を大切にし、対応できること・難しいことを正直にお伝えします。
          </p>
        </div>
      </section>

      <section className="section" id="service">
        <div className="sectionHead">
          <p className="eyebrow">SERVICE</p>
          <h2>対応できること</h2>
        </div>
        <div className="serviceGrid">
          {[
            ["高圧受電設備の保安管理", "自家用電気工作物の管理・点検についてご相談いただけます。"],
            ["6600V設備の電気点検", "工場・店舗・事業所などの高圧設備の点検に対応します。"],
            ["電気設備の相談", "制御、シーケンス、PLC、タッチパネル、工程改善も内容により相談可能です。"]
          ].map(([title, text]) => (
            <article className="serviceCard" key={title}>
              <Wrench size={24} />
              <h3>{title}</h3>
              <p>{text}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="section workSection">
        <div className="sectionHead">
          <p className="eyebrow">WORKS</p>
          <h2>作業実績・写真</h2>
          <p>microCMSから写真と短い説明を更新できます。</p>
        </div>
        <div className="workGrid">
          {works.map((work) => (
            <article className="workCard" key={work.id}>
              <div className="workImage">
                {work.image?.url ? (
                  <Image
                    src={work.image.url}
                    alt={work.title}
                    width={work.image.width ?? 720}
                    height={work.image.height ?? 480}
                  />
                ) : (
                  <Sparkles size={34} />
                )}
              </div>
              <div>
                {work.date ? <time>{formatDate(work.date)}</time> : null}
                <h3>{work.title}</h3>
                <p>{work.description}</p>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="section availabilitySection" id="availability">
        <div className="sectionHead">
          <p className="eyebrow">CALENDAR</p>
          <h2>空き状況・対応状況</h2>
          <p>予約受付ではなく、問い合わせ前に確認できる目安として掲載します。</p>
        </div>
        <div className="availabilityGrid">
          <article className="todayCard">
            <CalendarDays size={26} />
            <span>当日の状況</span>
            <strong className={todayDisplay.className}>{todayDisplay.label}</strong>
            <p>{todayStatus?.note ?? "本日の状況はお問い合わせください。"}</p>
          </article>
          <CalendarView availability={availability} />
        </div>
      </section>

      <section className="section infoBand">
        <div>
          <p className="eyebrow">AREA / PRICE</p>
          <h2>高崎市中心に対応</h2>
        </div>
        <div className="infoColumns">
          <div>
            <MapPin size={23} />
            <h3>対応エリア</h3>
            <p>群馬県内を基本に、埼玉県など近隣地域も所在地からおおむね車で2時間以内で相談可能です。</p>
          </div>
          <div>
            <CheckCircle2 size={23} />
            <h3>料金</h3>
            <p>設備内容・規模・点検内容により異なります。状況を伺ったうえで費用感をご案内します。</p>
          </div>
        </div>
      </section>

      <section className="section profileSection" id="profile">
        <div className="profileSectionHead">
          <p className="eyebrow">PROFILE</p>
        </div>
        <div className="profilePhoto">
          {profile.image?.url ? (
            <Image
              src={profile.image.url}
              alt={`${profile.name}の写真`}
              width={profile.image.width ?? 640}
              height={profile.image.height ?? 720}
            />
          ) : (
            <div className="photoPlaceholder">
              <ShieldCheck size={44} />
              <span>顔写真は後から登録</span>
            </div>
          )}
        </div>
        <div className="profileBody">
          <h2>{profile.name}</h2>
          <p className="profileTitle">{profile.title}</p>
          <p className="profileMessage">{profile.message}</p>
          <div className="associationList">
            {profile.association.map((item) => (
              <span key={item}>{item}</span>
            ))}
          </div>
          <div className="chipBlock">
            <h3>所有資格</h3>
            <div className="chips">
              {profile.licenses.map((item) => (
                <span key={item}>{item}</span>
              ))}
            </div>
          </div>
          <div className="chipBlock">
            <h3>得意分野</h3>
            <div className="chips">
              {profile.specialties.map((item) => (
                <span key={item}>{item}</span>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="section faqSection">
        <div className="sectionHead">
          <p className="eyebrow">FAQ</p>
          <h2>よくある質問</h2>
        </div>
        <div className="faqList">
          {[
            ["まだ依頼するか決まっていなくても相談できますか？", "はい。設備内容や場所を伺い、対応できるかをお伝えします。"],
            ["個人でも法人でも問い合わせできますか？", "どちらでも可能です。工場、店舗、事務所、新築建物など状況に合わせて確認します。"],
            ["予約はサイトからできますか？", "予約受付は行っていません。空き状況を確認のうえ、電話またはフォームからご相談ください。"]
          ].map(([question, answer]) => (
            <details key={question}>
              <summary>{question}</summary>
              <p>{answer}</p>
            </details>
          ))}
        </div>
      </section>

      <section className="section contactSection" id="contact">
        <div className="contactCopy">
          <p className="eyebrow">CONTACT</p>
          <h2>まずは状況をお聞かせください。</h2>
          <p>
            お急ぎの場合は電話が確実です。フォームの場合は内容確認後、電話またはメールで折り返します。
          </p>
          <div className="contactMethods">
            <a href={telHref}>
              <Phone size={20} />
              {phone}
            </a>
            <a href={`mailto:${email}`}>
              <Mail size={20} />
              {email}
            </a>
          </div>
          <address>
            〒370-0855
            <br />
            群馬県高崎市下佐野町209
          </address>
        </div>
        <form className="contactForm" action="/api/contact" method="post">
          <label>
            お名前
            <input name="name" autoComplete="name" required />
          </label>
          <label>
            会社名・店舗名
            <input name="company" autoComplete="organization" />
          </label>
          <label>
            電話番号
            <input name="tel" autoComplete="tel" required />
          </label>
          <label>
            メールアドレス
            <input name="email" type="email" autoComplete="email" required />
          </label>
          <label>
            所在地
            <input name="area" autoComplete="street-address" />
          </label>
          <label>
            折り返し希望時間
            <input name="replyTime" placeholder="例：平日14時以降" />
          </label>
          <label className="wide">
            相談内容
            <textarea name="message" rows={5} required />
          </label>
          <button type="submit">
            問い合わせを送信
            <ArrowUpRight size={18} />
          </button>
        </form>
      </section>
    </main>
  );
}
