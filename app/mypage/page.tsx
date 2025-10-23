"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
// import { Badge } from "@/components/ui/badge" // JobsModal削除により不要
import {
  Edit2,
  // QrCode, // 削除
  LifeBuoy,
  X,
  // Briefcase, // 削除
  FileText,
  Shield,
  ChevronRight,
} from "lucide-react"
import React, { useState } from "react"
// import Link from "next/link" // Link は現在不使用

// --- 型定義 ---
// Job型とダミーデータを削除

// --- ダミーデータ ---
const initialNickname = "わせメシ太郎"

// --- メインコンポーネント ---
export default function MyPage() {
  const [nickname, setNickname] = useState(initialNickname)
  const [isEditModalOpen, setIsEditModalOpen] = useState(false)
  const [isContactModalOpen, setIsContactModalOpen] = useState(false)
  // const [isJobsModalOpen, setIsJobsModalOpen] = useState(false) // 削除
  const [isTermsModalOpen, setIsTermsModalOpen] = useState(false)
  const [isPolicyModalOpen, setIsPolicyModalOpen] = useState(false)

  return (
    <>
      <div className="min-h-screen bg-gray-50 font-sans">
        <header className="bg-white border-b border-gray-200 px-4 py-4 sticky top-0 z-10">
          <div className="max-w-4xl mx-auto flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-[#8B0000]">マイページ</h1>
            </div>
            {/* 求人・ポイントボタンのセクションを削除 */}
          </div>
        </header>

        <main className="p-4 md:p-6">
          <div className="max-w-4xl mx-auto space-y-6">
            {/* --- 洗練されたプロフィールカード --- */}
            <Card className="overflow-hidden shadow-sm">
              <CardContent className="p-6 flex flex-col items-center gap-4">
                <img
                  src={`https://placehold.co/100x100/E9D5D5/8B0000?text=${nickname.charAt(
                    0,
                  )}`}
                  alt="Avatar"
                  className="w-24 h-24 rounded-full border-4 border-white shadow-lg"
                />
                <div className="text-center">
                  <h2 className="text-2xl font-bold">{nickname}</h2>
                  <p className="text-sm text-gray-500">
                    メンバー登録日: 2025/08/01
                  </p>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  className="flex items-center gap-2"
                  onClick={() => setIsEditModalOpen(true)}
                >
                  <Edit2 className="h-4 w-4" /> プロフィール編集
                </Button>
              </CardContent>
            </Card>

            {/* --- アカウント/サポートカード --- */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">サポート</CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                <nav className="divide-y">
                  <div
                    onClick={() => setIsContactModalOpen(true)}
                    className="py-4 px-6 flex justify-between items-center cursor-pointer hover:bg-gray-50 transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <LifeBuoy className="h-5 w-5 text-gray-500" />
                      <span className="font-medium">お問い合わせ</span>
                    </div>
                    <ChevronRight className="h-5 w-5 text-gray-400" />
                  </div>
                  <div
                    onClick={() => setIsTermsModalOpen(true)}
                    className="py-4 px-6 flex justify-between items-center cursor-pointer hover:bg-gray-50 transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <FileText className="h-5 w-5 text-gray-500" />
                      <span className="font-medium">利用規約</span>
                    </div>
                    <ChevronRight className="h-5 w-5 text-gray-400" />
                  </div>
                  <div
                    onClick={() => setIsPolicyModalOpen(true)}
                    className="py-4 px-6 flex justify-between items-center cursor-pointer hover:bg-gray-50 transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <Shield className="h-5 w-5 text-gray-500" />
                      <span className="font-medium">プライバシーポリシー</span>
                    </div>
                    <ChevronRight className="h-5 w-5 text-gray-400" />
                  </div>
                </nav>
              </CardContent>
            </Card>
          </div>
        </main>

        {/* --- モーダルコンポーネント --- */}
        {isEditModalOpen && (
          <EditProfileModal
            currentNickname={nickname}
            onSave={setNickname}
            onClose={() => setIsEditModalOpen(false)}
          />
        )}
        {isContactModalOpen && (
          <ContactModal onClose={() => setIsContactModalOpen(false)} />
        )}
        {/* JobsModalの呼び出しを削除 */}
        {isTermsModalOpen && (
          <TermsModal onClose={() => setIsTermsModalOpen(false)} />
        )}
        {isPolicyModalOpen && (
          <PolicyModal onClose={() => setIsPolicyModalOpen(false)} />
        )}
      </div>
      <GlobalStyles />
    </>
  )
}

// --- Sub Components ---

const EditProfileModal = ({
  currentNickname,
  onSave,
  onClose,
}: {
  currentNickname: string
  onSave: (newName: string) => void
  onClose: () => void
}) => {
  const [newName, setNewName] = useState(currentNickname)
  const handleSave = () => {
    if (newName.trim()) {
      onSave(newName.trim())
      onClose()
    }
  }
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm animate-fade-in">
      <Card
        className="w-[90%] max-w-md rounded-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <CardHeader>
          <CardTitle className="flex justify-between items-center">
            <span>プロフィール編集</span>
            <Button variant="ghost" size="icon" onClick={onClose}>
              <X className="h-4 w-4" />
            </Button>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <label
              htmlFor="nickname"
              className="text-sm font-medium text-gray-700"
            >
              新しいニックネーム
            </label>
            <input
              id="nickname"
              type="text"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-[#8B0000] focus:border-[#8B0000] sm:text-sm"
            />
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={onClose}>
              キャンセル
            </Button>
            <Button
              className="bg-[#8B0000] hover:bg-[#7a0000]"
              onClick={handleSave}
            >
              保存する
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

const ContactModal = ({ onClose }: { onClose: () => void }) => {
  const [contactType, setContactType] = useState("機能に関するご要望")
  const [contactDetails, setContactDetails] = useState("")

  const subject = `【わせメシ お問い合わせ】${contactType}`
  const body = encodeURIComponent(contactDetails)
  const mailtoHref = `mailto:wasemeshi1@gmail.com?subject=${encodeURIComponent(
    subject,
  )}&body=${body}`

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm animate-fade-in">
      <Card
        className="w-[90%] max-w-md rounded-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <CardHeader>
          <CardTitle className="flex justify-between items-center">
            <span>お問い合わせ</span>
            <Button variant="ghost" size="icon" onClick={onClose}>
              <X className="h-4 w-4" />
            </Button>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <label
              htmlFor="contact-type"
              className="text-sm font-medium text-gray-700"
            >
              お問い合わせ種別
            </label>
            <select
              id="contact-type"
              value={contactType}
              onChange={(e) => setContactType(e.target.value)}
              className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-[#8B0000] focus:border-[#8B0000] sm:text-sm rounded-md"
            >
              <option>機能に関するご要望</option>
              <option>不具合の報告</option>
              <option>掲載店舗に関する情報</option>
              <option>その他</option>
            </select>
          </div>
          <div>
            <label
              htmlFor="contact-details"
              className="text-sm font-medium text-gray-700"
            >
              詳細
            </label>
            <textarea
              id="contact-details"
              rows={4}
              value={contactDetails}
              onChange={(e) => setContactDetails(e.target.value)}
              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-[#8B0000] focus:border-[#8B0000] sm:text-sm"
              placeholder="できるだけ詳しくご記入ください。"
            />
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={onClose}>
              キャンセル
            </Button>
            <Button asChild className="bg-[#8B0000] hover:bg-[#7a0000]">
              <a
                href={mailtoHref}
                target="_blank"
                rel="noopener noreferrer"
                onClick={onClose}
              >
                メーラーを開く
              </a>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

// JobsModalを削除

// --- 新しいモーダルコンポーネント ---

const PolicyModal = ({ onClose }: { onClose: () => void }) => {
  // 本格的なプライバシーポリシーのテンプレート
  const policyText = `
プライバシーポリシー

制定日: 2025年10月23日
最終改定日: 2025年10月23日

わせメシ運営（以下、「当運営」といいます。）は、当運営が提供するアプリケーション「わせメシ」（以下、「本サービス」といいます。）における、ユーザーの個人情報の取扱いについて、以下のとおりプライバシーポリシー（以下、「本ポリシー」といいます。）を定めます。

第1条（個人情報）
本ポリシーにおいて、「個人情報」とは、個人情報の保護に関する法律（平成十五年法律第五十七号、以下、「個人情報保護法」といいます。）にいう「個人情報」を指すものとし、生存する個人に関する情報であって、当該情報に含まれる氏名、生年月日その他の記述等により特定の個人を識別できるもの（他の情報と容易に照合することができ、それにより特定の個人を識別することができることとなるものを含みます。）、又は個人識別符号が含まれるものを指します。

第2条（個人情報の収集方法）
当運営は、本サービスの利用にあたり、以下の情報を収集することがあります。
1. ユーザーからご提供いただく情報
   - ニックネーム、メールアドレス、パスワード等、アカウント登録時にご提供いただく情報
   - お問い合わせ時にご提供いただく情報
2. 本サービスの利用に伴い自動的に収集する情報
   - IPアドレス、クッキー（Cookie）情報、端末識別子（IDFA、AAID等）
   - 端末の種類、OS、ブラウザの種類、言語設定
   - 本サービスの利用履歴（閲覧ページ、検索キーワード、利用日時等）
   - 位置情報（ユーザーの同意を得た場合に限ります）

第3条（個人情報の利用目的）
当運営が個人情報を収集・利用する目的は、以下のとおりです。
1. 本サービスの提供・運営（本人認証、アカウント管理を含む）のため
2. ユーザーからのお問い合わせに対応するため（本人確認を行うことを含む）
3. 本サービスの改善、新機能の開発、分析及びマーケティングのため
4. メンテナンス情報や重要な通知など、本サービスに関する連絡のため
5. 利用規約に違反したユーザーや、不正・不当な目的でサービスを利用しようとするユーザーを特定し、ご利用をお断りするため
6. 上記の利用目的に付随する目的

第4条（利用目的の変更）
1. 当運営は、利用目的が変更前と関連性を有すると合理的に認められる場合に限り、個人情報の利用目的を変更するものとします。
2. 利用目的の変更を行った場合には、変更後の目的について、当運営所定の方法により、ユーザーに通知し、又は本ウェブサイト上に公表するものとします。

第5条（個人情報の第三者提供）
当運営は、次に掲げる場合を除いて、あらかじめユーザーの同意を得ることなく、第三者に個人情報を提供することはありません。ただし、個人情報保護法その他の法令で認められる場合を除きます。
1. 人の生命、身体又は財産の保護のために必要がある場合であって、本人の同意を得ることが困難であるとき
2. 公衆衛生の向上又は児童の健全な育成の推進のために特に必要がある場合であって、本人の同意を得ることが困難であるとき
3. 国の機関もしくは地方公共団体又はその委託を受けた者が法令の定める事務を遂行することに対して協力する必要がある場合であって、本人の同意を得ることにより当該事務の遂行に支障を及ぼすおそれがあるとき
4. 予め次の事項を告知あるいは公表し、かつ当運営が個人情報保護委員会に届出をしたとき
   (1) 利用目的に第三者への提供を含むこと
   (2) 第三者に提供されるデータの項目
   (3) 第三者への提供の手段又は方法
   (4) 本人の求めに応じて個人情報の第三者への提供を停止すること
   (5) 本人の求めを受け付ける方法

第6条（個人情報の安全管理措置）
当運営は、取り扱う個人情報の漏えい、滅失又はき損の防止その他の個人情報の安全管理のために必要かつ適切な措置を講じます。

第7条（個人情報の開示、訂正等）
1. 当運営は、本人から個人情報の開示を求められたときは、本人に対し、遅滞なくこれを開示します。ただし、開示することにより次のいずれかに該当する場合は、その全部又は一部を開示しないこともあり、開示しない決定をした場合には、その旨を遅滞なく通知します。
   (1) 本人又は第三者の生命、身体、財産その他の権利利益を害するおそれがある場合
   (2) 当運営の業務の適正な実施に著しい支障を及ぼすおそれがある場合
   (3) その他法令に違反することとなる場合
2. ユーザーは、当運営の保有する自己の個人情報が誤った情報である場合には、当運営が定める手続きにより、当運営に対して個人情報の訂正、追加又は削除（以下、「訂正等」といいます。）を請求することができます。
3. 当運営は、ユーザーから前項の請求を受けてその請求に応じる必要があると判断した場合には、遅滞なく、当該個人情報の訂正等を行うものとします。

第8条（プライバシーポリシーの変更）
1. 本ポリシーの内容は、法令その他本ポリシーに別段の定めのある事項を除いて、ユーザーに通知することなく、変更することができるものとします。
2. 当運営が別途定める場合を除いて、変更後のプライバシーポリシーは、本サービス上又は当運営のウェブサイトに掲載したときから効力を生じるものとします。

第9条（お問い合わせ窓口）
本ポリシーに関するお問い合わせ、又は個人情報の開示、訂正等の請求については、下記までご連絡ください。

わせメシ運営
メールアドレス: wasemeshi1@gmail.com
  `

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm animate-fade-in">
      <Card
        className="w-[90%] max-w-lg h-[80vh] flex flex-col rounded-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <CardHeader>
          <CardTitle className="flex justify-between items-center">
            <span>プライバシーポリシー</span>
            <Button variant="ghost" size="icon" onClick={onClose}>
              <X className="h-4 w-4" />
            </Button>
          </CardTitle>
        </CardHeader>
        <CardContent className="flex-1 overflow-y-auto space-y-4 pr-4">
          <pre className="whitespace-pre-wrap font-sans text-sm text-gray-700">
            {policyText.trim()}
          </pre>
        </CardContent>
        <div className="p-4 border-t flex justify-end">
          <Button variant="outline" onClick={onClose}>
            閉じる
          </Button>
        </div>
      </Card>
    </div>
  )
}

const TermsModal = ({ onClose }: { onClose: () => void }) => {
  // 本格的な利用規約のテンプレート
  const termsText = `
利用規約

この利用規約（以下、「本規約」といいます。）は、わせメシ運営（以下、「当運営」といいます。）が提供するアプリケーション「わせメシ」（以下、「本サービス」といいます。）の利用条件を定めるものです。本サービスを利用するすべてのユーザー（以下、「ユーザー」といいます。）には、本規約に同意の上、本サービスをご利用いただきます。

第1条（適用）
1. 本規約は、ユーザーと当運営との間の本サービスの利用に関わる一切の関係に適用されるものとします。
2. 当運営が本サービス上で随時掲載するルール、諸規定等は本規約の一部を構成するものとします。
3. 本規約の内容と、前項のルールその他の本規約外における本サービスの説明等とが異なる場合は、本規約の規定が優先して適用されるものとします。

第2条（利用登録）
1. 本サービスの利用を希望する者（以下、「登録希望者」といいます。）は、本規約を遵守することに同意し、かつ当運営の定める一定の情報（以下、「登録事項」といいます。）を当運営の定める方法で当運営に提供することにより、当運営に対し、本サービスの利用の登録を申請することができます。
2. 当運営は、当運営の基準に従って、第1項に基づいて登録申請を行った登録希望者（以下、「登録申請者」といいます。）の登録の可否を判断し、当運営が登録を認める場合にはその旨を登録申請者に通知します。登録申請者のユーザーとしての登録は、当運営が本項の通知を行ったことをもって完了したものとします。
3. 当運営は、登録申請者が、以下の各号のいずれかの事由に該当する場合は、登録及び再登録を拒否することがあり、またその理由について一切開示義務を負いません。
   (1) 当運営に提供した登録事項の全部又は一部につき虚偽、誤記又は記載漏れがあった場合
   (2) 未成年者、成年被後見人、被保佐人又は被補助人のいずれかであり、法定代理人、後見人、保佐人又は補助人の同意等を得ていなかった場合
   (3) 反社会的勢力等（暴力団、暴力団員、右翼団体、反社会的勢力、その他これに準ずる者を意味します。以下同じ。）である、又は資金提供その他を通じて反社会的勢力等の維持、運営若しくは経営に協力若しくは関与する等反社会的勢力等との何らかの交流若しくは関与を行っていると当運営が判断した場合
   (4) 過去当運営との契約に違反した者又はその関係者であると当運営が判断した場合
   (5) その他、登録を適当でないと当運営が判断した場合

第3条（アカウントの管理）
1. ユーザーは、自己の責任において、本サービスのユーザーID及びパスワードを適切に管理及び保管するものとし、これを第三者に利用させ、又は貸与、譲渡、名義変更、売買等をしてはならないものとします。
2. ユーザーID及びパスワードの管理不十分、使用上の過誤、第三者の使用等によって生じた損害に関する責任はユーザーが負うものとします。

第4条（禁止事項）
ユーザーは、本サービスの利用にあたり、以下の各号のいずれかに該当する行為又は該当すると当運営が判断する行為をしてはなりません。
1. 法令に違反する行為又は犯罪行為に関連する行為
2. 当運営、本サービスの他の利用者又はその他の第三者に対する詐欺又は脅迫行為
3. 公序良俗に反する行為
4. 当運営、本サービスの他の利用者又はその他の第三者の知的財産権、肖像権、プライバシーの権利、名誉、その他の権利又は利益を侵害する行為
5. 本サービスを通じ、以下に該当し、又は該当すると当運営が判断する情報を送信すること
   - 過度に暴力的又は残虐な表現を含む情報
   - コンピューター・ウィルスその他の有害なコンピューター・プログラムを含む情報
   - 当運営、本サービスの他の利用者又はその他の第三者の名誉又は信用を毀損する表現を含む情報
   - 過度にわいせつな表現を含む情報
   - 差別を助長する表現を含む情報
   - 自殺、自傷行為を助長する表現を含む情報
   - 薬物の不適切な利用を助長する表現を含む情報
   - 反社会的な表現を含む情報
   - 他人に不快感を与える表現を含む情報
6. 本サービスのネットワーク又はシステム等に過度な負荷をかける行為
7. 本サービスの運営を妨害するおそれのある行為
8. 当運営のネットワーク又はシステム等に不正にアクセスし、又は不正なアクセスを試みる行為
9. 第三者に成りすます行為
10. 本サービスの他の利用者のID又はパスワードを利用する行為
11. その他、当運営が不適切と判断する行為

第5条（本サービスの停止等）
当運営は、以下のいずれかに該当する場合には、ユーザーに事前に通知することなく、本サービスの全部又は一部の提供を停止又は中断することができるものとします。
1. 本サービスに係るコンピューター・システムの点検又は保守作業を緊急に行う場合
2. コンピューター、通信回線等の障害、誤操作、過度なアクセスの集中、不正アクセス、ハッキング等により本サービスの運営ができなくなった場合
3. 地震、落雷、火災、風水害、停電、天災地変などの不可抗力により本サービスの運営ができなくなった場合
4. その他、当運営が停止又は中断を必要と判断した場合

第6条（免責事項）
1. 当運営は、本サービス（掲載される店舗情報、口コミ情報を含みます。）の正確性、完全性、有用性、信頼性等について、何ら保証するものではありません。ユーザーは、自己の責任において本サービスを利用するものとします。
2. 当運営は、本サービスに起因してユーザーに生じたあらゆる損害について一切の責任を負いません。ただし、本サービスに関する当運営とユーザーとの間の契約（本規約を含みます。）が消費者契約法に定める消費者契約となる場合、この免責規定は適用されません。
3. 前項ただし書に定める場合であっても、当運営は、当運営の過失（重過失を除きます。）による債務不履行又は不法行為によりユーザーに生じた損害のうち特別な事情から生じた損害（当運営又はユーザーが損害発生につき予見し、又は予見し得た場合を含みます。）について一切の責任を負いません。

第7条（知的財産権）
ユーザーが本サービスにおいて投稿その他送信を行った文章、画像、動画その他のデータ（以下、「投稿データ」といいます。）に関する著作権は、当該投稿を行ったユーザー自身に留保されます。ただし、当運営は、本サービスの提供、改善、プロモーションに必要な範囲内において、投稿データを無償で自由に利用（複製、改変、公衆送信等を含みます。）できるものとし、ユーザーはこれに同意するものとします。

第8条（利用規約の変更）
当運営は、必要と判断した場合には、ユーザーに通知することなくいつでも本規約を変更することができるものとします。変更後の本規約は、本サービス上又は当運営のウェブサイトに掲載したときから効力を生じるものとし、変更後に本サービスを利用したユーザーは、変更後の規約に同意したものとみなします。

第9条（準拠法及び管轄裁判所）
1. 本規約の解釈にあたっては、日本法を準拠法とします。
2. 本サービスに関して紛争が生じた場合には、東京地方裁判所を第一審の専属的合意管轄裁判所とします。

以上
  `

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm animate-fade-in">
      <Card
        className="w-[90%] max-w-lg h-[80vh] flex flex-col rounded-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <CardHeader>
          <CardTitle className="flex justify-between items-center">
            <span>利用規約</span>
            <Button variant="ghost" size="icon" onClick={onClose}>
              <X className="h-4 w-4" />
            </Button>
          </CardTitle>
        </CardHeader>
        <CardContent className="flex-1 overflow-y-auto space-y-4 pr-4">
          <pre className="whitespace-pre-wrap font-sans text-sm text-gray-700">
            {termsText.trim()}
          </pre>
        </CardContent>
        <div className="p-4 border-t flex justify-end">
          <Button variant="outline" onClick={onClose}>
            閉じる
          </Button>
        </div>
      </Card>
    </div>
  )
}

// --- Global Styles ---
const GlobalStyles = () => (
  <style jsx global>{`
    .animate-fade-in {
      animation: fadeIn 0.3s ease-out forwards;
    }
    @keyframes fadeIn {
      from {
        opacity: 0;
        transform: scale(0.95);
      }
      to {
        opacity: 1;
        transform: scale(1);
      }
    }
  `}</style>
)