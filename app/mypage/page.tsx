"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { X, FileText, Shield, Mail, Pencil, Send } from "lucide-react"
import React, { useState, useEffect } from "react"
import { useSession } from "next-auth/react"
import LoginButton from "@/components/login-button" // 1. LoginButtonをインポート

// --- メインコンポーネント ---
export default function MyPage() {
  // 2. useSessionフックでセッション情報を取得
  const { data: session, status } = useSession()

  const [nickname, setNickname] = useState("ゲスト")
  const [isEditing, setIsEditing] = useState(false)
  const [editingNickname, setEditingNickname] = useState(nickname)
  const [isTermsModalOpen, setIsTermsModalOpen] = useState(false)
  const [isPrivacyPolicyModalOpen, setIsPrivacyPolicyModalOpen] = useState(false)
  const [isContactModalOpen, setIsContactModalOpen] = useState(false)

  // 3. セッション情報が読み込まれたら、ニックネームのstateを更新
  useEffect(() => {
    if (session?.user?.name) {
      setNickname(session.user.name)
      setEditingNickname(session.user.name)
    }
  }, [session])

  const handleEditStart = () => {
    setEditingNickname(nickname)
    setIsEditing(true)
  }

  const handleSave = () => {
    if (editingNickname.trim()) {
      setNickname(editingNickname.trim())
    }
    setIsEditing(false)
  }

  const handleCancel = () => {
    setIsEditing(false)
  }

  // 4. セッション情報の読み込み中はローディング表示
  if (status === "loading") {
    return <div className="min-h-screen flex items-center justify-center">読み込み中...</div>
  }

  return (
    <div className="min-h-screen bg-slate-50 font-sans">
      <header className="bg-white/80 backdrop-blur-sm border-b border-slate-200 px-4 py-4 sticky top-0 z-20">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <h1 className="text-2xl font-bold text-[#8B0000]">マイページ</h1>
          {/* 5. LoginButtonコンポーネントを配置 */}
          <LoginButton />
        </div>
      </header>

      <main className="p-4 md:p-6">
        <div className="max-w-4xl mx-auto space-y-6">
          <Card className="overflow-hidden shadow-md bg-white rounded-2xl">
            <CardContent className="p-5 flex items-center gap-5">
              {/* 6. ユーザーのプロフィール画像を表示 (なければプレースホルダー) */}
              <img
                src={session?.user?.image || `https://placehold.co/100x100/E9D5D5/8B0000?text=${nickname.charAt(0)}`}
                alt="Avatar"
                className="w-20 h-20 rounded-full border-4 border-white shadow-lg"
              />
              <div className="flex-grow">
                {isEditing ? (
                  <div className="space-y-3">
                    <input
                      type="text"
                      value={editingNickname}
                      onChange={(e) => setEditingNickname(e.target.value)}
                      className="w-full max-w-xs px-4 py-2 text-lg text-gray-800 bg-slate-100 border border-slate-300 rounded-lg shadow-inner focus:outline-none focus:ring-2 focus:ring-[#8B0000] focus:border-transparent transition"
                      autoFocus
                    />
                    <div className="flex gap-2">
                      <Button size="sm" onClick={handleSave} className="bg-[#8B0000] hover:bg-[#7a0000]">
                        保存
                      </Button>
                      <Button size="sm" variant="outline" onClick={handleCancel}>
                        キャンセル
                      </Button>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-center gap-3">
                    {/* 7. ユーザーの名前を表示 */}
                    <h2 className="text-2xl font-bold text-slate-800">{nickname}</h2>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-9 w-9 text-slate-500 hover:bg-slate-100 hover:text-slate-800"
                      onClick={handleEditStart}
                    >
                      <Pencil className="h-5 w-5" />
                    </Button>
                  </div>
                )}
                <p className="text-sm text-slate-500 mt-1">メンバー登録日: 2025/08/01</p>
              </div>
            </CardContent>
          </Card>

          <Card className="shadow-md bg-white rounded-2xl">
            <CardHeader>
              <CardTitle className="text-xl text-slate-800">サポート</CardTitle>
            </CardHeader>
            <CardContent className="divide-y divide-slate-200 px-2">
              <ListItem icon={<FileText />} text="利用規約" onClick={() => setIsTermsModalOpen(true)} />
              <ListItem icon={<Shield />} text="プライバシーポリシー" onClick={() => setIsPrivacyPolicyModalOpen(true)} />
              <ListItem icon={<Mail />} text="お問い合わせ" onClick={() => setIsContactModalOpen(true)} />
            </CardContent>
          </Card>
        </div>
      </main>

      {isTermsModalOpen && <TermsModal onClose={() => setIsTermsModalOpen(false)} />}
      {isPrivacyPolicyModalOpen && <PrivacyPolicyModal onClose={() => setIsPrivacyPolicyModalOpen(false)} />}
      {isContactModalOpen && <ContactModal onClose={() => setIsContactModalOpen(false)} />}
      <GlobalStyles />
    </div>
  )
}

// --- ListItem, Modal, GlobalStylesコンポーネントは変更なし ---
// (以下、元のコードをそのまま貼り付けてください)
const ListItem = ({ icon, text, onClick }: { icon: React.ReactNode; text: string; onClick: () => void; }) => (
    <div onClick={onClick} className="py-4 px-4 flex justify-between items-center cursor-pointer hover:bg-slate-50 transition-colors duration-200 rounded-lg">
        <div className="flex items-center gap-4">
            <div className="text-[#8B0000]">{icon}</div>
            <span className="text-base font-medium text-slate-700">{text}</span>
        </div>
    </div>
);

const ModalBase = ({ children, onClose, title }: { children: React.ReactNode; onClose: () => void; title: string; }) => (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm animate-fade-in" onClick={onClose}>
        <Card className="w-[90%] max-w-lg h-[80vh] flex flex-col rounded-2xl shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <CardHeader className="border-b border-slate-200">
                <CardTitle className="flex justify-between items-center text-xl text-slate-800">
                    <span>{title}</span>
                    <Button variant="ghost" size="icon" onClick={onClose} className="text-slate-500 hover:bg-slate-100"><X className="h-5 w-5" /></Button>
                </CardTitle>
            </CardHeader>
            <CardContent className="flex-1 overflow-y-auto text-sm text-slate-700 space-y-4 py-6">
                {children}
            </CardContent>
        </Card>
    </div>
);

const TermsModal = ({ onClose }: { onClose: () => void }) => (
    <ModalBase onClose={onClose} title="利用規約">
        <p>本利用規約（以下「本規約」といいます。）は、わせメシ運営（以下「当方」といいます。）が提供するアプリケーション「わせメシ」（以下「本サービス」といいます。）の利用条件を定めるものです。本サービスをご利用になる皆様（以下「ユーザー」といいます。）には、本規約に従って本サービスをご利用いただきます。</p>
        <h3 className="font-bold text-base text-gray-800 pt-2">第1条（適用）</h3>
        <p>本規約は、ユーザーと当方との間の本サービスの利用に関わる一切の関係に適用されるものとします。</p>
        <h3 className="font-bold text-base text-gray-800 pt-2">第2条（利用者情報の登録）</h3>
        <p>本サービスの利用にあたり、ユーザーは当方の定める方法により利用者情報を登録することができます。ユーザーは、自身の情報が真実、正確であることを保証するものとします。</p>
        <h3 className="font-bold text-base text-gray-800 pt-2">第3条（禁止事項）</h3>
        <p>ユーザーは、本サービスの利用にあたり、以下の行為をしてはなりません。</p>
        <ul className="list-disc list-inside space-y-1 pl-4">
            <li>法令または公序良俗に違反する行為</li>
            <li>犯罪行為に関連する行為</li>
            <li>本サービスの内容等、本サービスに含まれる著作権、商標権ほか知的財産権を侵害する行為</li>
            <li>当方、ほかのユーザー、またはその他第三者のサーバーまたはネットワークの機能を破壊したり、妨害したりする行為</li>
            <li>本サービスによって得られた情報を商業的に利用する行為</li>
            <li>当方のサービスの運営を妨害するおそれのある行為</li>
            <li>不正アクセスをし、またはこれを試みる行為</li>
            <li>他のユーザーに関する個人情報等を収集または蓄積する行為</li>
            <li>不正な目的を持って本サービスを利用する行為</li>
            <li>本サービスの他のユーザーまたはその他の第三者に不利益、損害、不快感を与える行為</li>
            <li>その他、当方が不適切と判断する行為</li>
        </ul>
        <h3 className="font-bold text-base text-gray-800 pt-2">第4条（免責事項）</h3>
        <p>当方は、本サービスに掲載される情報の正確性、最新性、有用性等その他一切の事項について、いかなる保証もするものではありません。また、当方は、ユーザーに事前に通知することなく、当方の判断によって本サービスで公開されている情報の追加、変更、修正、削除を行う場合があります。当方は、いかなる場合においても、本サービスの情報の追加、変更、修正、削除等によりユーザーに生じたいかなる損害についても一切の責任を負いません。</p>
        <h3 className="font-bold text-base text-gray-800 pt-2">第5条（本サービスの提供の停止等）</h3>
        <p>当方は、ユーザーに通知することなく本サービスの全部または一部の提供を停止または中断することができるものとします。これによりユーザーまたは第三者が被ったいかなる不利益または損害についても、一切の責任を負わないものとします。</p>
        <h3 className="font-bold text-base text-gray-800 pt-2">第6条（利用規約の変更）</h3>
        <p>当方は、必要と判断した場合には、ユーザーに通知することなくいつでも本規約を変更することができるものとします。</p>
        <p className="pt-4">施行日: 2025年10月24日</p>
    </ModalBase>
);

const PrivacyPolicyModal = ({ onClose }: { onClose: () => void }) => (
    <ModalBase onClose={onClose} title="プライバシーポリシー">
        <p>わせメシ運営（以下「当方」といいます。）は、本アプリケーション「わせメシ」（以下「本サービス」といいます。）における、ユーザーの個人情報の取扱いについて、以下のとおりプライバシーポリシー（以下「本ポリシー」といいます。）を定めます。</p>
        <h3 className="font-bold text-base text-gray-800 pt-2">第1条（個人情報）</h3>
        <p>「個人情報」とは、個人情報保護法にいう「個人情報」を指すものとし、生存する個人に関する情報であって、当該情報に含まれる氏名、生年月日、住所、電話番号、連絡先その他の記述等により特定の個人を識別できる情報及び容貌、指紋、声紋にかかるデータ、及び健康保険証の保険者番号などの当該情報単体から特定の個人を識別できる情報（個人識別情報）を指します。</p>
        <h3 className="font-bold text-base text-gray-800 pt-2">第2条（個人情報の収集方法）</h3>
        <p>本サービスでは、ユーザーが利用登録をする際にニックネーム等の個人情報をお尋ねすることがあります。また、ユーザーの位置情報（GPS）を取得することがありますが、これは本サービスの地図機能を提供するためにのみ使用されます。</p>
        <h3 className="font-bold text-base text-gray-800 pt-2">第3条（個人情報を収集・利用する目的）</h3>
        <p>当方が個人情報を収集・利用する目的は、以下のとおりです。</p>
        <ul className="list-disc list-inside space-y-1 pl-4">
            <li>本サービスの提供・運営のため</li>
            <li>ユーザーからのお問い合わせに回答するため（本人確認を行うことを含む）</li>
            <li>メンテナンス、重要なお知らせなど必要に応じたご連絡のため</li>
            <li>上記の利用目的に付随する目的</li>
        </ul>
        <h3 className="font-bold text-base text-gray-800 pt-2">第4条（個人情報の第三者提供）</h3>
        <p>当方は、次に掲げる場合を除いて、あらかじめユーザーの同意を得ることなく、第三者に個人情報を提供することはありません。ただし、個人情報保護法その他の法令で認められる場合を除きます。</p>
        <ul className="list-disc list-inside space-y-1 pl-4">
            <li>人の生命、身体または財産の保護のために必要がある場合であって、本人の同意を得ることが困難であるとき</li>
            <li>公衆衛生の向上または児童の健全な育成の推進のために特に必要がある場合であって、本人の同意を得ることが困難であるとき</li>
            <li>国の機関もしくは地方公共団体またはその委託を受けた者が法令の定める事務を遂行することに対して協力する必要がある場合であって、本人の同意を得ることにより当該事務の遂行に支障を及ぼすおそれがあるとき</li>
        </ul>
        <h3 className="font-bold text-base text-gray-800 pt-2">第5条（プライバシーポリシーの変更）</h3>
        <p>本ポリシーの内容は、法令その他本ポリシーに別段の定めのある事項を除いて、ユーザーに通知することなく、変更することができるものとします。当方が別途定める場合を除いて、変更後のプライバシーポリシーは、本ウェブサイトに掲載したときから効力を生じるものとします。</p>
        <p className="pt-4">施行日: 2025年10月24日</p>
    </ModalBase>
);

const ContactModal = ({ onClose }: { onClose: () => void }) => {
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isSubmitted, setIsSubmitted] = useState(false);

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setIsSubmitting(true);
        // 擬似的な送信処理
        await new Promise(res => setTimeout(res, 1000));
        setIsSubmitting(false);
        setIsSubmitted(true);
        await new Promise(res => setTimeout(res, 2000));
        onClose();
    };

    if (isSubmitted) {
        return (
            <ModalBase onClose={onClose} title="お問い合わせ">
                <div className="flex flex-col items-center justify-center h-full text-center">
                    <h3 className="text-xl font-semibold text-slate-800">送信完了</h3>
                    <p className="mt-2 text-slate-600">お問い合わせいただきありがとうございます。<br />内容を確認の上、担当者よりご連絡いたします。</p>
                </div>
            </ModalBase>
        );
    }

    return (
        <ModalBase onClose={onClose} title="お問い合わせ">
            <form onSubmit={handleSubmit} className="space-y-5">
                <div>
                    <label htmlFor="category" className="block text-sm font-medium text-slate-700 mb-1">お問い合わせ種別</label>
                    <select id="category" name="category" required className="w-full px-3 py-2 text-base text-gray-700 bg-slate-50 border border-slate-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-[#8B0000] focus:border-transparent">
                        <option>ご意見・ご要望</option>
                        <option>不具合の報告</option>
                        <option>その他</option>
                    </select>
                </div>
                <div>
                    <label htmlFor="email" className="block text-sm font-medium text-slate-700 mb-1">返信先メールアドレス</label>
                    <input type="email" id="email" name="email" required placeholder="your-email@example.com" className="w-full px-3 py-2 text-base text-gray-700 bg-slate-50 border border-slate-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-[#8B0000] focus:border-transparent" />
                </div>
                <div>
                    <label htmlFor="content" className="block text-sm font-medium text-slate-700 mb-1">お問い合わせ内容</label>
                    <textarea id="content" name="content" rows={5} required className="w-full px-3 py-2 text-base text-gray-700 bg-slate-50 border border-slate-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-[#8B0000] focus:border-transparent"></textarea>
                </div>
                <div className="pt-2">
                    <Button type="submit" className="w-full bg-[#8B0000] hover:bg-[#7a0000] flex items-center gap-2" disabled={isSubmitting}>
                        {isSubmitting ? '送信中...' : <>送信する <Send className="h-4 w-4" /></>}
                    </Button>
                </div>
            </form>
        </ModalBase>
    );
};

const GlobalStyles = () => (
    <style jsx global>{`
      .animate-fade-in { animation: fadeIn 0.3s ease-out forwards; }
      @keyframes fadeIn { from { opacity: 0; transform: scale(0.95); } to { opacity: 1; transform: scale(1); } }
    `}</style>
);

