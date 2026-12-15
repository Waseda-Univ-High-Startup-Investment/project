export default function Page() {
  return <main className="contact-page">
    <h1>お問い合わせ</h1>
    <div className="contact-guide">
      <p>参加・見学のご相談や、プロジェクトへのお問い合わせは、Googleフォームで受け付けています。</p>
      <p id="contact-link-description">以下のボタンを押すと、外部サイトのGoogleフォームが別タブで開きます。お問い合わせ内容の入力・送信は、移動先のフォームで行ってください。</p>
      <a className="contact-form-link" href="https://docs.google.com/forms/d/e/1FAIpQLSevS8NUXLpUDuN846RX08sfW-suYv_0ZJqd7qcFiNjDBBqhwA/viewform?usp=publish-editor" target="_blank" rel="noopener noreferrer" aria-describedby="contact-link-description">お問い合わせ用Googleフォームを開く</a>
    </div>
  </main>;
}
