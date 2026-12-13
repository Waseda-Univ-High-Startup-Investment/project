
export default function Page() {
  return <main className="home">
    <section className="home-hero" aria-labelledby="hero-title">
      <div className="home-hero-copy">
        <p className="home-affiliation">早稲田大学高等学院 公認団体</p>
        <h1 id="hero-title">起業・投資<span>プロジェクト</span></h1>
        <p className="home-tagline">学んだことを、自分の挑戦に。</p>
        <p className="home-lead">起業・投資プロジェクトは、ビジネスプランづくりや企業訪問、大会への挑戦を通して、経済を学び、実践する学院生のコミュニティです。</p>
        <div className="home-actions">
          <a className="home-button-primary" href="contact.html">参加・見学について相談する</a>
          <a href="content.html">活動内容を見る</a>
        </div>
        <p className="home-hero-note">ビジネスプラン構築・企業訪問・コンテストへの出場</p>
      </div>
      <div className="home-hero-visual">
        <img src="img/firstview.png" alt="" width="1280" height="720" fetchPriority="high" />
      </div>
    </section>
    <section className="home-highlights" aria-labelledby="highlights-title">
      <div className="home-section-heading">
        <div><h2 id="highlights-title">活動実績</h2><p>2025年度の主な大会実績をご紹介します。</p></div>
        <a className="home-text-link" href="achievement.html">すべての実績を見る</a>
      </div>
      <div className="home-highlight-grid">
        <article className="home-highlight"><p className="home-highlight-year">2025年度</p><h3>東京都知事賞<span>（最優秀賞）</span></h3><p>高校生ビジネスプラン・グランプリ in TOKYO。全国大会でもファイナリストに選出。</p></article>
        <article className="home-highlight"><p className="home-highlight-year">ITC 2025</p><h3>日本代表として<span>世界大会へ</span></h3><p>International Trade Challenge国内大会で優勝。シンガポールの世界大会に出場。</p></article>
        <article className="home-highlight"><p className="home-highlight-year">2025年度</p><h3>2チームが<span>準決勝に進出</span></h3><p>第十二回マイナビキャリア甲子園。全国3,151チームの中から上位72チームへ。</p></article>
      </div>
    </section>
    <section className="home-prose">
      <h2>私たちについて</h2>
      <p>早稲田大学高等学院公認団体「起業・投資プロジェクト」。学院に経済教育を根付かせるために活動中。</p>
    </section>
    <section className="home-prose">
      <h2>目指すこと</h2>
      <p>テクノロジーの飛躍的な発展や社会問題の深刻化によって収入の得方は変化を続けてきた。政府は方針としてスタートアップの育成、「貯蓄から投資」などの具体策を掲げている。このような背景からわかるように、経済教育の必要性は高まりつつある。</p>
      <p>本プロジェクトでは、起業・投資に関心のある学院生が集まり、ビジネスプランコンテストに向けての活動や、投資の知識と実践的スキルを得る活動を行う。それにより、社会に出てからも応用可能な経済スキルの習得ができる環境を作ることを目標としている。また、起業・投資の魅力を伝えるイベントや、活動内容を公開することで、個人では中々手が出ず、身近でない起業・投資を身近で触れやすいものにすることも我々が目指すプロジェクトの形である。</p>
    </section>
    <section>
      <h2>活動報告</h2>
      <p>メンバーが活動報告を書いています。</p>
      <a href="https://note.com/kigyo_toshi/" target="_blank" rel="noopener noreferrer">noteで活動報告を見る</a>
    </section>
    <section className="home-join">
      <h2>現在メンバー募集中</h2>
      <p>起業・投資プロジェクトのメンバーとして共に活動していく学院生を募集しています。</p>
      <a className="home-button-primary" href="contact.html">参加・見学について相談する</a>
      <a className="home-text-link" href="faq.html">よくある質問を見る</a>
    </section>
  </main>;
}
