# VX Creative

Portfólio estático em português e inglês. Execute `node build.mjs` com Node.js 20+ e sirva a pasta gerada com `python -m http.server 8000 --directory dist`. A Vercel usa a mesma saída. Não há dependências de compilação.

- `build.mjs` gera a home e os seis estudos de caso nas duas línguas, metadados, links alternativos e sitemap. A ordem de `projects` define a galeria e a navegação entre cases.
- `assets/css/style.css` reúne os estilos e as transições de entrada e rolagem.
- `assets/js/script.js` controla menu, idioma, relógio, galeria e carregamento da cena.
- `assets/js/sculpture.js` desenha a escultura com WebGL 2. Os pôsteres `orbit-640.webp` e `orbit-hd.webp` em `assets/branding` cobrem o carregamento, a ausência de WebGL e movimento reduzido.
- As licenças de DM Sans e Instrument Serif ficam em `assets/fonts`.

A cada mudança, gere o site e confira as URLs em `dist/sitemap.xml`, o menu por teclado, a troca de idioma, os dois modos da galeria e a abertura com e sem animação.

## Contato e compartilhamento

Os três links de WhatsApp de cada página usam a mesma mensagem, definida em `page()` de acordo com o idioma e o nome do projeto. Para novos cases, inclua duas capas JPEG de 1200 × 630 em `assets/share`, com o identificador do projeto seguido de `-pt.jpg` e `-en.jpg`. As capas da home usam o prefixo `vx`.

Canonical, hreflang, sitemap e imagens sociais apontam para o domínio público. Os deploys de prévia recebem `noindex`. Para verificar como o link aparece em redes sociais, use o endereço público depois que a versão for publicada.
