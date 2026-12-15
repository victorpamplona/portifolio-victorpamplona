import {readFileSync,writeFileSync,mkdirSync,cpSync,existsSync} from 'node:fs'
const domain='https://vxcreative.vercel.app'
const mark=readFileSync('assets/branding/vx-monograma-mono-branco.svg','utf8')
  .replace(/<title>.*?<\/title>/,'').replace('role="img" aria-labelledby="title"','aria-hidden="true"')
const projects=[
  [
    "as-beauty",
    "AS Beauty Center",
    "as-beauty-desktop",
    "as-beauty-two.vercel.app",
    "Estética avançada",
    "Aesthetic medicine",
    "#e9d8cb",
    "A primeira casa digital da clínica da Dra. Aline Schweitzer, em São José.",
    "The first website for Dr. Aline Schweitzer’s clinic in São José, Brazil.",
    "A AS Beauty já tinha uma comunidade no Instagram. Faltava um lugar onde as pessoas pudessem comparar os tratamentos com calma antes de marcar uma consulta.",
    "AS Beauty already had an audience on Instagram. People needed a place to explore treatment options at their own pace before booking.",
    "Escolhemos a criomodelagem para abrir a página. A partir dali, o visitante pode explorar tratamentos faciais ou corporais. Cada procedimento tem sua própria página e um caminho direto para agendar.",
    "We opened with cryomodeling, then gave visitors a choice between facial and body treatments. Each treatment has its own page with a direct route to book a consultation.",
    "Como comparar tratamentos antes da consulta? Demos a cada procedimento sua própria página, com detalhes e acesso direto ao agendamento.",
    "How do patients compare treatments before booking? Each procedure has its own page with details and a direct booking link."
  ],
  [
    "dra-siglena",
    "Dra. Siglena Pantoja",
    "dra-siglena-desktop",
    "dra-siglena.vercel.app",
    "Estética facial e corporal",
    "Facial and body treatments",
    "#c5cdcc",
    "Procedimentos e unidades de atendimento reunidos em um endereço para os pacientes de Belém.",
    "One place for patients in Belém to explore treatments and find a clinic.",
    "A Dra. Siglena já atendia uma base de clientes em Belém. Para quem chegava pela primeira vez, a escolha do procedimento e da unidade precisava ficar mais simples.",
    "Dr. Siglena had an established practice in Belém. New patients needed a simpler way to choose a treatment and find the right location.",
    "Iniciamos a conversa com um protótipo navegável. Junto com a profissional, refinamos a identidade do site e organizamos os procedimentos por área, com contato específico para cada unidade.",
    "We started the conversation with a working prototype. Together we refined the visual direction, grouped treatments by area and added separate contact paths for each location.",
    "Em qual unidade agendar? Agrupamos os procedimentos por área e criamos um contato específico para cada endereço.",
    "Which clinic should I book with? We grouped treatments by area and gave each location its own contact link."
  ],
  [
    "marcelo-neto-advocacia",
    "Marcelo Neto Advocacia",
    "marcelo-site",
    "advmarceloneto-site.vercel.app",
    "Direito previdenciário",
    "Social security law",
    "#bac6db",
    "Uma porta de entrada para quem precisa entender os benefícios do INSS.",
    "A starting point for people navigating Brazil’s social security benefits.",
    "Trabalhadores, aposentados e pescadores artesanais chegam com dúvidas diferentes. Muitos ainda não sabem o nome do benefício que procuram.",
    "Workers, retirees and small-scale fishers come with different questions. Many do not yet know the name of the benefit they need.",
    "Organizamos as informações por benefício, com explicações curtas e orientações sobre documentos. O visitante pode iniciar uma conversa pelo WhatsApp a partir do assunto que está lendo.",
    "We grouped information by benefit, with brief explanations and guidance on documents. Visitors can start a WhatsApp conversation from the topic they are reading.",
    "Quem procura ajuda nem sempre sabe o nome do benefício. Reunimos orientações sobre documentos e um contato por assunto.",
    "People seeking help may not know the name of their benefit. We paired document guidance with a contact link for each topic."
  ],
  [
    "vanessa-antunes",
    "Dra. Vanessa Antunes",
    "vanessa-desktop",
    "vanessaantunes.vercel.app",
    "Direito previdenciário",
    "Social security law",
    "#dfd4c7",
    "A atuação de uma advogada de Belém apresentada em linguagem acessível.",
    "An accessible introduction to a Belém lawyer’s practice.",
    "O site precisava apresentar a experiência da advogada e ajudar o visitante a reconhecer sua própria situação em meio a termos previdenciários.",
    "The website needed to introduce the lawyer’s practice and help visitors recognise their situation amid unfamiliar legal terms.",
    "Demos destaque às áreas de atendimento e aproximamos cada orientação do canal de contato. A hierarquia dos títulos permite percorrer os temas sem precisar ler a página inteira.",
    "We brought practice areas to the foreground and placed contact options next to relevant guidance. Clear headings help people scan the page for their question.",
    "Como reconhecer o próprio caso em meio a termos jurídicos? Títulos diretos aproximam a dúvida do visitante da orientação da advogada.",
    "How do you find your situation in legal jargon? Clear headings connect each question to the lawyer’s guidance."
  ],
  [
    "vitoria-pamplona",
    "Vitória Pamplona",
    "vitoria-desktop",
    "www.vitoriapamplona.com.br",
    "Nail design",
    "Nail design",
    "#e9cfd4",
    "Um portfólio de unhas que aproxima a escolha do estilo e o agendamento em São José.",
    "A nail portfolio that takes clients from choosing a style to booking in São José.",
    "As clientes escolhem pelo acabamento. A página precisava valorizar as fotografias e responder às dúvidas sobre os serviços e a localização do atendimento.",
    "Clients choose by looking at the details. The page needed to highlight the photography while making services and location easy to find.",
    "Combinamos a galeria com uma apresentação direta dos serviços. No celular, a cliente pode comparar técnicas, consultar o endereço e abrir o WhatsApp para reservar um horário.",
    "We paired the gallery with a concise service guide. On a phone, clients can compare techniques, find the studio and open WhatsApp to book a time.",
    "A escolha começa pelo acabamento. A galeria aproxima as fotos dos serviços e leva a cliente direto ao agendamento.",
    "The finish comes first. The gallery connects close-up photography with services and a direct path to booking."
  ],
  [
    "cp-volei",
    "Escola CP Vôlei",
    "cp-volei-site",
    "cpvolei.vercel.app",
    "Escola esportiva",
    "Volleyball school",
    "#e7ca97",
    "A energia da quadra em um site para futuros alunos e suas famílias.",
    "The energy of the court, brought online for future players and their families.",
    "A escola de Belém precisava mostrar como são as aulas e orientar os responsáveis que estavam pesquisando turmas pela primeira vez.",
    "The school in Belém needed to show what training feels like and guide parents exploring classes for the first time.",
    "Usamos ritmo visual e contraste para apresentar a escola. As informações sobre as turmas levam ao convite para marcar uma aula experimental pelo WhatsApp.",
    "Bold contrast and changes of pace introduce the school. Class information leads directly to an invitation to arrange a trial session on WhatsApp.",
    "Como é treinar na escola? Fotos de quadra e informações sobre as turmas conduzem as famílias até a aula experimental.",
    "What does training feel like? Court photography and class details guide families towards a trial session."
  ]
]

const visuals={
  "as-beauty": {
    "display": "Cormorant Garamond",
    "body": "Montserrat",
    "colors": [
      "#232623",
      "#816D4A",
      "#C3B9AF",
      "#AFBEDF",
      "#F5F4F2"
    ],
    "photo": [
      270,
      44,
      173,
      224
    ],
    "type": [
      34,
      64,
      212,
      92
    ],
    "title": "Criomodelagem",
    "cta": "Agendar consulta",
    "detail": [
      "O itálico destaca o benefício da criomodelagem. O retrato da Dra. Aline mostra quem vai receber a paciente antes mesmo de ela abrir a agenda.",
      "Italics draw attention to the treatment benefit. Dr. Aline’s portrait introduces the person behind the consultation before the patient books."
    ]
  },
  "dra-siglena": {
    "display": "Playfair Display",
    "body": "DM Sans · Manrope",
    "colors": [
      "#342F2D",
      "#8B756D",
      "#C9AAA0",
      "#E5D3CA",
      "#FCFAF7"
    ],
    "photo": [
      282,
      42,
      171,
      229
    ],
    "type": [
      25,
      75,
      215,
      108
    ],
    "title": "Estética facial e corporal",
    "cta": "Agendar pelo WhatsApp",
    "detail": [
      "O arco da fotografia repete as curvas do título. Os dois botões diferenciam quem quer conhecer os procedimentos de quem já quer agendar.",
      "The arch around the photograph echoes the curves of the headline. Separate buttons serve visitors exploring treatments and those ready to book."
    ]
  },
  "marcelo-neto-advocacia": {
    "display": "Cormorant Garamond",
    "body": "Manrope",
    "colors": [
      "#18181B",
      "#2A2A31",
      "#B08D57",
      "#C9C9CE",
      "#FFFFFF"
    ],
    "photo": [
      146,
      33,
      188,
      190
    ],
    "type": [
      47,
      223,
      386,
      66
    ],
    "title": "Direito previdenciário",
    "cta": "Falar com o advogado",
    "detail": [
      "O retrato central e o nome em dourado funcionam como uma apresentação pessoal. A especialidade vem logo abaixo, em uma linha de leitura rápida.",
      "A centred portrait and a name set in gold make a personal introduction. One short line underneath identifies the legal specialty."
    ]
  },
  "vanessa-antunes": {
    "display": "Newsreader",
    "body": "Hanken Grotesk",
    "colors": [
      "#183B35",
      "#46534D",
      "#B99C76",
      "#DCE5DC",
      "#F5F1E9"
    ],
    "photo": [
      270,
      42,
      132,
      200
    ],
    "type": [
      72,
      71,
      184,
      109
    ],
    "title": "Direito previdenciário",
    "cta": "Como funciona",
    "detail": [
      "A palavra “direito” muda de ritmo no meio da frase. Junto ao retrato, ela introduz o tema em linguagem cotidiana antes de apresentar os termos jurídicos.",
      "A shift to italics gives the word “direito” a different rhythm. Paired with the portrait, the headline introduces the subject in everyday language before the legal terms appear."
    ]
  },
  "vitoria-pamplona": {
    "display": "Playfair Display",
    "body": "Montserrat",
    "colors": [
      "#4A3F3D",
      "#7A6B68",
      "#C89F94",
      "#E6D3D0",
      "#FCFBF9"
    ],
    "photo": [
      261,
      46,
      151,
      188
    ],
    "type": [
      49,
      58,
      176,
      92
    ],
    "title": "Nail designer",
    "cta": "Agendar horário",
    "detail": [
      "A fotografia mostra as cores disponíveis nas mãos da profissional. Abaixo do título, a cliente escolhe entre ver os serviços e agendar um horário.",
      "The photograph shows the nail artist holding a colour fan. Just below the headline, visitors can explore services or book an appointment."
    ]
  },
  "cp-volei": {
    "display": "Bebas Neue",
    "body": "Inter",
    "colors": [
      "#080808",
      "#181818",
      "#A80F16",
      "#E21B23",
      "#F2F2F2"
    ],
    "photo": [
      316,
      92,
      140,
      151
    ],
    "type": [
      22,
      89,
      186,
      93
    ],
    "title": "Vôlei em Belém",
    "cta": "Marcar aula experimental",
    "detail": [
      "A quebra de linha transforma “Desista de desistir” em dois tempos. O vermelho reaparece no botão da aula experimental e indica o próximo passo.",
      "The line break gives the slogan two beats. The red used in the second line returns on the trial class button to show visitors where to go."
    ]
  }
}

const markets = {'pt-brl':'pt-BR','pt-eur':'pt-PT','en-usd':'en','en-gbp':'en-GB'}
const lp = process.env.VERCEL_ENV==='preview' ? 'https://lp-trafego-git-vx-intl-vx11.vercel.app' : 'https://vxcreative-lp.vercel.app'

function page(en,index,currency){
  const language=en?'en':'pt', slug=language+'-'+currency
  const canonical=markets[slug]?slug:(en?'en-usd':'pt-brl')
  const locale=markets[canonical]
  const t=(pt,eng,ptPT)=>en?eng:locale==='pt-PT' && ptPT?ptPT:pt
  const home=index<0, p=projects[index], base='/'+slug+'/', file=home?'':p[0]+'.html'
  const title=(home?t('Estúdio de design e desenvolvimento web','Web design and development studio'):t('Site de ','Website for ')+p[1])+' — VX Creative'
  const description=home
    ? t('Conheça os sites, landing pages e experiências digitais da VX Creative, estúdio independente de design e desenvolvimento web.','Explore custom websites, landing pages and digital experiences by VX Creative, an independent web design and development studio in Brazil.')
    : p[7+en]+' '+t('Conheça as escolhas de design da VX Creative.','Explore the design decisions behind this project.')
  const share=domain+'/assets/share/'+(home?'vx':p[0])+'-'+t('pt','en')+'.jpg'
  const shareAlt=home?t('VX Creative — Sites com identidade. Escultura azul em 3D.','VX Creative — Websites with character. Blue 3D sculpture.'):title
  const message=home
    ? t('Olá, Victor! Gostaria de conversar sobre um projeto com a VX Creative.','Hi Victor! I’d like to discuss a project with VX Creative.')
    : t(`Olá, Victor! Vi o projeto “${p[1]}” no portfólio da VX Creative. Podemos conversar sobre um site nesse estilo para o meu negócio?`,`Hi Victor! I saw the ${p[1]} project in the VX Creative portfolio. Could we discuss a similar website for my business?`)
  const whatsapp=text=>'https://wa.me/5591981601528?text='+encodeURIComponent(text+t(' Gostaria de receber a proposta em ',' Please quote in ')+currency.toUpperCase()+'.')
  const wa=whatsapp(message)
  const arrow='<svg class="arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M4 12h16m-7-7 7 7-7 7"/></svg>'
  const logo=`<a href="${base}#topo" class="logo" aria-label="VX Creative"><img width="108" height="53" alt="" src="/assets/branding/vx-monograma-mono-branco.svg">Creative</a>`
  const contact=t('Iniciar projeto','Start a project')
  const nav=[['projetos',t('Projetos','Work')],['servicos',t('Serviços','Services')],['sobre',t('Estúdio','Studio')],['faq','FAQ']]
  const links=nav.map(([id,label])=>`<a href="${base}#${id}">${label}</a>`).join('\n')
  const picker=(name,label,values,selected)=>`<select name="${name}" aria-label="${label}">${values.map(value=>`<option value="${value}"${value===selected?' selected':''}>${value.toUpperCase()}</option>`).join('')}</select>`
  const external='target="_blank" rel="noopener noreferrer"'
  const instagram=`<a href="https://www.instagram.com/vxcreative_/" ${external}>Instagram ${arrow}</a>`
  const picture=(item,first=false)=>{
    const src='/assets/images/projects/'+item[2],wide=item[2]==='vanessa-desktop'
    return `<img src="${src}.webp" srcset="${src}-480.webp 480w, ${src}-800.webp 800w, ${src}.webp ${wide?1600:1200}w" sizes="${first?'90vw':'(max-width: 760px) 88vw, 56vw'}" width="${wide?1600:1200}" height="${wide?797:750}" alt="${t('Site de','Website for')} ${item[1]}" ${first?'fetchpriority="high"':'loading="lazy"'} decoding="async">`
  }
  const num=i=>String(i+1).padStart(2,'0')
  const tag=text=>`<span class="tag">${text}</span>`
  const pricing=lp+base
  const priceLink=slug=>slug?`<a class="price-link" href="${pricing}#${slug}" ${external}>${t('Ver valores','Pricing')} ${arrow}</a>`:''
  const serviceLink=(name,topic)=>{
    const text=t(`Olá, Victor! Vi os serviços da VX Creative e gostaria de conversar sobre ${topic}.`,`Hi Victor! I saw VX Creative’s services and would like to discuss ${topic}.`)
    const label=t('Conversar no WhatsApp','Chat on WhatsApp')
    return `<a class="service-link" href="${whatsapp(text)}" ${external} aria-label="${label} — ${name}">${label} ${arrow}</a>`
  }
  const rows=(arr,isService=false)=>arr.map(([q,a,topic,slug],i)=>`<details name="${isService?'services':'questions'}"${isService&&!i?' open':''}>
    <summary><small>${num(i)}</small>${q}<i></i></summary>
    <p>${a}${topic?'<span class="service-actions">'+serviceLink(q,topic)+priceLink(slug)+'</span>':''}</p>
  </details>`).join('\n')
  const questions=[
    [t('Quanto custa um site?','How much does a website cost?'),t('O valor depende da quantidade de páginas, das interações e das integrações. Na primeira conversa, definimos o escopo para enviar uma proposta com valores e prazos.','Pricing depends on pages, interactions and integrations. Our first conversation defines the scope so we can send a proposal with a price and timeline.','O preço depende do número de páginas, das interações e das integrações. Na primeira conversa, definimos o que será necessário para apresentar uma proposta com preços e prazos.')],
    [t('Quanto tempo leva?','How long does it take?'),t('Reservamos em geral de 5 a 7 dias para o design e o desenvolvimento. O prazo total inclui planejamento, revisão e publicação. Combinamos as datas antes de começar.','We typically set aside 5–7 days for design and development. The full schedule includes planning, review and launch. We agree on dates before we start.','Reservamos, em geral, 5 a 7 dias para o design e o desenvolvimento. O prazo total inclui planeamento, revisão e publicação. Acordamos as datas antes de começar.')],
    [t('Preciso ter fotos e textos prontos?','Do I need final images and copy?'),t('Podemos começar com o que você já tem. No planejamento, listamos os materiais que faltam e combinamos quem vai preparar cada um.','We can start with what you have. During planning we list what’s missing and agree on who will prepare each item.','Podemos começar com o que já tem. Durante o planeamento, identificamos os materiais em falta e combinamos quem prepara cada um.')],
    [t('Como vocês trabalham mobile e SEO?','How do you handle mobile and SEO?','Como tratam a versão móvel e o SEO?'),t('Testamos a navegação em diferentes larguras de tela e cuidamos de títulos, descrições, estrutura e desempenho. O posicionamento nas buscas também depende do conteúdo e da concorrência.','We test navigation at different screen sizes and look after titles, descriptions, structure and performance. Rankings also depend on content and competition.','Testamos a navegação em ecrãs de diferentes dimensões e cuidamos dos títulos, descrições, estrutura e desempenho. A posição nos motores de pesquisa depende também do conteúdo e da concorrência.')],
    [t('E depois da publicação?','What happens after launch?'),t('As revisões fazem parte do desenvolvimento. Depois da entrega, podemos combinar manutenção ou novas páginas conforme o site evoluir.','Revisions are part of development. After handover, we can arrange maintenance or add pages as your website evolves.')]
  ]
  const services=[
    [t('Sites institucionais','Company websites'),t('Apresentamos sua empresa, seus serviços e as pessoas por trás do trabalho. Cada página ajuda o visitante a decidir com quem falar e como começar.','We introduce your company, your services and the people behind the work. Each page helps visitors decide who to talk to and how to start.','Apresentamos a sua empresa, os seus serviços e as pessoas por trás do trabalho. Cada página ajuda o visitante a decidir com quem falar e como começar.'),t('um site institucional para a minha empresa','a website for my company'),'websites'],
    ['Landing pages',t('Partimos de uma ação, como agendar uma consulta ou solicitar uma proposta. Organizamos os argumentos e as respostas às principais dúvidas em uma única página.','We start with one goal, such as booking a consultation or requesting a quote. We bring the offer and answers to key questions together on a single page.'),t('uma landing page para minha oferta','a landing page for my offer'),'landing-page'],
    [t('Edição de vídeo e motion design','Video editing & motion design'),t('Editamos vídeos para redes sociais, campanhas e sites. Combinamos cortes, trilha e animações de texto e marca para dar ritmo a cada peça.','We edit videos for social media, campaigns and websites. We bring footage, sound, animated type and brand elements together to set the pace of each piece.'),t('edição de vídeo e motion design para a minha marca','video editing and motion design for my brand')],
    [t('Tráfego pago','Paid media'),t('Planejamos e gerenciamos campanhas para atrair pessoas interessadas no que você oferece. Acompanhamos quais anúncios geram contatos e ajustamos o investimento com base nesses resultados.','We plan and manage ad campaigns to reach people interested in what you offer. We track which ads bring in enquiries and adjust spending based on those results.','Planeamos e gerimos campanhas para atrair pessoas interessadas nos seus serviços. Acompanhamos os anúncios que geram contactos e ajustamos o investimento com base nos resultados.'),t('tráfego pago para o meu negócio','paid media campaigns for my business'),'trafego-pago'],
    [t('Automação e sistemas','Automation & software'),t('Conectamos ferramentas e desenvolvemos sistemas sob medida para reduzir tarefas repetitivas, do cadastro de contatos ao acompanhamento de pedidos.','We connect tools and build custom software to reduce repetitive work, from recording leads to tracking orders.','Ligamos ferramentas e desenvolvemos sistemas à medida para reduzir tarefas repetitivas, do registo de contactos ao acompanhamento de pedidos.'),t('automação e sistemas','automation and software'),'tecnologia']
  ]
  const homepage=()=>`<section class="hero wrap">
    <div class="intro">
      ${tag(t('Estúdio independente de design web','Independent web design studio'))}
      <h1><span><b>${t('Sites com','Websites with')}</b></span> <span><em>${t('identidade.','character.')}</em></span></h1>
      <p>${t('A VX Creative une direção de arte e desenvolvimento para criar sites sob medida.','VX Creative brings art direction and development together to build bespoke websites.')}</p>
      <div class="introActions"><a class="pill dark down" href="#projetos">${t('Explorar projetos','Explore work')} ${arrow}</a>
        <a href="${pricing}#solucoes" class="price-link" ${external}>${t('Ver valores','Pricing')} ${arrow}</a></div>
    </div>
    <div class="art"><picture><source media="(max-width: 560px)" srcset="/assets/branding/orbit-640.webp"><img src="/assets/branding/orbit-hd.webp" width="1100" height="1100" fetchpriority="high" alt=""></picture><canvas aria-hidden="true"></canvas></div>
    <div class="baseline">
      <span class="location"><i></i>${t('Horário de Brasília','Brasília time')} <time></time></span>
      <span class="edition">VX — ${t('Estudo de forma','Form study')} 02
      <button class="pause" hidden data-play="${t('Animar escultura','Play animation')}" data-pause="${t('Pausar escultura','Pause animation')}"><i></i></button></span>
    </div>
  </section>
  <div class="facts wrap">
    <div><strong><b>15</b>+</strong><div>${t('Projetos desenvolvidos','Projects developed')}<span>${t('Inclui estudos e protótipos','Including concepts and prototypes')}</span></div></div>
    <div><strong><b>${projects.length}</b></strong><div>${t('Projetos em destaque','Featured projects')}<span>${t('Com as decisões por trás de cada site','With the thinking behind each site')}</span></div></div>
    <div><strong><b>4</b></strong><div>${t('Setores na seleção','Industries featured')}<span>${t('Estética, direito, beleza e esporte','Aesthetics, law, beauty and sports')}</span></div></div>
  </div>
  <section id="projetos" aria-label="${t('Projetos','Work')}"><div class="work wrap">
    <div class="sectionHead"><h2>${t('Projetos <em>selecionados</em>','Selected <em>work</em>')}</h2>
    <div class="layout" hidden><button aria-pressed="true" data-layout="orbit">${t('Órbita','Orbit')}</button><button aria-pressed="false" data-layout="gallery">${t('Galeria','Gallery')}</button><button aria-pressed="false" data-layout="list">${t('Lista','List')}</button></div></div>
    <div class="gallery">${projects.map((item,i)=>`<a class="project" style="--tone:${item[6]}" href="${base}${item[0]}.html">
      <div class="caption"><small>${num(i)} / ${String(projects.length).padStart(2,'0')}</small><h3>${item[1]}</h3><p>${item[4+en]}</p><span>${t('Ver projeto','View project')} ${arrow}</span></div>
      <div class="shot">${picture(item)}</div>
    </a>`).join('\n')}</div>
    <div class="reel" hidden>
      <div class="drive">
        <button aria-label="${t('Projeto anterior','Previous project')}">${arrow}</button>
        <div>${projects.map((item,i)=>`<button aria-label="${item[1]}" aria-pressed="false">${num(i)}</button>`).join('')}</div>
        <button aria-label="${t('Próximo projeto','Next project')}">${arrow}</button>
      </div>
      <div class="notes" aria-live="polite" aria-atomic="true">
        ${projects.map((item,i)=>`<div hidden>
          <div><small>${item[4+en]}</small><h3>${item[1]}</h3></div>
          <p>${item[13+en]}</p>
          <a class="pill" href="${base}${item[0]}.html">${t('Ver projeto','View project')} ${arrow}</a>
        </div>`).join('')}
      </div>
    </div>
  </div></section>
  <section class="split wrap" id="servicos">
    <div class="enter">${tag(t('Serviços','Services'))}<h2>${t('O que<br><em>fazemos.</em>','What<br><em>we do.</em>')}</h2><a class="plans" href="${pricing}#solucoes" ${external}>${t('Planos e investimento','Plans & pricing','Planos e preços')} ${arrow}</a></div>
    <div class="rows enter">${rows(services,true)}</div>
  </section>
  <section class="studio" id="sobre"><div class="split wrap">
    <figure class="enter"><img loading="lazy" src="/assets/images/profile/victor-pamplona.webp" alt="Victor Pamplona" width="960" height="1200"><figcaption>Victor Pamplona <span>${t('Fundador','Founder')}</span></figcaption></figure>
    <div class="enter">${tag(t('O estúdio','The studio'))}<h2>${t('Por trás<br>da <em>VX.</em>','Behind<br>the <em>studio.</em>')}</h2>
    <p>${t('Sou Victor Pamplona. Criei a VX Creative para trabalhar de perto com quem está construindo uma marca. Conduzo cada projeto da primeira conversa à publicação.','I’m Victor Pamplona. I started VX Creative to work closely with people building a brand. I lead every project from our first conversation to launch.','Sou o Victor Pamplona. Criei a VX Creative para trabalhar de perto com quem está a construir uma marca. Acompanho cada projeto da primeira conversa à publicação.')}</p>
    <p>${t('Começamos pelo que seu cliente precisa encontrar. Desenho a estrutura, apresento uma versão navegável e, com seu feedback, refino os detalhes antes de colocar o site no ar.','We start with what your customers need to find. I map the pages, share a working prototype and use your feedback to refine the details before launch.','Começamos pelo que o seu cliente precisa de encontrar. Desenho a estrutura, apresento uma versão navegável e ajusto os detalhes consigo antes da publicação.')}</p>
    ${instagram}</div></div>
  </section>
  <section class="split wrap" id="faq"><div class="enter">${tag('FAQ')}<h2>${t('Dúvidas<br><em>frequentes.</em>','Common<br><em>questions.</em>')}</h2></div><div class="rows enter">${rows(questions)}</div></section>`
  const next=projects[(index+1)%projects.length]
  // Coordinates are authored against a 480 × 300 guide for the existing project covers.
  const design=home?null:visuals[p[0]]
  const crop=([x,y,w,h])=>{
    const ratio=p[0]==='vanessa-antunes'?1600/797:1.6
    return `<span class="cut" style="aspect-ratio:${(w*300*ratio)/(h*480)}" aria-hidden="true"><span style="width:${48000/w}%;left:${-100*x/w}%;top:${-100*y/h}%">${picture(p,true)}</span></span>`
  }
  const story=()=>`<article class="story" data-client="${p[0]}" style="--tone:${p[6]};--key:${design.colors[0]};--accent:${design.colors[2]};--stock:${design.colors[4]}">
    <div class="wrap">
      <div class="folio"><a class="back" href="${base}#projetos">${arrow}${t('Todos os projetos','All work')}</a><small>${num(index)} / ${String(projects.length).padStart(2,'0')}</small></div>
      <h1>${p[1]}</h1>
      <div class="storyhead"><div>${tag(p[4+en])}<p>${p[7+en]}</p></div><a class="pill dark" href="https://${p[3]}/" ${external}>${t('Visitar site','Visit website')} ${arrow}</a></div>
    </div>
    <figure class="lab">
      <div class="rig">
        <div class="monitor">
          <div class="screen"><div class="browser-bar" aria-hidden="true"><i></i>${p[3]}</div>${picture(p,true)}</div>
        </div>
        <div class="handset" aria-hidden="true" lang="pt-BR">
          <div class="glass"><strong>${p[1]}</strong>${crop(design.photo)}<span>${design.title}</span><b>${design.cta}</b></div>
        </div>
      </div>
      <figcaption class="preview-tools" hidden>
        <button data-zoom aria-haspopup="dialog">${t('Ampliar imagem','Enlarge image')} ${arrow}</button>
        <button data-phone aria-haspopup="dialog">${t('Testar versão mobile','Try mobile site')} <i></i></button>
      </figcaption>
    </figure>
    <section class="split wrap"><div class="enter">${tag(t('Estratégia','Strategy'))}<h2>${t('O <em>projeto.</em>','The <em>project.</em>')}</h2></div><div class="enter"><h3>${t('Ponto de partida','Starting point')}</h3><p>${p[9+en]}</p><h3>${t('Direção criativa','Creative direction')}</h3><p>${p[11+en]}</p></div></section>
    <section class="identity">
      <div class="wrap">
        <div class="identity-head enter">
          <div>${tag(t('Direção de arte','Art direction'))}<h2>${t('A <em>linguagem.</em>','Visual <em>language.</em>')}</h2></div>
          <div><small>${t('Tipografia','Typography')}</small><h3>${design.display}</h3><p>${design.body}</p></div>
        </div>
        <p class="palette-tip enter">${t('Escolha uma cor para mudar o fundo do detalhe abaixo.','Choose a colour to change the background of the detail below.')}</p>
        <div class="palette enter" aria-label="${t('Paleta de cores','Colour palette')}" role="group">
          ${design.colors.map((color,i)=>`<button type="button" style="--paint:${color}" aria-pressed="${i===2}" aria-label="${t('Ver detalhe com fundo','Preview detail on')} ${color}"><i></i>${color}</button>`).join('')}
        </div>
        <div class="study enter">
          <div class="proof">${crop(design.type)}</div>
          <div>${tag(t('Detalhe da interface','Interface detail'))}<p>${design.detail[+en]}</p></div>
        </div>
      </div>
    </section>
    <div class="wrap">
      <section class="case-contact">
        <h2>${t('Seu site, <em>do seu jeito.</em>','Your site, <em>your way.</em>','O seu site, <em>à sua medida.</em>')}</h2>
        <div><a class="pill dark" href="${wa}" ${external}>${t('Falar com Victor','Talk to Victor')} ${arrow}</a>${priceLink('websites')}</div>
      </section>
      <a class="next" href="${base}${next[0]}.html"><div>${tag(t('Próximo projeto','Next project'))}<h2>${next[1]} ${arrow}</h2></div><div class="peek" style="background:${next[6]}">${picture(next)}</div></a>
    </div>
  </article>`
  const schema=home?[{'@type':'Organization',name:'VX Creative',url:domain,logo:domain+'/assets/branding/favicon-vx.svg',sameAs:['https://www.instagram.com/vxcreative_/']},{'@type':'FAQPage',mainEntity:questions.map(([name,text])=>({'@type':'Question',name,acceptedAnswer:{'@type':'Answer',text}}))}]:[{'@type':'CreativeWork',name:p[1],description,image:share,inLanguage:locale,url:domain+base+file,creator:{'@type':'Organization',name:'VX Creative'}}]
  return `<!doctype html>
<html lang="${locale}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title>
<meta name="description" content="${description}">
<link rel="canonical" href="${domain}/${canonical}/${file}">
${Object.entries(markets).map(([key,lang])=>`<link rel="alternate" hreflang="${lang}" href="${domain}/${key}/${file}">`).join('\n')}
<link rel="alternate" hreflang="x-default" href="${domain}/en-usd/${file}">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${description}">
<meta property="og:url" content="${domain+base+file}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="VX Creative">
<meta property="og:locale" content="${locale==='en'?'en_US':locale.replace('-','_')}">
<meta property="og:locale:alternate" content="${t('en_US','pt_BR')}">
<meta property="og:image" content="${share}">
<meta property="og:image:type" content="image/jpeg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${shareAlt}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${title}">
<meta name="twitter:description" content="${description}">
<meta name="twitter:image" content="${share}">
<meta name="twitter:image:alt" content="${shareAlt}">
<meta name="theme-color" content="#f7f7f5">
${process.env.VERCEL_ENV==='preview'?'<meta name="robots" content="noindex,follow">':''}
<link rel="preload" as="font" href="/assets/fonts/sans.woff2" type="font/woff2" crossorigin>
<link rel="preload" as="font" href="/assets/fonts/serif.woff2" type="font/woff2" crossorigin>
<link rel="icon" href="/assets/branding/favicon-vx.svg">
<style>@view-transition{navigation:auto}</style>
<link rel="stylesheet" href="/assets/css/style.css">
<script type="application/ld+json">${JSON.stringify({'@context':'https://schema.org','@graph':schema})}</script>
<script type="module" src="/assets/js/script.js"></script>
</head>
<body id="topo">
${home?`<div class="signature" aria-hidden="true">${mark}</div>
<script>
  // Show the signature only on the first direct visit in this tab.
  try {
    if ((!location.hash || location.hash === '#topo') &&
        !document.referrer.startsWith(location.origin + '/') &&
        !sessionStorage.getItem('vx-intro') &&
        matchMedia('(prefers-reduced-motion:no-preference)').matches) {
      document.documentElement.classList.add('opening');
    }
    sessionStorage.setItem('vx-intro','1');
  } catch {}
</script>`:''}
<a href="#main" class="skip">${t('Pular para o conteúdo','Skip to content','Saltar para o conteúdo')}</a>
<header><div class="wrap bar">${logo}
<nav>${links}</nav>
<button class="sound" type="button" hidden aria-pressed="false" aria-label="${t('Efeitos sonoros','Sound effects')}" data-on="${t('Desligar som','Mute sounds')}" data-off="${t('Ativar som','Enable sounds')}"><i></i><i></i><i></i><i></i><i></i></button>
<div class="langs">${picker('lang',t('Idioma','Language'),['pt','en'],language)}${picker('currency',t('Moeda','Currency'),['brl','usd','eur','gbp'],currency)}</div>
<a class="pill blue" href="${wa}" ${external}>${contact} ${arrow}</a>
<button aria-expanded="false" aria-controls="menu" class="burger" aria-label="Menu"><i></i><i></i></button>
</div></header>
<dialog id="menu" aria-label="Menu"><button class="close" aria-label="${t('Fechar','Close')}"></button>${links}<a href="${wa}" class="pill blue" ${external}>${contact} ${arrow}</a></dialog>
${home?'':`<dialog class="viewer" aria-label="${p[1]}">
  <button class="close" aria-label="${t('Fechar','Close')}"></button>
  <div class="preview-stage"></div>
  <a href="https://${p[3]}/" ${external}>${t('Abrir site em outra aba','Open site in a new tab')} ${arrow}</a>
</dialog>`}
<a class="quick" href="${wa}" ${external} hidden aria-label="${t('Conversar com Victor no WhatsApp','Chat with Victor on WhatsApp')}"><svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" focusable="false"> <path fill="currentColor" d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.3-.4.8-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.1.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.3-.2-.5-.3Z" /> </svg><span>${t('Falar com Victor','Chat with Victor')}</span></a>
<main id="main">${home?homepage():story()}</main>
<footer id="contato"><div class="wrap"><div class="enter">${tag(t('Contato','Contact','Contacto'))}<h2>${t('Vamos <em>conversar?</em>','Let’s <em>talk.</em>')}</h2>
<div class="channels"><a class="pill" href="${wa}" ${external}>WhatsApp ${arrow}</a><a href="mailto:victorpamplona6@gmail.com">${t('Enviar e-mail','Send an email')} ${arrow}</a>${instagram}</div></div>
<div class="bottom">${logo}<small>© ${new Date().getFullYear()} VX Creative</small><a href="#topo">${t('Voltar ao topo','Back to top')} ${arrow}</a></div></div></footer>
</body></html>\n`
}

mkdirSync('dist',{recursive:true})
cpSync('assets','dist/assets',{recursive:true})
if(existsSync('robots.txt')) cpSync('robots.txt','dist/robots.txt')
const urls=[]
for(const en of [false,true]) for(const currency of ['brl','usd','eur','gbp']){
  const slug=(en?'en-':'pt-')+currency, dir=slug+'/'
  mkdirSync('dist/'+dir,{recursive:true})
  for(let index=-1;index<projects.length;index++){
    const file=index===-1?'index.html':projects[index][0]+'.html'
    const html=page(en,index,currency)
    writeFileSync('dist/'+dir+file,html)
    if(slug==='en-usd') writeFileSync('dist/'+file,html)
    if(markets[slug]) urls.push(domain+'/'+dir+(index===-1?'':file))
  }
}
writeFileSync('dist/sitemap.xml','<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+urls.map(url=>'  <url><loc>'+url+'</loc></url>').join('\n')+'\n</urlset>\n')
